import { useState, useEffect } from 'react';
import { db, auth } from '../lib/firebase';
import { collection, query, where, orderBy, onSnapshot, doc, getDoc } from 'firebase/firestore';
import { useNavigate } from 'react-router-dom';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Loader2, MessageSquare } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

export default function ChatList() {
  const [chats, setChats] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    if (!auth.currentUser) return;

    const q = query(
      collection(db, 'chats'),
      where('participants', 'array-contains', auth.currentUser.uid),
      orderBy('updatedAt', 'desc')
    );

    const unsubscribe = onSnapshot(q, async (snapshot) => {
      const chatData = await Promise.all(snapshot.docs.map(async (chatDoc) => {
        const data = chatDoc.data();
        const otherId = data.participants.find((id: string) => id !== auth.currentUser?.uid);
        const userSnap = await getDoc(doc(db, 'users', otherId));
        return {
          id: chatDoc.id,
          ...data,
          otherUser: userSnap.exists() ? userSnap.data() : { displayName: 'User' }
        };
      }));
      setChats(chatData);
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  if (loading) {
    return (
      <div className="container mx-auto px-4 py-24 flex justify-center">
        <Loader2 className="h-12 w-12 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-12 max-w-4xl">
      <div className="flex items-center gap-4 mb-12">
        <div className="p-4 rounded-3xl bg-primary/10 text-primary">
          <MessageSquare className="h-8 w-8" />
        </div>
        <div>
          <h1 className="text-4xl font-black tracking-tighter">Messages</h1>
          <p className="text-muted-foreground font-medium">Your conversations with buyers and sellers</p>
        </div>
      </div>

      <div className="grid gap-4">
        <AnimatePresence>
          {chats.map((chat) => (
            <motion.div
              key={chat.id}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 20 }}
              onClick={() => navigate(`/chat/${chat.id}`)}
              className="cursor-pointer"
            >
              <Card className="rounded-[2rem] border-2 border-muted hover:border-primary/30 hover:shadow-xl transition-all group overflow-hidden">
                <CardContent className="p-6 flex items-center gap-6">
                  <Avatar className="h-16 w-16 border-2 border-primary/10 group-hover:border-primary/30 transition-all">
                    <AvatarImage src={chat.otherUser.photoURL || ''} />
                    <AvatarFallback className="font-black bg-primary/5 text-primary">
                      {chat.otherUser.displayName?.charAt(0) || 'U'}
                    </AvatarFallback>
                  </Avatar>
                  <div className="flex-grow">
                    <div className="flex justify-between items-start mb-1">
                      <h3 className="text-xl font-black tracking-tight group-hover:text-primary transition-colors">
                        {chat.otherUser.displayName}
                      </h3>
                      <span className="text-[10px] font-black text-muted-foreground uppercase tracking-widest">
                        {chat.updatedAt?.toDate().toLocaleDateString()}
                      </span>
                    </div>
                    <p className="text-sm text-muted-foreground font-medium line-clamp-1">
                      {chat.lastMessage || 'Start a conversation...'}
                    </p>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </AnimatePresence>

        {chats.length === 0 && (
          <div className="text-center py-24 bg-muted/30 rounded-[3rem] border-2 border-dashed border-muted">
            <MessageSquare className="h-16 w-16 text-muted-foreground/30 mx-auto mb-6" />
            <h3 className="text-2xl font-black tracking-tighter mb-2">No conversations yet</h3>
            <p className="text-muted-foreground font-medium">Browse listings and start chatting with sellers!</p>
          </div>
        )}
      </div>
    </div>
  );
}
