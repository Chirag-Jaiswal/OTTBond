import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { db, auth } from '../lib/firebase';
import { collection, addDoc, query, orderBy, onSnapshot, serverTimestamp, getDocs, where } from 'firebase/firestore';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Loader2, Send, User, Clock } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

export default function BuyersNeed() {
  const navigate = useNavigate();
  const [needs, setNeeds] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [formData, setFormData] = useState({
    requirement: '',
    duration: '1 Month'
  });

  useEffect(() => {
    const q = query(collection(db, 'buyer_needs'), orderBy('createdAt', 'desc'));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const data = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      setNeeds(data);
      setLoading(false);
    });
    return () => unsubscribe();
  }, []);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!auth.currentUser) {
      alert("Please login to post your requirement");
      return;
    }

    setSubmitting(true);
    try {
      await addDoc(collection(db, 'buyer_needs'), {
        ...formData,
        uid: auth.currentUser.uid,
        userName: auth.currentUser.displayName || 'Anonymous',
        createdAt: serverTimestamp(),
      });
      setFormData({ requirement: '', duration: '1 Month' });
      alert("Requirement posted successfully!");
    } catch (error) {
      console.error("Error posting need:", error);
      alert("Failed to post requirement.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleProvide = async (need: any) => {
    if (!auth.currentUser) {
      alert("Please login to respond");
      return;
    }

    if (auth.currentUser.uid === need.uid) {
      alert("You cannot respond to your own requirement");
      return;
    }

    try {
      // Check if chat already exists
      const q = query(
        collection(db, 'chats'),
        where('participants', 'array-contains', auth.currentUser.uid)
      );
      const snapshot = await getDocs(q);
      const existingChat = snapshot.docs.find(doc => 
        doc.data().participants.includes(need.uid)
      );

      if (existingChat) {
        navigate(`/chat/${existingChat.id}`);
      } else {
        // Create new chat
        const newChat = await addDoc(collection(db, 'chats'), {
          participants: [auth.currentUser.uid, need.uid],
          lastMessage: `I can provide: ${need.requirement}`,
          updatedAt: serverTimestamp(),
          createdAt: serverTimestamp()
        });
        
        // Add initial message
        await addDoc(collection(db, 'chats', newChat.id, 'messages'), {
          chatId: newChat.id,
          senderId: auth.currentUser.uid,
          text: `Hi! I saw your requirement for "${need.requirement}" and I can provide it. Let's discuss!`,
          createdAt: serverTimestamp()
        });

        navigate(`/chat/${newChat.id}`);
      }
    } catch (error) {
      console.error("Chat failed:", error);
      alert("Failed to start chat.");
    }
  };

  return (
    <div className="container mx-auto px-4 py-12">
      <div className="max-w-4xl mx-auto">
        <div className="text-center mb-12">
          <h1 className="text-4xl font-black tracking-tight mb-4">Buyers Need</h1>
          <p className="text-muted-foreground font-medium">Can't find what you're looking for? Post your requirement here!</p>
        </div>

        <motion.div
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
        >
          <Card className="mb-16 border-none shadow-[0_30px_60px_rgba(0,0,0,0.1)] rounded-[2.5rem] overflow-hidden">
            <div className="bg-primary p-8 text-primary-foreground">
              <CardTitle className="text-2xl font-black tracking-tighter">Post Your Requirement</CardTitle>
              <CardDescription className="text-primary-foreground/60 font-medium">Tell sellers what subscription you need and get the best deals.</CardDescription>
            </div>
            <CardContent className="p-8">
              <form onSubmit={handleSubmit} className="flex flex-col md:flex-row gap-6">
                <div className="flex-grow group">
                  <span className="text-[10px] font-black text-muted-foreground uppercase tracking-widest mb-2 block">What do you need?</span>
                  <Input 
                    required
                    placeholder="e.g. Netflix Premium 1 Screen"
                    value={formData.requirement}
                    onChange={(e) => setFormData({...formData, requirement: e.target.value})}
                    className="h-16 rounded-2xl border-2 border-muted focus-visible:ring-primary font-bold text-lg"
                  />
                </div>
                <div className="w-full md:w-48">
                  <span className="text-[10px] font-black text-muted-foreground uppercase tracking-widest mb-2 block">Duration</span>
                  <Input 
                    required
                    placeholder="e.g. 1 Month"
                    value={formData.duration}
                    onChange={(e) => setFormData({...formData, duration: e.target.value})}
                    className="h-16 rounded-2xl border-2 border-muted focus-visible:ring-primary font-bold text-lg"
                  />
                </div>
                <div className="flex items-end">
                  <Button type="submit" disabled={submitting} className="h-16 px-10 rounded-2xl font-black text-lg gap-3 bg-primary hover:bg-primary/90 shadow-xl shadow-primary/20 transition-all active:scale-95">
                    {submitting ? <Loader2 className="h-6 w-6 animate-spin" /> : <Send className="h-6 w-6" />}
                    Post Now
                  </Button>
                </div>
              </form>
            </CardContent>
          </Card>
        </motion.div>

        <div className="space-y-6">
          <h2 className="text-2xl font-black mb-6">Recent Requirements</h2>
          {loading ? (
            <div className="flex justify-center py-12">
              <Loader2 className="h-8 w-8 animate-spin text-primary" />
            </div>
          ) : (
            <div className="grid gap-4">
              <AnimatePresence>
                {needs.map((need) => (
                  <motion.div
                    key={need.id}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: 20 }}
                  >
                    <Card className="rounded-3xl border-2 border-muted hover:border-primary/30 transition-all hover:shadow-xl group">
                      <CardContent className="p-8 flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
                        <div className="space-y-4">
                          <div className="flex flex-wrap items-center gap-3">
                            <Badge className="bg-primary/10 text-primary border-primary/20 font-black text-[10px] uppercase tracking-widest px-3 py-1">
                              {need.duration}
                            </Badge>
                            <span className="text-2xl font-black tracking-tighter group-hover:text-primary transition-colors">{need.requirement}</span>
                          </div>
                          <div className="flex items-center gap-6 text-[10px] text-muted-foreground font-black uppercase tracking-[0.2em]">
                            <div className="flex items-center gap-2">
                              <div className="h-6 w-6 rounded-full bg-muted flex items-center justify-center">
                                <User className="h-3 w-3" />
                              </div>
                              {need.userName}
                            </div>
                            <div className="flex items-center gap-2">
                              <Clock className="h-3 w-3" />
                              {need.createdAt?.toDate().toLocaleDateString()}
                            </div>
                          </div>
                        </div>
                        <Button 
                          variant="outline" 
                          onClick={() => handleProvide(need)}
                          className="h-12 px-8 rounded-xl font-black text-xs uppercase tracking-widest border-2 border-primary text-primary hover:bg-primary hover:text-white transition-all shadow-lg shadow-primary/5"
                        >
                          I can provide this
                        </Button>
                      </CardContent>
                    </Card>
                  </motion.div>
                ))}
              </AnimatePresence>
              {needs.length === 0 && (
                <div className="text-center py-12 bg-muted/30 rounded-2xl border-2 border-dashed">
                  <p className="text-muted-foreground font-bold">No requirements posted yet.</p>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
