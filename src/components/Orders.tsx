import { useState, useEffect } from 'react';
import { db, auth } from '../lib/firebase';
import { collection, query, where, orderBy, onSnapshot, doc, updateDoc } from 'firebase/firestore';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Star, Loader2, ShoppingBag, CheckCircle2, Clock, AlertCircle } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { addDoc, serverTimestamp } from 'firebase/firestore';
import { cn } from '@/lib/utils';

export default function Orders() {
  const [orders, setOrders] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [reviewingOrder, setReviewingOrder] = useState<string | null>(null);
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [submittingReview, setSubmittingReview] = useState(false);

  useEffect(() => {
    if (!auth.currentUser) return;

    const q = query(
      collection(db, 'transactions'),
      where('buyerId', '==', auth.currentUser.uid),
      orderBy('createdAt', 'desc')
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const data = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      setOrders(data);
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  const handleConfirmDelivery = async (orderId: string) => {
    try {
      await updateDoc(doc(db, 'transactions', orderId), {
        status: 'completed'
      });
      alert("Order completed! Funds released to seller.");
    } catch (error) {
      console.error("Failed to confirm delivery:", error);
    }
  };

  const handleSubmitReview = async (order: any) => {
    if (!auth.currentUser) return;
    setSubmittingReview(true);
    try {
      await addDoc(collection(db, 'reviews'), {
        orderId: order.id,
        buyerId: auth.currentUser.uid,
        sellerId: order.sellerId,
        rating,
        comment,
        createdAt: serverTimestamp()
      });
      
      await updateDoc(doc(db, 'transactions', order.id), {
        hasReviewed: true
      });

      alert("Review submitted! Thank you.");
      setReviewingOrder(null);
      setRating(5);
      setComment('');
    } catch (error) {
      console.error("Failed to submit review:", error);
      alert("Failed to submit review.");
    } finally {
      setSubmittingReview(false);
    }
  };

  if (loading) {
    return (
      <div className="container mx-auto px-4 py-24 flex justify-center">
        <Loader2 className="h-12 w-12 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-12 max-w-5xl">
      <div className="flex items-center gap-4 mb-12">
        <div className="p-4 rounded-3xl bg-primary/10 text-primary">
          <ShoppingBag className="h-8 w-8" />
        </div>
        <div>
          <h1 className="text-4xl font-semibold tracking-tighter">My Orders</h1>
          <p className="text-muted-foreground font-medium">Track your subscription purchases and escrow status</p>
        </div>
      </div>

      <div className="grid gap-6">
        <AnimatePresence>
          {orders.map((order) => (
            <motion.div
              key={order.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
            >
              <Card className="rounded-[2.5rem] border-2 border-muted overflow-hidden">
                <div className="bg-muted/30 p-6 border-b flex flex-wrap justify-between items-center gap-4">
                  <div className="flex items-center gap-4">
                    <div className="text-[10px] font-semibold text-muted-foreground uppercase tracking-widest">Order ID</div>
                    <code className="bg-background px-3 py-1 rounded-lg text-xs font-semibold">{order.id}</code>
                  </div>
                  <Badge className={
                    order.status === 'completed' ? 'bg-green-500' : 
                    order.status === 'pending' ? 'bg-amber-500' : 'bg-red-500'
                  }>
                    {order.status.toUpperCase()}
                  </Badge>
                </div>
                <CardContent className="p-8 flex flex-col md:flex-row justify-between items-center gap-8">
                  <div className="flex items-center gap-6">
                    <div className="h-20 w-20 rounded-3xl bg-primary/10 flex items-center justify-center">
                      <ShoppingBag className="h-10 w-10 text-primary" />
                    </div>
                    <div>
                      <h3 className="text-2xl font-semibold tracking-tight mb-1">Subscription Purchase</h3>
                      <div className="flex items-center gap-4 text-sm font-semibold text-muted-foreground">
                        <span className="text-primary">₹{order.amount}</span>
                        <span>•</span>
                        <span>{order.createdAt?.toDate().toLocaleDateString()}</span>
                      </div>
                    </div>
                  </div>

                  <div className="flex flex-col gap-3 w-full md:w-auto">
                    {order.status === 'pending' && (
                      <div className="bg-amber-500/10 p-4 rounded-2xl border border-amber-500/20 flex items-center gap-3 mb-2">
                        <Clock className="h-5 w-5 text-amber-500" />
                        <p className="text-xs font-semibold text-amber-500/80">Payment held in Escrow. Confirm delivery to release funds.</p>
                      </div>
                    )}
                    {order.status === 'pending' && (
                      <Button 
                        onClick={() => handleConfirmDelivery(order.id)}
                        className="h-14 px-8 rounded-2xl font-semibold text-lg bg-green-600 hover:bg-green-700 shadow-xl shadow-green-500/20"
                      >
                        Confirm Delivery
                      </Button>
                    )}
                    {order.status === 'completed' && (
                      <div className="flex flex-col gap-4">
                        <div className="flex items-center gap-2 text-green-600 font-semibold uppercase tracking-widest text-xs">
                          <CheckCircle2 className="h-5 w-5" />
                          Order Fulfilled
                        </div>
                        {!order.hasReviewed && reviewingOrder !== order.id && (
                          <Button 
                            variant="outline"
                            onClick={() => setReviewingOrder(order.id)}
                            className="h-10 px-4 rounded-xl font-semibold text-xs border-primary text-primary hover:bg-primary hover:text-white"
                          >
                            Leave Feedback
                          </Button>
                        )}
                      </div>
                    )}
                  </div>
                </CardContent>

                {reviewingOrder === order.id && (
                  <div className="p-8 border-t bg-primary/5">
                    <h4 className="text-lg font-semibold mb-4">Rate your experience</h4>
                    <div className="flex gap-2 mb-6">
                      {[1, 2, 3, 4, 5].map((s) => (
                        <button 
                          key={s} 
                          onClick={() => setRating(s)}
                          className="focus:outline-none"
                        >
                          <Star className={cn("h-8 w-8", s <= rating ? "text-yellow-500 fill-current" : "text-muted-foreground")} />
                        </button>
                      ))}
                    </div>
                    <textarea 
                      className="w-full p-4 rounded-2xl border-2 border-muted bg-background focus:border-primary focus:outline-none mb-4 min-h-[100px] font-medium"
                      placeholder="Tell us about the service..."
                      value={comment}
                      onChange={(e) => setComment(e.target.value)}
                    />
                    <div className="flex gap-3">
                      <Button 
                        onClick={() => handleSubmitReview(order)}
                        disabled={submittingReview}
                        className="h-12 px-8 rounded-xl font-semibold"
                      >
                        {submittingReview ? <Loader2 className="h-4 w-4 animate-spin" /> : 'Submit Review'}
                      </Button>
                      <Button 
                        variant="ghost" 
                        onClick={() => setReviewingOrder(null)}
                        className="h-12 px-8 rounded-xl font-semibold"
                      >
                        Cancel
                      </Button>
                    </div>
                  </div>
                )}
              </Card>
            </motion.div>
          ))}
        </AnimatePresence>

        {orders.length === 0 && (
          <div className="text-center py-24 bg-muted/30 rounded-[3rem] border-2 border-dashed border-muted">
            <ShoppingBag className="h-16 w-16 text-muted-foreground/30 mx-auto mb-6" />
            <h3 className="text-2xl font-semibold tracking-tighter mb-2">No orders yet</h3>
            <p className="text-muted-foreground font-medium">Start exploring the marketplace to find great deals!</p>
          </div>
        )}
      </div>
    </div>
  );
}
