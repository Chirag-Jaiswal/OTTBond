import { Button, buttonVariants } from '@/components/ui/button';
import { motion } from 'motion/react';
import { Search, Plus, CheckCircle2, Zap, ShieldCheck, TrendingUp, ShoppingBag, UserPlus, MessageSquare } from 'lucide-react';
import { Input } from '@/components/ui/input';
import { Link, useNavigate } from 'react-router-dom';
import { useState, useEffect } from 'react';
import { db } from '../lib/firebase';
import { doc, onSnapshot } from 'firebase/firestore';
import { cn } from '@/lib/utils';

export default function Hero() {
  const navigate = useNavigate();
  const [stats, setStats] = useState({
    ordersTillDate: 0,
    ordersToday: 0,
    ordersYesterday: 0,
    totalUsers: 0
  });

  useEffect(() => {
    const unsub = onSnapshot(doc(db, 'stats', 'global'), (doc) => {
      if (doc.exists()) {
        setStats(doc.data() as any);
      }
    });
    return () => unsub();
  }, []);

  return (
    <div className="relative pt-32 pb-24 overflow-hidden">
      {/* Cinematic Background Elements */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full h-full -z-10 overflow-hidden pointer-events-none">
        <div className="absolute top-[-20%] left-[-10%] w-[60%] h-[60%] bg-primary/10 blur-[150px] rounded-full animate-pulse" />
        <div className="absolute bottom-[-20%] right-[-10%] w-[60%] h-[60%] bg-primary/5 blur-[150px] rounded-full" />
        <div className="absolute top-[20%] right-[10%] w-[30%] h-[30%] bg-primary/10 blur-[100px] rounded-full animate-float" />
      </div>

      <div className="container mx-auto px-4">
        <div className="flex flex-col items-center text-center">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, ease: "easeOut" }}
            className="w-full max-w-5xl"
          >
            <div className="inline-flex items-center gap-2 px-6 py-2 rounded-full glass-card text-primary text-[10px] font-semibold uppercase tracking-[0.3em] mb-12 border border-border">
              <Zap className="h-3 w-3 animate-pulse" />
              India's Most Trusted Premium Marketplace
            </div>

            <h1 className="text-5xl md:text-8xl font-semibold tracking-tighter mb-8 leading-[0.9] text-gradient">
              Get Premium OTT <br />
              <span className="text-primary">Subscriptions at Lowest Prices</span>
            </h1>

            <p className="max-w-3xl mx-auto text-lg md:text-xl text-foreground/60 font-medium mb-12 leading-relaxed">
              Experience instant delivery, full warranty, and 24/7 premium support. 
              Join thousands of happy customers saving big on Netflix, Prime, Disney+ and more.
            </p>

            {/* Conversion CTAs */}
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4 mb-16">
              <Link to="/marketplace" className={cn(buttonVariants({ size: "lg" }), "h-16 px-10 rounded-2xl font-semibold text-lg shadow-2xl shadow-primary/20 bg-primary hover:bg-primary/90 transition-all premium-button w-full sm:w-auto")}>
                <ShoppingBag className="mr-2 h-5 w-5" />
                Buy Now
              </Link>
              <a 
                href="https://wa.me/919827447255" 
                target="_blank" 
                rel="noreferrer"
                className={cn(buttonVariants({ size: "lg", variant: "outline" }), "h-16 px-10 rounded-2xl font-semibold text-lg border-2 border-border bg-muted/30 hover:bg-muted/50 transition-all w-full sm:w-auto")}
              >
                <MessageSquare className="mr-2 h-5 w-5 text-[#25D366]" />
                DM on WhatsApp
              </a>
            </div>

            {/* Trust Badges */}
            <div className="flex flex-wrap justify-center gap-8 mb-20">
              {[
                { label: '1000+ Customers', icon: <UserPlus className="h-4 w-4 text-primary" /> },
                { label: 'Instant Activation', icon: <Zap className="h-4 w-4 text-primary" /> },
                { label: 'Secure Payment', icon: <ShieldCheck className="h-4 w-4 text-primary" /> }
              ].map((badge) => (
                <div key={badge.label} className="flex items-center gap-2 px-4 py-2 rounded-full bg-muted/30 border border-border backdrop-blur-sm">
                  {badge.icon}
                  <span className="text-[10px] font-semibold uppercase tracking-widest text-foreground/80">{badge.label}</span>
                </div>
              ))}
            </div>

            {/* Quick Categories */}
            <div className="flex flex-wrap justify-center gap-3 mb-20">
              {['OTT Platforms', 'AI Tools', 'Design Tools', 'Music', 'Education', 'Gaming', 'VPN/Cloud'].map((cat) => (
                <Button 
                  key={cat}
                  variant="ghost" 
                  onClick={() => {
                    navigate(`/marketplace?category=${encodeURIComponent(cat)}`);
                    window.scrollTo(0, 0);
                  }}
                  className="rounded-full font-semibold text-[10px] uppercase tracking-widest border border-border bg-muted/30 hover:bg-primary hover:text-white transition-all px-6 h-10 backdrop-blur-sm"
                >
                  {cat}
                </Button>
              ))}
            </div>

            {/* Search Bar */}
            <div className="relative max-w-3xl mx-auto mb-32 group">
              <div className="absolute -inset-1 bg-gradient-to-r from-primary to-primary/50 rounded-[2.5rem] blur-2xl opacity-20 group-focus-within:opacity-40 transition duration-500" />
              <div className="relative">
                <div className="absolute inset-y-0 left-8 flex items-center pointer-events-none">
                  <Search className="h-7 w-7 text-primary/50" />
                </div>
                <Input 
                  className="h-24 pl-20 pr-24 rounded-[2.5rem] text-2xl border-border focus-visible:ring-primary/20 shadow-2xl bg-muted/10 backdrop-blur-xl font-semibold placeholder:text-muted-foreground/50"
                  placeholder="What are you looking for today?"
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      navigate(`/marketplace?q=${(e.target as HTMLInputElement).value}`);
                    }
                  }}
                />
                <div className="absolute inset-y-4 right-4">
                  <Button 
                    onClick={() => {
                      const input = document.querySelector('input[placeholder="What are you looking for today?"]') as HTMLInputElement;
                      navigate(`/marketplace?q=${input.value}`);
                    }}
                    className="h-16 px-10 rounded-2xl font-semibold text-xl bg-primary hover:bg-primary/90 shadow-xl shadow-primary/20 transition-all premium-button"
                  >
                    Search
                  </Button>
                </div>
              </div>
            </div>

            {/* Stats Grid */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 max-w-6xl mx-auto">
              {[
                { label: 'Orders Till Date', value: stats.ordersTillDate.toLocaleString(), icon: <TrendingUp className="h-5 w-5" /> },
                { label: 'Orders Today', value: stats.ordersToday, icon: <Zap className="h-5 w-5" /> },
                { label: 'Orders Yesterday', value: stats.ordersYesterday, icon: <ShieldCheck className="h-5 w-5" /> },
                { label: 'Happy Users', value: stats.totalUsers.toLocaleString(), icon: <UserPlus className="h-5 w-5" /> }
              ].map((stat, i) => (
                <motion.div
                  key={stat.label}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.2 + i * 0.1 }}
                  className="glass-card p-8 rounded-[2.5rem] text-left group hover:bg-muted/50 transition-all border-border"
                >
                  <div className="h-12 w-12 rounded-2xl bg-primary/10 flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
                    <div className="text-primary">{stat.icon}</div>
                  </div>
                  <div className="text-3xl font-semibold tracking-tighter mb-1">{stat.value}</div>
                  <div className="text-[10px] font-semibold text-foreground/40 uppercase tracking-[0.2em]">{stat.label}</div>
                </motion.div>
              ))}
            </div>
          </motion.div>
        </div>
      </div>
    </div>
  );
}
