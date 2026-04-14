import { useState } from 'react';
import { db, auth } from '../lib/firebase';
import { doc, updateDoc, addDoc, collection, serverTimestamp, query, where, getDocs, getDoc } from 'firebase/firestore';
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Star, Clock, User, ShoppingCart, Loader2, MessageSquare } from 'lucide-react';
import { motion } from 'motion/react';
import { Listing } from '../hooks/useListings';
import { useNavigate } from 'react-router-dom';
import { useEffect } from 'react';

interface ListingCardProps {
  listing: Listing;
  onSuccess?: () => void;
}

const getLogo = (name: string) => {
  const n = name.toLowerCase();
  if (n.includes('netflix')) return 'https://upload.wikimedia.org/wikipedia/commons/0/08/Netflix_2015_logo.svg';
  if (n.includes('prime')) return 'https://upload.wikimedia.org/wikipedia/commons/1/11/Amazon_Prime_Video_logo.svg';
  if (n.includes('hotstar')) return 'https://upload.wikimedia.org/wikipedia/commons/3/3e/Disney%2B_Hotstar_logo.svg';
  if (n.includes('zee5')) return 'https://upload.wikimedia.org/wikipedia/commons/5/5a/Zee5_logo.svg';
  if (n.includes('sony')) return 'https://upload.wikimedia.org/wikipedia/commons/d/d4/Sony_LIV_logo.svg';
  if (n.includes('youtube')) return 'https://upload.wikimedia.org/wikipedia/commons/b/b8/YouTube_Logo_2017.svg';
  if (n.includes('spotify')) return 'https://upload.wikimedia.org/wikipedia/commons/1/19/Spotify_logo_with_text.svg';
  if (n.includes('canva')) return 'https://upload.wikimedia.org/wikipedia/commons/0/08/Canva_icon_2021.svg';
  if (n.includes('chatgpt') || n.includes('openai')) return 'https://upload.wikimedia.org/wikipedia/commons/0/04/ChatGPT_logo.svg';
  if (n.includes('nordvpn')) return 'https://upload.wikimedia.org/wikipedia/commons/f/f9/NordVPN_logo.svg';
  if (n.includes('crunchyroll')) return 'https://upload.wikimedia.org/wikipedia/commons/0/08/Crunchyroll_Logo.svg';
  return `https://picsum.photos/seed/${n}/200/200`;
};

export default function ListingCard({ listing, onSuccess }: ListingCardProps) {
  const [loading, setLoading] = useState(false);
  const [chatLoading, setChatLoading] = useState(false);
  const [sellerRating, setSellerRating] = useState({ rating: 0, count: 0 });
  const navigate = useNavigate();
  const logo = getLogo(listing.serviceName);

  useEffect(() => {
    const fetchRating = async () => {
      try {
        const q = query(collection(db, 'reviews'), where('sellerId', '==', listing.sellerId));
        const snapshot = await getDocs(q);
        if (!snapshot.empty) {
          const reviews = snapshot.docs.map(doc => doc.data());
          const avg = reviews.reduce((acc, curr) => acc + curr.rating, 0) / reviews.length;
          setSellerRating({ rating: avg, count: reviews.length });
        }
      } catch (error) {
        console.error("Error fetching rating:", error);
      }
    };
    fetchRating();
  }, [listing.sellerId]);

  const handleWhatsApp = async () => {
    try {
      const sellerDoc = await getDoc(doc(db, 'users', listing.sellerId));
      const sellerData = sellerDoc.data();
      const sellerWhatsapp = sellerData?.whatsapp || '919827447255';
      const message = encodeURIComponent(`Hi, I'm interested in ${listing.serviceName} (${listing.duration}) for ₹${listing.price}. Is it available?`);
      window.open(`https://wa.me/${sellerWhatsapp.replace(/\D/g, '')}?text=${message}`, '_blank');
    } catch (error) {
      console.error("Error fetching seller info:", error);
      const message = encodeURIComponent(`Hi, I'm interested in ${listing.serviceName} (${listing.duration}) for ₹${listing.price}. Is it available?`);
      window.open(`https://wa.me/919827447255?text=${message}`, '_blank');
    }
  };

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
      // Fetch seller's WhatsApp number
      const sellerDoc = await getDoc(doc(db, 'users', listing.sellerId));
      const sellerData = sellerDoc.data();
      const sellerWhatsapp = sellerData?.whatsapp || '919827447255'; // Fallback to admin if not found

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

      // Redirect to WhatsApp
      const message = encodeURIComponent(`Hi I Have Purchased ${listing.serviceName} Please Send The Payment Credentials`);
      const whatsappUrl = `https://wa.me/${sellerWhatsapp.replace(/\D/g, '')}?text=${message}`;
      
      alert("Purchase initiated! Redirecting to seller's WhatsApp...");
      window.open(whatsappUrl, '_blank');
      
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
      initial={{ opacity: 0, scale: 0.95 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.95 }}
      whileHover={{ y: -10, scale: 1.02 }}
      transition={{ duration: 0.4, ease: [0.23, 1, 0.32, 1] }}
      className="h-full"
    >
      <Card className="glass-card h-full flex flex-col overflow-hidden group transition-all duration-500 hover:border-primary/50 hover:shadow-[0_0_30px_rgba(139,92,246,0.15)] relative">
        {/* Top Glow Effect */}
        <div className="absolute -top-24 -left-24 w-48 h-48 bg-primary/20 blur-[80px] rounded-full opacity-0 group-hover:opacity-100 transition-opacity duration-700" />
        
        <div className="relative h-44 bg-white/[0.02] flex items-center justify-center p-8 overflow-hidden shrink-0">
          <div className="absolute inset-0 bg-gradient-to-br from-primary/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500" />
          
          {logo ? (
            <img 
              src={logo} 
              alt={listing.serviceName} 
              className="z-10 h-16 w-auto object-contain drop-shadow-2xl group-hover:scale-110 transition-transform duration-700"
              referrerPolicy="no-referrer"
            />
          ) : (
            <div className="z-10 text-4xl font-semibold text-foreground/5 select-none group-hover:scale-110 group-hover:text-primary/10 transition-all duration-700">
              {listing.serviceName}
            </div>
          )}

          <Badge className="absolute top-4 right-4 bg-primary/20 text-primary border-primary/30 backdrop-blur-md font-semibold text-[10px] uppercase tracking-widest px-3 py-1">
            {listing.category}
          </Badge>
          
          {discount > 0 && (
            <div className="absolute top-4 left-4 bg-primary text-white text-[10px] font-semibold px-3 py-1 rounded-full uppercase tracking-widest shadow-lg shadow-primary/20">
              {discount}% OFF
            </div>
          )}

          <div className="absolute bottom-4 left-4 right-4 flex justify-between items-center">
            <div className="bg-red-500/20 text-red-500 border border-red-500/30 backdrop-blur-md text-[8px] font-semibold uppercase tracking-widest px-2 py-1 rounded-md animate-pulse">
              Only 3 slots left
            </div>
            <div className="text-[8px] font-semibold uppercase tracking-widest text-muted-foreground">
              Offer valid today only
            </div>
          </div>
        </div>
        
        <CardHeader className="p-6 pb-2 shrink-0">
          <div className="flex justify-between items-end gap-4">
            <div className="space-y-1">
              <CardTitle className="text-2xl font-semibold tracking-tighter group-hover:text-primary transition-colors">
                {listing.serviceName}
              </CardTitle>
              <div className="flex flex-col gap-1">
                <div className="flex items-center gap-2 text-[10px] font-semibold uppercase tracking-widest text-muted-foreground">
                  <User className="h-3 w-3" />
                  {listing.sellerName}
                </div>
                {sellerRating.count > 0 && (
                  <div className="flex items-center gap-1 text-[10px] text-yellow-500 font-semibold">
                    <Star className="h-3 w-3 fill-current" />
                    {sellerRating.rating.toFixed(1)} ({sellerRating.count})
                  </div>
                )}
              </div>
            </div>
            <div className="text-right">
              <div className="text-3xl font-semibold text-primary tracking-tighter drop-shadow-[0_0_10px_rgba(245,158,11,0.3)]">
                ₹{listing.price}
              </div>
              <div className="text-[11px] text-muted-foreground line-through font-semibold">
                ₹{listing.originalPrice}
              </div>
            </div>
          </div>
        </CardHeader>

        <CardContent className="p-6 space-y-6 flex-grow">
          <div className="grid grid-cols-2 gap-4">
            <div className="glass-card bg-muted/30 p-3 rounded-xl border-border flex flex-col items-center justify-center gap-1 group-hover:bg-muted/50 transition-colors">
              <Clock className="h-4 w-4 text-primary" />
              <span className="text-[9px] font-semibold uppercase tracking-widest text-muted-foreground">Duration</span>
              <span className="text-xs font-semibold text-foreground/80">{listing.duration}</span>
            </div>
            <div className="glass-card bg-muted/30 p-3 rounded-xl border-border flex flex-col items-center justify-center gap-1 group-hover:bg-muted/50 transition-colors">
              <ShoppingCart className="h-4 w-4 text-primary" />
              <span className="text-[9px] font-semibold uppercase tracking-widest text-muted-foreground">Screens</span>
              <span className="text-xs font-semibold text-foreground/80">Premium Quality</span>
            </div>
          </div>

          <p className="text-sm text-muted-foreground line-clamp-2 h-10 font-medium leading-relaxed italic">
            "{listing.description || 'Premium subscription with full warranty and instant delivery.'}"
          </p>
        </CardContent>

        <CardFooter className="p-6 pt-0 shrink-0 flex flex-col gap-3">
          <Button 
            onClick={handleBuy} 
            disabled={loading || listing.status === 'sold'}
            className="w-full h-14 font-semibold text-xs uppercase tracking-[0.2em] rounded-2xl shadow-xl shadow-primary/20 bg-primary hover:bg-primary/90 premium-button"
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
          
          <div className="grid grid-cols-2 gap-3">
            <Button 
              variant="ghost"
              onClick={handleChat}
              disabled={chatLoading}
              className="h-12 font-semibold text-[9px] uppercase tracking-[0.2em] rounded-xl border border-white/5 bg-white/5 hover:bg-white/10 transition-all"
            >
              {chatLoading ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <span className="flex items-center gap-2">
                  Chat
                  <MessageSquare className="h-3 w-3" />
                </span>
              )}
            </Button>
            <Button 
              variant="ghost"
              onClick={handleWhatsApp}
              className="h-12 font-semibold text-[9px] uppercase tracking-[0.2em] rounded-xl border border-[#25D366]/20 bg-[#25D366]/5 hover:bg-[#25D366]/10 text-[#25D366] transition-all"
            >
              <span className="flex items-center gap-2">
                WhatsApp
                <MessageSquare className="h-3 w-3" />
              </span>
            </Button>
          </div>
        </CardFooter>
      </Card>
    </motion.div>
  );
}
