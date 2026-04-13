/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { BrowserRouter as Router, Routes, Route, Link } from 'react-router-dom';
import Navbar from './components/Navbar';
import Hero from './components/Hero';
import Marketplace from './components/Marketplace';
import SellForm from './components/SellForm';
import BuyersNeed from './components/BuyersNeed';
import Contact from './components/Contact';
import PrivacyPolicy from './components/PrivacyPolicy';
import HowItWorks from './components/HowItWorks';
import Profile from './components/Profile';
import TermsAndConditions from './components/TermsAndConditions';
import Chat from './components/Chat';
import ChatList from './components/ChatList';
import Orders from './components/Orders';
import AdminDashboard from './components/AdminDashboard';
import { motion, AnimatePresence } from 'motion/react';
import { Phone, Plus } from 'lucide-react';
import { Button, buttonVariants } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';

function Home() {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
    >
      <Hero />

      <div className="py-12 bg-muted/20 border-y">
        <div className="container mx-auto px-4">
          <div className="flex flex-wrap justify-center gap-4">
            {['Netflix', 'Prime Video', 'Disney+', 'Spotify', 'YouTube', 'Canva', 'ChatGPT'].map((platform) => (
              <Button key={platform} variant="ghost" className="rounded-full font-black text-xs uppercase tracking-widest hover:bg-primary/10 hover:text-primary border border-transparent hover:border-primary/20 transition-all px-6">
                {platform}
              </Button>
            ))}
          </div>
        </div>
      </div>

      {/* Categories Grid */}
      <div className="py-24 bg-background">
        <div className="container mx-auto px-4">
          <div className="text-center mb-16">
            <Badge className="mb-4 bg-primary/10 text-primary border-primary/20 font-black uppercase tracking-[0.2em] px-4 py-1.5">Explore</Badge>
            <h2 className="text-5xl font-black tracking-tighter">Browse by <span className="text-primary">Category</span></h2>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-7 gap-4">
            {[
              { name: 'OTT Platforms', icon: '🎬' },
              { name: 'AI Tools', icon: '🤖' },
              { name: 'Design Tools', icon: '🎨' },
              { name: 'Music', icon: '🎵' },
              { name: 'Education', icon: '📚' },
              { name: 'Gaming', icon: '🎮' },
              { name: 'VPN/Cloud', icon: '☁️' }
            ].map((cat) => (
              <Link 
                key={cat.name} 
                to={`/marketplace?category=${cat.name}`}
                className="bg-card p-8 rounded-[2.5rem] shadow-sm border-2 border-muted hover:border-primary/50 hover:shadow-xl transition-all text-center group"
              >
                <div className="text-4xl mb-4 group-hover:scale-110 transition-transform">{cat.icon}</div>
                <div className="text-[10px] font-black uppercase tracking-widest text-muted-foreground group-hover:text-primary transition-colors">{cat.name}</div>
              </Link>
            ))}
          </div>
        </div>
      </div>
      
      <div className="bg-background py-24">
        <div className="container mx-auto px-4">
          <div className="flex flex-col md:flex-row justify-between items-end mb-12 gap-4">
            <div>
              <motion.div
                animate={{ y: [0, -5, 0] }}
                transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
              >
                <Badge className="mb-4 bg-primary/10 text-primary border-primary/20 font-black uppercase tracking-[0.2em] px-4 py-1.5">Marketplace</Badge>
              </motion.div>
              <h2 className="text-6xl font-black tracking-tighter leading-none">
                Premium <span className="text-primary">Deals</span>
              </h2>
              <p className="text-muted-foreground mt-4 font-bold uppercase tracking-[0.3em] text-[10px]">Handpicked for your entertainment</p>
            </div>
            <Link to="/marketplace" className={cn(buttonVariants({ variant: "outline" }), "h-14 px-8 rounded-full font-black border-2 border-primary text-primary hover:bg-primary hover:text-white transition-all shadow-lg shadow-primary/10 inline-flex items-center justify-center")}>
              View All Listings
            </Link>
          </div>
          <Marketplace />
        </div>
      </div>

      <div className="py-32 bg-muted/20">
        <div className="container mx-auto px-4">
          <div className="flex flex-col items-center text-center mb-16">
            <Badge className="mb-6 bg-primary/10 text-primary border-primary/20 font-black uppercase tracking-[0.2em] px-4 py-1.5">Buyers Need</Badge>
            <h2 className="text-5xl font-black tracking-tighter mb-6 leading-tight">Can't find your <br />favorite platform?</h2>
            <Link to="/buyers-need" className={cn(buttonVariants({ size: "lg" }), "h-20 px-12 rounded-[2rem] font-black text-2xl shadow-2xl shadow-primary/20 gap-4 bg-foreground hover:bg-foreground/90 transition-all active:scale-95 inline-flex items-center justify-center")}>
              Post Requirement
              <Plus className="h-8 w-8" />
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 max-w-4xl mx-auto">
            <div className="bg-card p-12 rounded-[3.5rem] shadow-[0_20px_50px_rgba(0,0,0,0.05)] border border-muted/50 text-center flex flex-col items-center justify-center min-h-[280px] group hover:border-primary/20 transition-all">
              <div className="text-8xl font-black text-foreground mb-4 tracking-tighter group-hover:text-primary transition-colors">100%</div>
              <div className="text-[10px] font-black text-muted-foreground uppercase tracking-[0.4em]">Fulfilled</div>
            </div>
            
            <div className="bg-primary p-12 rounded-[3.5rem] shadow-2xl text-center flex flex-col items-center justify-center min-h-[280px] group hover:bg-primary/90 transition-colors duration-500">
              <div className="text-6xl font-black text-primary-foreground mb-2 tracking-tighter leading-none">Verified</div>
              <div className="text-[10px] font-black text-primary-foreground/40 uppercase tracking-[0.4em] group-hover:text-primary-foreground/60 transition-colors">Sellers Only</div>
            </div>
          </div>
        </div>
      </div>
    </motion.div>
  );
}

export default function App() {
  return (
    <Router>
      <div className="min-h-screen bg-background font-sans antialiased">
        <Navbar />
        <main>
          <AnimatePresence mode="wait">
            <Routes>
              <Route path="/" element={<Home />} />
              <Route path="/marketplace" element={<Marketplace />} />
              <Route path="/sell" element={<SellForm />} />
              <Route path="/buyers-need" element={<BuyersNeed />} />
              <Route path="/contact" element={<Contact />} />
              <Route path="/privacy" element={<PrivacyPolicy />} />
              <Route path="/how-it-works" element={<HowItWorks />} />
              <Route path="/profile" element={<Profile />} />
              <Route path="/terms" element={<TermsAndConditions />} />
              <Route path="/chats" element={<ChatList />} />
              <Route path="/chat/:chatId" element={<Chat />} />
              <Route path="/orders" element={<Orders />} />
              <Route path="/admin" element={<AdminDashboard />} />
              <Route path="/my-listings" element={<div className="container mx-auto py-24 text-center">My listings page coming soon...</div>} />
            </Routes>
          </AnimatePresence>
        </main>
        
        <footer className="border-t bg-muted/30 py-12 mt-24">
          <div className="container mx-auto px-4">
            <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
              <div className="space-y-4">
                <div className="flex flex-col">
                  <span className="text-2xl font-black tracking-tighter text-primary leading-none">OTT</span>
                  <span className="text-sm font-bold tracking-widest text-foreground leading-none">BOND</span>
                </div>
                <p className="text-sm text-muted-foreground">The most trusted marketplace for premium subscriptions. Save money, share value.</p>
              </div>
              <div>
                <h4 className="font-black text-sm uppercase tracking-widest mb-6">Quick Links</h4>
                <ul className="space-y-3 text-sm font-bold text-muted-foreground">
                  <li><Link to="/" className="hover:text-primary transition-colors">Home</Link></li>
                  <li><Link to="/marketplace" className="hover:text-primary transition-colors">Marketplace</Link></li>
                  <li><Link to="/sell" className="hover:text-primary transition-colors">Become a Seller</Link></li>
                  <li><Link to="/buyers-need" className="hover:text-primary transition-colors">Buyers Need</Link></li>
                </ul>
              </div>
              <div>
                <h4 className="font-black text-sm uppercase tracking-widest mb-6">Support</h4>
                <ul className="space-y-3 text-sm font-bold text-muted-foreground">
                  <li><Link to="/contact" className="hover:text-primary transition-colors">Contact Us</Link></li>
                  <li><Link to="/privacy" className="hover:text-primary transition-colors">Privacy Policy</Link></li>
                  <li><Link to="/terms" className="hover:text-primary transition-colors">Terms & Conditions</Link></li>
                </ul>
              </div>
              <div>
                <h4 className="font-bold mb-4">Support</h4>
                <ul className="space-y-2 text-sm text-muted-foreground">
                  <li><Link to="/how-it-works" className="hover:text-primary transition-colors">How it Works</Link></li>
                  <li><Link to="/contact" className="hover:text-primary transition-colors">Contact Us</Link></li>
                  <li><Link to="/privacy" className="hover:text-primary transition-colors">Privacy Policy</Link></li>
                  <li><Link to="/terms" className="hover:text-primary transition-colors">Terms & Conditions</Link></li>
                </ul>
              </div>
              <div>
                <h4 className="font-bold mb-4">Contact & Queries</h4>
                <ul className="space-y-2 text-sm text-muted-foreground font-bold">
                  <li className="flex items-center gap-2">
                    9243814800
                  </li>
                  <li className="flex items-center gap-2">
                    9827447255
                  </li>
                  <li className="text-xs mt-4 text-muted-foreground font-normal">
                    Admin: chandanjaiswal0410@gmail.com
                  </li>
                </ul>
              </div>
            </div>
            <div className="border-t mt-12 pt-8 text-center text-sm text-muted-foreground font-bold">
              © {new Date().getFullYear()} OTT BAZAR. All rights reserved.
            </div>
          </div>
        </footer>
      </div>
    </Router>
  );
}
