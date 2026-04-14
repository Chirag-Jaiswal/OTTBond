import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { auth, db } from '../lib/firebase';
import { signInWithPopup, GoogleAuthProvider, signOut, onAuthStateChanged, User } from 'firebase/auth';
import { doc, getDoc, setDoc, updateDoc, serverTimestamp, onSnapshot, collection, query, where } from 'firebase/firestore';
import { Button, buttonVariants } from '@/components/ui/button';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { LogIn, LogOut, PlusCircle, ShoppingBag, User as UserIcon, MessageSquare, Phone, HelpCircle, Ticket, ShieldCheck, Zap, Menu, X } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog';
import { motion, AnimatePresence } from 'motion/react';
import { cn } from '@/lib/utils';
import { ThemeToggle } from './ThemeToggle';

export default function Navbar() {
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<any>(null);
  const [showOnboarding, setShowOnboarding] = useState(false);
  const [showApprovalPopup, setShowApprovalPopup] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (u) => {
      setUser(u);
      if (u) {
        const docRef = doc(db, 'users', u.uid);
        
        // Listen for real-time profile updates
        const unsubProfile = onSnapshot(docRef, async (docSnap) => {
          if (docSnap.exists()) {
            const data = docSnap.data();
            
            // Check for approval popup
            if (data.isApprovedSeller && !data.hasSeenApprovalPopup) {
              setShowApprovalPopup(true);
            }
            
            // Upgrade to admin if email matches
            if (u.email === 'ottbond01@gmail.com' && data.role !== 'admin') {
              await updateDoc(docRef, { role: 'admin' });
              data.role = 'admin';
            }
            setProfile(data);
          } else {
            // Create user profile if it doesn't exist
            const newProfile = {
              uid: u.uid,
              email: u.email,
              displayName: u.displayName,
              photoURL: u.photoURL,
              role: u.email === 'ottbond01@gmail.com' ? 'admin' : 'user',
              isApprovedSeller: false,
              hasSeenApprovalPopup: false,
              createdAt: serverTimestamp(),
            };
            await setDoc(docRef, newProfile);
            setProfile(newProfile);
            setShowOnboarding(true);
          }
        });
        
        return () => unsubProfile();
      } else {
        setProfile(null);
      }
    });
    return () => unsubscribe();
  }, []);

  const handleCloseApproval = async () => {
    if (user) {
      await updateDoc(doc(db, 'users', user.uid), {
        hasSeenApprovalPopup: true
      });
      setShowApprovalPopup(false);
    }
  };

  const handleLogin = async () => {
    const provider = new GoogleAuthProvider();
    try {
      await signInWithPopup(auth, provider);
    } catch (error) {
      console.error("Login failed:", error);
    }
  };

  const handleLogout = async () => {
    try {
      await signOut(auth);
      navigate('/');
    } catch (error) {
      console.error("Logout failed:", error);
    }
  };

  return (
    <>
      <nav className="sticky top-0 z-50 w-full border-b border-border bg-background/80 backdrop-blur-xl">
        <div className="container mx-auto flex h-20 items-center justify-between px-4">
          <div className="flex items-center gap-10">
            <Link to="/" className="flex items-center space-x-2 group">
              <div className="flex items-center gap-2">
                <div className="h-8 w-8 rounded-lg bg-primary flex items-center justify-center text-white font-black text-xs">OB</div>
                <span className="text-xl font-semibold tracking-tight text-foreground group-hover:text-primary transition-colors">OTTBond</span>
              </div>
            </Link>
            <div className="hidden lg:flex items-center gap-8 text-[11px] font-medium uppercase tracking-widest text-foreground/60">
              <Link to="/" className="transition-colors hover:text-primary hover:tracking-[0.2em] duration-300">Home</Link>
              <DropdownMenu>
                <DropdownMenuTrigger className="flex items-center gap-1 transition-colors hover:text-primary outline-none cursor-pointer">
                  Categories
                  <PlusCircle className="h-3 w-3" />
                </DropdownMenuTrigger>
                <DropdownMenuContent className="w-56 glass-card rounded-2xl p-2 shadow-2xl border-white/10" align="start">
                  {['OTT Platforms', 'AI Tools', 'Design Tools', 'Music', 'Education', 'Gaming', 'VPN/Cloud'].map((cat) => (
                    <DropdownMenuItem key={cat} className="rounded-xl h-10 font-bold cursor-pointer hover:bg-primary/10" onClick={() => {
                      navigate(`/marketplace?category=${encodeURIComponent(cat)}`);
                      window.scrollTo(0, 0);
                    }}>
                      {cat}
                    </DropdownMenuItem>
                  ))}
                </DropdownMenuContent>
              </DropdownMenu>
              <Link to="/marketplace" className="transition-colors hover:text-primary hover:tracking-[0.2em] duration-300">Marketplace</Link>
              <Link to="/how-it-works" className="transition-colors hover:text-primary hover:tracking-[0.2em] duration-300">How it Works</Link>
              <Link to="/buyers-need" className="flex items-center gap-1 transition-colors hover:text-primary hover:tracking-[0.2em] duration-300">
                Buyers Need
                <Badge className="bg-primary/20 text-primary border-primary/30 text-[8px] px-1 py-0 h-3.5 font-black">LIVE</Badge>
              </Link>
              <Link to="/sell" className="flex items-center gap-1 transition-colors hover:text-primary hover:tracking-[0.2em] duration-300">
                {profile?.isApprovedSeller ? 'List Subscription' : 'Sell'}
                <PlusCircle className="h-3 w-3" />
              </Link>
            </div>
          </div>

          <div className="flex items-center gap-4">
            <Link to="/buyers-need" className="hidden md:flex">
              <Button className="h-10 rounded-xl font-black text-[10px] uppercase tracking-widest bg-primary text-white hover:bg-primary/90 transition-all shadow-lg shadow-primary/20 premium-button">
                <PlusCircle className="h-3 w-3 mr-2" />
                Request Platform
              </Button>
            </Link>
            <ThemeToggle />
            
            <Button 
              variant="ghost" 
              className="lg:hidden h-10 w-10 p-0 rounded-xl border border-white/10"
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            >
              {isMobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </Button>

            {user ? (
              <div className="flex items-center gap-3">
                <DropdownMenu>
                  <DropdownMenuTrigger className={cn(buttonVariants({ variant: "ghost" }), "relative h-10 w-10 rounded-full border border-white/10 p-0.5 hover:border-primary transition-all shadow-lg")}>
                    <Avatar className="h-full w-full">
                      <AvatarImage src={user.photoURL || ''} alt={user.displayName || ''} />
                      <AvatarFallback className="bg-primary/10 text-primary font-black text-xs">{user.displayName?.charAt(0) || 'U'}</AvatarFallback>
                    </Avatar>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent className="w-64 glass-card rounded-3xl p-2 shadow-2xl border-white/10" align="end">
                    <div className="p-4 mb-2 bg-white/5 rounded-2xl">
                      <div className="text-sm font-black tracking-tight">{user.displayName}</div>
                      <div className="text-[10px] text-muted-foreground font-bold truncate">{user.email}</div>
                    </div>
                    <DropdownMenuItem className="rounded-xl h-11 font-bold cursor-pointer">
                      <Link to="/profile" className="flex w-full items-center gap-2">
                        <UserIcon className="h-4 w-4 text-primary" />
                        Profile Settings
                      </Link>
                    </DropdownMenuItem>
                    <DropdownMenuItem className="rounded-xl h-11 font-bold cursor-pointer">
                      <Link to="/chats" className="flex w-full items-center gap-2">
                        <MessageSquare className="h-4 w-4 text-primary" />
                        My Messages
                      </Link>
                    </DropdownMenuItem>
                    <DropdownMenuItem className="rounded-xl h-11 font-bold cursor-pointer">
                      <Link to="/orders" className="flex w-full items-center gap-2">
                        <ShoppingBag className="h-4 w-4 text-primary" />
                        My Orders
                      </Link>
                    </DropdownMenuItem>
                    {user.email === 'ottbond01@gmail.com' && (
                      <DropdownMenuItem className="rounded-xl h-11 font-bold cursor-pointer text-primary bg-primary/5">
                        <Link to="/admin" className="flex w-full items-center gap-2">
                          <ShieldCheck className="h-4 w-4" />
                          Admin Dashboard
                        </Link>
                      </DropdownMenuItem>
                    )}
                    <div className="h-px bg-white/5 my-2 mx-2" />
                    <DropdownMenuItem onClick={handleLogout} className="rounded-xl h-11 text-destructive focus:text-destructive font-black cursor-pointer">
                      <LogOut className="mr-2 h-4 w-4" />
                      Logout Account
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </div>
            ) : (
              <Button onClick={handleLogin} className="h-10 gap-2 rounded-xl px-6 font-black text-[10px] uppercase tracking-widest shadow-lg shadow-primary/20 hover:shadow-primary/40 transition-all active:scale-95 bg-primary hover:bg-primary/90 premium-button">
                <LogIn className="h-4 w-4" />
                Login Now
              </Button>
            )}
          </div>
        </div>
      </nav>

      {/* Mobile Menu */}
      <AnimatePresence>
        {isMobileMenuOpen && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="fixed inset-0 z-40 lg:hidden pt-24 bg-[#030014]/95 backdrop-blur-2xl"
          >
            <div className="container mx-auto px-4 py-8 flex flex-col gap-6">
              {[
                { label: 'Home', path: '/' },
                { label: 'Marketplace', path: '/marketplace' },
                { label: 'How it Works', path: '/how-it-works' },
                { label: 'Buyers Need', path: '/buyers-need', badge: 'LIVE' },
                { label: profile?.isApprovedSeller ? 'List Subscription' : 'Sell', path: '/sell' },
                { label: 'Contact Us', path: '/contact' }
              ].map((item) => (
                <Link 
                  key={item.label} 
                  to={item.path} 
                  onClick={() => setIsMobileMenuOpen(false)}
                  className="text-2xl font-black tracking-tighter text-white hover:text-primary transition-colors flex items-center justify-between"
                >
                  {item.label}
                  {item.badge && <Badge className="bg-primary/20 text-primary border-primary/30 text-[10px] px-2 py-0.5 font-black">{item.badge}</Badge>}
                </Link>
              ))}
              
              {!user && (
                <Button 
                  onClick={() => {
                    handleLogin();
                    setIsMobileMenuOpen(false);
                  }} 
                  className="h-16 rounded-2xl font-black text-lg uppercase tracking-widest bg-primary text-white mt-4"
                >
                  Login with Google
                </Button>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Onboarding Dialog */}
      <Dialog open={showOnboarding} onOpenChange={setShowOnboarding}>
        <DialogContent className="sm:max-w-[500px] rounded-[2rem] p-8">
          <DialogHeader className="text-center">
            <DialogTitle className="text-3xl font-black tracking-tighter mb-2">Welcome to OTTBond!</DialogTitle>
            <DialogDescription className="text-lg font-medium">
              How would you like to start your journey today?
            </DialogDescription>
          </DialogHeader>
          <div className="grid grid-cols-1 gap-4 py-6">
            <Button 
              className="h-24 rounded-3xl flex flex-col items-center justify-center gap-1 text-lg font-black bg-primary/10 text-primary hover:bg-primary hover:text-white border-2 border-primary/20 transition-all"
              onClick={() => {
                setShowOnboarding(false);
                navigate('/marketplace');
              }}
            >
              <ShoppingBag className="h-6 w-6" />
              Purchase Subscription
              <span className="text-[10px] font-bold uppercase tracking-widest opacity-70">Browse Deals</span>
            </Button>
            <Button 
              variant="outline"
              className="h-24 rounded-3xl flex flex-col items-center justify-center gap-1 text-lg font-black border-2 hover:bg-muted transition-all"
              onClick={() => {
                setShowOnboarding(false);
                navigate('/sell');
              }}
            >
              <ShieldCheck className="h-6 w-6" />
              Become a Seller
              <span className="text-[10px] font-bold uppercase tracking-widest opacity-70">Apply for Approval</span>
            </Button>
          </div>
          <DialogFooter className="text-center sm:justify-center">
            <p className="text-xs text-muted-foreground font-bold">
              You can always change your role later in your profile settings.
            </p>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Seller Approval Popup */}
      <Dialog open={showApprovalPopup} onOpenChange={setShowApprovalPopup}>
        <DialogContent className="sm:max-w-[600px] rounded-[2rem] p-8 max-h-[90vh] overflow-y-auto">
          <DialogHeader className="text-center">
            <div className="mx-auto h-16 w-16 rounded-full bg-green-500/10 flex items-center justify-center text-green-500 mb-4">
              <ShieldCheck className="h-10 w-10" />
            </div>
            <DialogTitle className="text-3xl font-black tracking-tighter mb-2">Congratulations!</DialogTitle>
            <DialogDescription className="text-lg font-medium text-green-600">
              Your account is verified. You are now a verified seller on OTTBond.
            </DialogDescription>
          </DialogHeader>
          
          <div className="py-6 space-y-6">
            <div className="bg-muted/30 p-6 rounded-2xl space-y-4">
              <h4 className="font-black uppercase tracking-widest text-xs text-primary">Selling & Conversation Rules</h4>
              <ul className="space-y-3 text-sm font-medium text-foreground/70 list-disc pl-4">
                <li>No exchange of contact numbers or personal information.</li>
                <li>All conversations must remain within the OTTBond platform.</li>
                <li>Provide accurate platform details and duration.</li>
                <li>Ensure instant delivery after payment confirmation.</li>
                <li>Maintain a professional and respectful tone with buyers.</li>
                <li>Any attempt to bypass the platform will lead to permanent ban.</li>
                <li>Warranty must be honored for the full duration of the subscription.</li>
              </ul>
            </div>
            
            <p className="text-center text-sm font-bold text-foreground/50">
              By continuing, you agree to follow these rules strictly.
            </p>
          </div>

          <DialogFooter>
            <Button 
              onClick={handleCloseApproval}
              className="w-full h-14 rounded-2xl font-black text-lg bg-primary hover:bg-primary/90 shadow-xl shadow-primary/20"
            >
              I Understand & Accept
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </>
  );
}
