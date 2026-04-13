import { useState } from 'react';
import { db, auth } from '../lib/firebase';
import { doc, updateDoc, addDoc, collection, serverTimestamp, query, where, getDocs } from 'firebase/firestore';
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Clock, User, ShoppingCart, Loader2, MessageSquare } from 'lucide-react';
import { motion } from 'motion/react';
import { Listing } from '../hooks/useListings';
import { useNavigate } from 'react-router-dom';

interface ListingCardProps {
  listing: Listing;
  onSuccess?: () => void;
}

export default function ListingCard({ listing, onSuccess }: ListingCardProps) {
  const [loading, setLoading] = useState(false);
  const [chatLoading, setChatLoading] = useState(false);
  const navigate = useNavigate();

  const handleChat = async () => {
    if (!auth.currentUser) {
      alert("Please login to chat with seller");
      return;
    }

    if (auth.currentUser.uid === listing.sellerId) {
      alert("You cannot chat with yourself");
      return;
    }

    setChatLoading(true);
    try {
      // Check if chat already exists
      const q = query(
        collection(db, 'chats'),
        where('participants', 'array-contains', auth.currentUser.uid)
      );
      const snapshot = await getDocs(q);
      const existingChat = snapshot.docs.find(doc => 
        doc.data().participants.includes(listing.sellerId)
      );

      if (existingChat) {
        navigate(`/chat/${existingChat.id}`);
      } else {
        // Create new chat
        const newChat = await addDoc(collection(db, 'chats'), {
          participants: [auth.currentUser.uid, listing.sellerId],
          lastMessage: '',
          updatedAt: serverTimestamp(),
          createdAt: serverTimestamp()
        });
        navigate(`/chat/${newChat.id}`);
      }
    } catch (error) {
      console.error("Chat failed:", error);
      alert("Failed to start chat.");
    } finally {
      setChatLoading(false);
    }
  };

  const handleBuy = async () => {
    if (!auth.currentUser) {
      alert("Please login to purchase");
      return;
    }

    if (auth.currentUser.uid === listing.sellerId) {
      alert("You cannot buy your own listing");
      return;
    }

    setLoading(true);
    try {
      // Create transaction
      await addDoc(collection(db, 'transactions'), {
        listingId: listing.id,
        buyerId: auth.currentUser.uid,
        sellerId: listing.sellerId,
        amount: listing.price,
        status: 'pending',
        createdAt: serverTimestamp(),
      });

      // Mark listing as sold
      await updateDoc(doc(db, 'listings', listing.id), {
        status: 'sold'
      });

      alert("Purchase initiated! The seller will contact you with details.");
      onSuccess?.();
    } catch (error) {
      console.error("Purchase failed:", error);
      alert("Failed to process purchase. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const discount = Math.round(((listing.originalPrice - listing.price) / listing.originalPrice) * 100);

  return (
    <motion.div
      layout
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.9 }}
      whileHover={{ y: -5 }}
      transition={{ duration: 0.2 }}
    >
      <Card className="overflow-hidden border-2 hover:border-primary/50 transition-all shadow-sm hover:shadow-xl bg-card h-full flex flex-col">
        <div className="relative h-40 bg-muted flex items-center justify-center overflow-hidden shrink-0">
          <div className="absolute inset-0 netbond-gradient opacity-10" />
          <div className="z-10 text-4xl font-black text-primary/20 select-none">
            {listing.serviceName}
          </div>
          <Badge className="absolute top-3 right-3 bg-primary text-white font-bold">
            {listing.category}
          </Badge>
          {discount > 0 && (
            <div className="absolute top-3 left-3 bg-red-500 text-white text-[10px] font-black px-2 py-1 rounded-full uppercase tracking-tighter">
              {discount}% OFF
            </div>
          )}
        </div>
        
        <CardHeader className="p-4 pb-0 shrink-0">
          <div className="flex justify-between items-start">
            <CardTitle className="text-xl font-black tracking-tight">{listing.serviceName}</CardTitle>
            <div className="text-right">
              <div className="text-2xl font-black text-primary">₹{listing.price}</div>
              <div className="text-xs text-muted-foreground line-through">₹{listing.originalPrice}</div>
            </div>
          </div>
        </CardHeader>

        <CardContent className="p-4 space-y-4 flex-grow">
          <p className="text-sm text-muted-foreground line-clamp-2 h-10 font-medium">
            {listing.description || 'No description provided.'}
          </p>
          
          <div className="flex flex-wrap gap-3 text-[11px] font-bold uppercase tracking-wider">
            <div className="flex items-center gap-1.5 text-muted-foreground">
              <Clock className="h-3.5 w-3.5 text-primary" />
              {listing.duration}
            </div>
            <div className="flex items-center gap-1.5 text-muted-foreground">
              <User className="h-3.5 w-3.5 text-primary" />
              {listing.sellerName}
            </div>
          </div>
        </CardContent>

        <CardFooter className="p-4 pt-0 shrink-0 flex flex-col gap-2">
          <Button 
            onClick={handleBuy} 
            disabled={loading || listing.status === 'sold'}
            className="w-full h-11 font-black text-sm uppercase tracking-widest rounded-xl shadow-lg shadow-primary/20"
          >
            {loading ? (
              <Loader2 className="h-5 w-5 animate-spin" />
            ) : listing.status === 'sold' ? (
              'Sold Out'
            ) : (
              <span className="flex items-center gap-2">
                Buy Now
                <ShoppingCart className="h-4 w-4" />
              </span>
            )}
          </Button>
          <Button 
            variant="outline"
            onClick={handleChat}
            disabled={chatLoading}
            className="w-full h-11 font-black text-sm uppercase tracking-widest rounded-xl border-2 border-primary text-primary hover:bg-primary/5"
          >
            {chatLoading ? (
              <Loader2 className="h-5 w-5 animate-spin" />
            ) : (
              <span className="flex items-center gap-2">
                Chat with Seller
                <MessageSquare className="h-4 w-4" />
              </span>
            )}
          </Button>
        </CardFooter>
      </Card>
    </motion.div>
  );
}
