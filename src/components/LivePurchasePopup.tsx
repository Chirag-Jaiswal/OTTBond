import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ShoppingBag } from 'lucide-react';

const names = ["Rohit", "Anjali", "Vikram", "Sneha", "Deepak", "Priya", "Amit", "Kavita", "Suresh", "Megha"];
const cities = ["Delhi", "Mumbai", "Bangalore", "Hyderabad", "Pune", "Chennai", "Kolkata", "Jaipur", "Lucknow", "Ahmedabad"];
const plans = ["Netflix Premium", "Amazon Prime", "Disney+ Hotstar", "YouTube Premium", "Spotify Premium", "ChatGPT Plus"];

export default function LivePurchasePopup() {
  const [purchase, setPurchase] = useState<{ name: string; city: string; plan: string } | null>(null);

  useEffect(() => {
    const showPopup = () => {
      const name = names[Math.floor(Math.random() * names.length)];
      const city = cities[Math.floor(Math.random() * cities.length)];
      const plan = plans[Math.floor(Math.random() * plans.length)];
      
      setPurchase({ name, city, plan });
      
      setTimeout(() => {
        setPurchase(null);
      }, 5000);
    };

    const interval = setInterval(() => {
      if (Math.random() > 0.5) {
        showPopup();
      }
    }, 15000);

    // Initial popup after 5 seconds
    const initialTimeout = setTimeout(showPopup, 5000);

    return () => {
      clearInterval(interval);
      clearTimeout(initialTimeout);
    };
  }, []);

  return (
    <AnimatePresence>
      {purchase && (
        <motion.div
          initial={{ x: -100, opacity: 0 }}
          animate={{ x: 0, opacity: 1 }}
          exit={{ x: -100, opacity: 0 }}
          className="fixed bottom-6 left-6 z-50 glass-card p-4 rounded-2xl border-primary/20 shadow-2xl flex items-center gap-4 max-w-[280px]"
        >
          <div className="h-10 w-10 rounded-full bg-primary/20 flex items-center justify-center text-primary shrink-0">
            <ShoppingBag className="h-5 w-5" />
          </div>
          <div className="flex flex-col">
            <p className="text-[11px] font-black text-white leading-tight">
              {purchase.name} from {purchase.city}
            </p>
            <p className="text-[10px] text-white/40 font-medium">
              just purchased <span className="text-primary font-bold">{purchase.plan}</span>
            </p>
            <p className="text-[8px] text-primary/60 font-black uppercase tracking-widest mt-1">
              Verified Purchase
            </p>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
