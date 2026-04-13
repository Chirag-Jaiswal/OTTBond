import { Button, buttonVariants } from '@/components/ui/button';
import { motion } from 'motion/react';
import { Search, Plus, CheckCircle2, Zap, ShieldCheck, TrendingUp, ShoppingBag, UserPlus } from 'lucide-react';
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
    <div className="relative overflow-hidden bg-background pt-16 pb-24">
      {/* Background Gradients */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full h-full -z-10 pointer-events-none">
        <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-primary/5 blur-[120px] rounded-full" />
        <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-primary/5 blur-[120px] rounded-full" />
      </div>

      <div className="container mx-auto px-4">
        <div className="flex flex-col items-center text-center">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="w-full max-w-5xl"
          >
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 text-primary text-[10px] font-black uppercase tracking-widest mb-12 border border-primary/20">
              <Zap className="h-3 w-3" />
              India's #1 Trusted OTT Marketplace
            </div>

            {/* Quick Links */}
            <div className="flex flex-wrap justify-center gap-3 mb-12">
              {[
                { name: 'OTT Platforms', icon: <Zap className="h-3 w-3" /> },
                { name: 'AI Tools', icon: <Zap className="h-3 w-3" /> },
                { name: 'Design Tools', icon: <Zap className="h-3 w-3" /> },
                { name: 'Music', icon: <Zap className="h-3 w-3" /> },
                { name: 'Education', icon: <Zap className="h-3 w-3" /> },
                { name: 'Gaming', icon: <Zap className="h-3 w-3" /> },
                { name: 'VPN/Cloud', icon: <Zap className="h-3 w-3" /> }
              ].map((link) => (
                <Button 
                  key={link.name}
                  variant="outline" 
                  size="sm"
                  onClick={() => {
                    navigate(`/marketplace?category=${encodeURIComponent(link.name)}`);
                    window.scrollTo(0, 0);
                  }}
                  className="rounded-full font-black text-[10px] uppercase tracking-widest border-2 border-muted hover:bg-primary hover:text-white hover:border-primary transition-all px-6 h-10"
                >
                  {link.icon}
                  {link.name}
                </Button>
              ))}
            </div>
            
            {/* Role Selection - Become a Buyer / Seller */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-20 max-w-4xl mx-auto">
              <motion.div
                whileHover={{ y: -10 }}
                className="bg-primary/5 border-2 border-primary/20 p-8 rounded-[3rem] text-left group cursor-pointer hover:bg-primary hover:text-white transition-all"
                onClick={() => navigate('/marketplace')}
              >
                <div className="h-16 w-16 rounded-2xl bg-primary text-white flex items-center justify-center mb-6 shadow-xl shadow-primary/20 group-hover:bg-white group-hover:text-primary transition-colors">
                  <ShoppingBag className="h-8 w-8" />
                </div>
                <h3 className="text-2xl font-black tracking-tight mb-2">Become a Buyer</h3>
                <p className="text-sm font-medium opacity-70 mb-6">Purchase premium subscriptions at the lowest prices in India with 100% safety.</p>
                <div className="inline-flex items-center gap-2 font-black text-xs uppercase tracking-widest">
                  Explore Marketplace <Plus className="h-4 w-4" />
                </div>
              </motion.div>

              <motion.div
                whileHover={{ y: -10 }}
                className="bg-foreground/5 border-2 border-foreground/20 p-8 rounded-[3rem] text-left group cursor-pointer hover:bg-foreground hover:text-white transition-all"
                onClick={() => navigate('/sell')}
              >
                <div className="h-16 w-16 rounded-2xl bg-foreground text-white flex items-center justify-center mb-6 shadow-xl shadow-foreground/20 group-hover:bg-white group-hover:text-foreground transition-colors">
                  <UserPlus className="h-8 w-8" />
                </div>
                <h3 className="text-2xl font-black tracking-tight mb-2">Become a Seller</h3>
                <p className="text-sm font-medium opacity-70 mb-6">Register your store and start selling subscriptions to thousands of buyers.</p>
                <div className="inline-flex items-center gap-2 font-black text-xs uppercase tracking-widest">
                  Apply for Approval <Plus className="h-4 w-4" />
                </div>
              </motion.div>
            </div>

            <h1 className="text-5xl font-black tracking-tighter sm:text-8xl text-foreground mb-12 leading-[0.85]">
              Save Money on <br />
              <span className="text-primary">Premium Subscriptions.</span>
            </h1>

            <div className="flex flex-wrap justify-center gap-6 mb-20">
              <Link to="/marketplace" className={cn(buttonVariants({ size: "lg" }), "h-20 px-12 rounded-[2rem] font-black text-2xl shadow-2xl shadow-primary/20 bg-primary hover:bg-primary/90 transition-all active:scale-95")}>
                Explore Now
              </Link>
              <Link to="/sell" className={cn(buttonVariants({ size: "lg", variant: "outline" }), "h-20 px-12 rounded-[2rem] font-black text-2xl border-4 border-foreground hover:bg-foreground hover:text-white transition-all active:scale-95")}>
                Start Selling
              </Link>
            </div>
            
            <div className="relative max-w-3xl mx-auto mb-20 group">
              <div className="absolute -inset-1 bg-gradient-to-r from-primary to-primary/50 rounded-[2rem] blur opacity-20 group-focus-within:opacity-40 transition duration-500" />
              <div className="relative">
                <div className="absolute inset-y-0 left-8 flex items-center pointer-events-none">
                  <Search className="h-7 w-7 text-muted-foreground" />
                </div>
                <Input 
                  className="h-24 pl-20 pr-24 rounded-[2rem] text-2xl border-none focus-visible:ring-0 shadow-2xl bg-background font-bold placeholder:text-muted-foreground/50"
                  placeholder="Search any subscription here!"
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') {
                      navigate(`/marketplace?q=${(e.target as HTMLInputElement).value}`);
                    }
                  }}
                />
                <div className="absolute inset-y-4 right-4">
                  <Button 
                    onClick={() => {
                      const input = document.querySelector('input[placeholder="Search any subscription here!"]') as HTMLInputElement;
                      navigate(`/marketplace?q=${input.value}`);
                    }}
                    className="h-16 px-10 rounded-2xl font-black text-xl bg-primary hover:bg-primary/90 shadow-xl shadow-primary/20 transition-all active:scale-95"
                  >
                    Search
                  </Button>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 max-w-5xl mx-auto">
              <div className="bg-card p-10 rounded-[3rem] shadow-[0_20px_50px_rgba(0,0,0,0.05)] border border-muted/50 flex items-center justify-between group hover:shadow-primary/5 transition-all">
                <div className="text-left">
                  <div className="flex items-center gap-2 text-primary mb-2">
                    <TrendingUp className="h-6 w-6" />
                    <span className="text-4xl font-black tracking-tighter">{stats.ordersTillDate.toLocaleString()}</span>
                  </div>
                  <div className="text-[10px] font-black text-muted-foreground uppercase tracking-[0.2em]">Orders Till Date</div>
                </div>
                <div className="h-16 w-16 rounded-2xl bg-muted/30 flex items-center justify-center group-hover:bg-primary/10 transition-colors">
                  <TrendingUp className="h-8 w-8 text-muted-foreground group-hover:text-primary transition-colors" />
                </div>
              </div>

              <div className="bg-card p-10 rounded-[3rem] shadow-[0_20px_50px_rgba(0,0,0,0.05)] border border-muted/50 flex items-center justify-between group hover:shadow-primary/5 transition-all">
                <div className="text-left">
                  <div className="flex items-center gap-2 text-primary mb-2">
                    <Zap className="h-6 w-6" />
                    <span className="text-4xl font-black tracking-tighter">{stats.ordersToday}</span>
                  </div>
                  <div className="text-[10px] font-black text-muted-foreground uppercase tracking-[0.2em]">Orders Today</div>
                </div>
                <div className="h-16 w-16 rounded-2xl bg-muted/30 flex items-center justify-center group-hover:bg-primary/10 transition-colors">
                  <Zap className="h-8 w-8 text-muted-foreground group-hover:text-primary transition-colors" />
                </div>
              </div>

              <div className="bg-card p-10 rounded-[3rem] shadow-[0_20px_50px_rgba(0,0,0,0.05)] border border-muted/50 flex items-center justify-between group hover:shadow-primary/5 transition-all">
                <div className="text-left">
                  <div className="flex items-center gap-2 text-primary mb-2">
                    <ShieldCheck className="h-6 w-6" />
                    <span className="text-4xl font-black tracking-tighter">{stats.ordersYesterday}</span>
                  </div>
                  <div className="text-[10px] font-black text-muted-foreground uppercase tracking-[0.2em]">Orders Yesterday</div>
                </div>
                <div className="h-16 w-16 rounded-2xl bg-muted/30 flex items-center justify-center group-hover:bg-primary/10 transition-colors">
                  <ShieldCheck className="h-8 w-8 text-muted-foreground group-hover:text-primary transition-colors" />
                </div>
              </div>

              <div className="bg-card p-10 rounded-[3rem] shadow-[0_20px_50px_rgba(0,0,0,0.05)] border border-muted/50 flex items-center justify-between group hover:shadow-primary/5 transition-all">
                <div className="text-left">
                  <div className="flex items-center gap-2 text-primary mb-2">
                    <Plus className="h-6 w-6" />
                    <span className="text-4xl font-black tracking-tighter">{stats.totalUsers.toLocaleString()}</span>
                  </div>
                  <div className="text-[10px] font-black text-muted-foreground uppercase tracking-[0.2em]">Happy Users</div>
                </div>
                <div className="h-16 w-16 rounded-2xl bg-muted/30 flex items-center justify-center group-hover:bg-primary/10 transition-colors">
                  <Plus className="h-8 w-8 text-muted-foreground group-hover:text-primary transition-colors" />
                </div>
              </div>
            </div>
          </motion.div>

          {/* Floating Request Button */}
          <div className="fixed bottom-12 right-12 z-40">
            <Link to="/buyers-need">
              <motion.div 
                whileHover={{ scale: 1.05, y: -5 }}
                whileTap={{ scale: 0.95 }}
                className="bg-card p-6 rounded-[2.5rem] shadow-[0_30px_60px_rgba(0,0,0,0.15)] border-2 border-muted flex flex-col items-center gap-3 w-52 group cursor-pointer"
              >
                <span className="text-[10px] font-black text-muted-foreground uppercase tracking-[0.2em] group-hover:text-primary transition-colors">Request a Platform</span>
                <div className="h-16 w-16 rounded-[1.5rem] bg-foreground text-background flex items-center justify-center shadow-xl group-hover:bg-primary transition-colors">
                  <Plus className="h-10 w-10" />
                </div>
              </motion.div>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
