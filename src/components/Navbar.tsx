import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { auth, db } from '../lib/firebase';
import { signInWithPopup, GoogleAuthProvider, signOut, onAuthStateChanged, User } from 'firebase/auth';
import { doc, getDoc, setDoc, serverTimestamp } from 'firebase/firestore';
import { Button, buttonVariants } from '@/components/ui/button';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { LogIn, LogOut, PlusCircle, ShoppingBag, User as UserIcon, MessageSquare, Phone, HelpCircle, Ticket, ShieldCheck, Zap } from 'lucide-react';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog';
import { cn } from '@/lib/utils';
import { ThemeToggle } from './ThemeToggle';

export default function Navbar() {
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<any>(null);
  const [showOnboarding, setShowOnboarding] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (u) => {
      setUser(u);
      if (u) {
        const docRef = doc(db, 'users', u.uid);
        const docSnap = await getDoc(docRef);
        if (docSnap.exists()) {
          setProfile(docSnap.data());
        } else {
          // Create user profile if it doesn't exist
          const newProfile = {
            uid: u.uid,
            email: u.email,
            displayName: u.displayName,
            photoURL: u.photoURL,
            role: 'user',
            isApprovedSeller: false,
            createdAt: serverTimestamp(),
          };
          await setDoc(docRef, newProfile);
          setProfile(newProfile);
          setShowOnboarding(true); // Show onboarding for new users
        }
      } else {
        setProfile(null);
      }
    });
    return () => unsubscribe();
  }, []);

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
      <nav className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="container mx-auto flex h-20 items-center justify-between px-4">
          <div className="flex items-center gap-8">
            <Link to="/" className="flex items-center space-x-2">
              <div className="flex flex-col">
                <span className="text-2xl font-black tracking-tighter text-primary leading-none">OTT</span>
                <span className="text-sm font-bold tracking-widest text-foreground leading-none">BOND</span>
              </div>
            </Link>
            <div className="hidden lg:flex items-center gap-6 text-sm font-semibold">
              <Link to="/" className="transition-colors hover:text-primary">Home</Link>
              <DropdownMenu>
                <DropdownMenuTrigger className="flex items-center gap-1 transition-colors hover:text-primary outline-none">
                  Categories
                  <PlusCircle className="h-3 w-3" />
                </DropdownMenuTrigger>
                <DropdownMenuContent className="w-56 rounded-2xl p-2 shadow-xl border-2 border-muted" align="start">
                  {['OTT Platforms', 'AI Tools', 'Design Tools', 'Music', 'Education', 'Gaming', 'VPN/Cloud'].map((cat) => (
                    <DropdownMenuItem key={cat} className="rounded-xl h-10 font-bold cursor-pointer" onClick={() => {
                      navigate(`/marketplace?category=${encodeURIComponent(cat)}`);
                      window.scrollTo(0, 0);
                    }}>
                      {cat}
                    </DropdownMenuItem>
                  ))}
                </DropdownMenuContent>
              </DropdownMenu>
              <Link to="/marketplace" className="transition-colors hover:text-primary">Marketplace</Link>
              <Link to="/how-it-works" className="transition-colors hover:text-primary">How it Works</Link>
              <Link to="/buyers-need" className="flex items-center gap-1 transition-colors hover:text-primary">
                Buyers Need
                <Badge className="bg-primary text-[10px] px-1.5 py-0 h-4">Live</Badge>
              </Link>
              <Link to="/sell" className="flex items-center gap-1 transition-colors hover:text-primary">
                Sell
                <PlusCircle className="h-3 w-3" />
              </Link>
              <Link to="/contact" className="transition-colors hover:text-primary">Support</Link>
            </div>
          </div>

          <div className="flex items-center gap-4">
            <ThemeToggle />
            <div className="hidden sm:flex items-center gap-2 bg-muted/50 px-3 py-1.5 rounded-full border">
              <Zap className="h-3 w-3 text-primary" />
              <span className="text-xs font-bold text-muted-foreground">24/7 Support</span>
            </div>

            {user ? (
              <div className="flex items-center gap-3">
                <div className="hidden md:flex flex-col items-end">
                  <span className="text-sm font-bold">{user.displayName}</span>
                  <span className="text-[10px] font-black text-primary uppercase tracking-widest">
                    {profile?.isApprovedSeller ? 'Verified Seller' : 'Premium Buyer'}
                  </span>
                </div>
                <DropdownMenu>
                  <DropdownMenuTrigger className={cn(buttonVariants({ variant: "ghost" }), "relative h-12 w-12 rounded-full border-2 border-primary/20 p-1 hover:border-primary transition-all shadow-lg hover:shadow-primary/20")}>
                    <Avatar className="h-full w-full">
                      <AvatarImage src={user.photoURL || ''} alt={user.displayName || ''} />
                      <AvatarFallback className="bg-primary/10 text-primary font-black">{user.displayName?.charAt(0) || 'U'}</AvatarFallback>
                    </Avatar>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent className="w-64 rounded-3xl p-2 shadow-2xl border-2 border-muted" align="end">
                    <div className="p-4 mb-2 bg-muted/30 rounded-2xl">
                      <div className="text-sm font-black tracking-tight">{user.displayName}</div>
                      <div className="text-[10px] text-muted-foreground font-bold truncate">{user.email}</div>
                    </div>
                    <DropdownMenuItem className="rounded-xl h-12 font-bold cursor-pointer">
                      <Link to="/profile" className="flex w-full items-center gap-2">
                        <UserIcon className="h-4 w-4 text-primary" />
                        Profile Settings
                      </Link>
                    </DropdownMenuItem>
                    <DropdownMenuItem className="rounded-xl h-12 font-bold cursor-pointer">
                      <Link to="/chats" className="flex w-full items-center gap-2">
                        <MessageSquare className="h-4 w-4 text-primary" />
                        My Messages
                      </Link>
                    </DropdownMenuItem>
                    <DropdownMenuItem className="rounded-xl h-12 font-bold cursor-pointer">
                      <Link to="/orders" className="flex w-full items-center gap-2">
                        <ShoppingBag className="h-4 w-4 text-primary" />
                        My Orders
                      </Link>
                    </DropdownMenuItem>
                    <DropdownMenuItem className="rounded-xl h-12 font-bold cursor-pointer">
                      <Link to="/my-listings" className="flex w-full items-center gap-2">
                        <Zap className="h-4 w-4 text-primary" />
                        My Subscriptions
                      </Link>
                    </DropdownMenuItem>
                    {user.email === 'ottbond01@gmail.com' && (
                      <DropdownMenuItem className="rounded-xl h-12 font-bold cursor-pointer text-primary bg-primary/5">
                        <Link to="/admin" className="flex w-full items-center gap-2">
                          <ShieldCheck className="h-4 w-4" />
                          Admin Dashboard
                        </Link>
                      </DropdownMenuItem>
                    )}
                    <div className="h-px bg-muted my-2 mx-2" />
                    <DropdownMenuItem onClick={handleLogout} className="rounded-xl h-12 text-destructive focus:text-destructive font-black cursor-pointer">
                      <LogOut className="mr-2 h-4 w-4" />
                      Logout Account
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              </div>
            ) : (
              <Button onClick={handleLogin} className="h-12 gap-2 rounded-2xl px-8 font-black text-sm shadow-xl shadow-primary/20 hover:shadow-primary/40 transition-all active:scale-95 bg-primary hover:bg-primary/90">
                <LogIn className="h-4 w-4" />
                Login Now
              </Button>
            )}
          </div>
        </div>
      </nav>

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
    </>
  );
}
