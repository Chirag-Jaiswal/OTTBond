import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { auth, db } from '../lib/firebase';
import { collection, addDoc, serverTimestamp, doc, getDoc, query, where, getDocs, onSnapshot, updateDoc } from 'firebase/firestore';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Loader2, CheckCircle2, ShieldCheck, Clock, Phone, LogIn, ShoppingBag, Zap, ChevronDown } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { cn } from '@/lib/utils';

const categories = ['OTT Platforms', 'AI Tools', 'Design Tools', 'Music', 'Education', 'Gaming', 'VPN/Cloud'];

const defaultPlatforms = [
  { name: 'Netflix', logo: 'https://upload.wikimedia.org/wikipedia/commons/0/08/Netflix_2015_logo.svg' },
  { name: 'Prime Video', logo: 'https://upload.wikimedia.org/wikipedia/commons/1/11/Amazon_Prime_Video_logo.svg' },
  { name: 'YouTube Premium', logo: 'https://upload.wikimedia.org/wikipedia/commons/b/b8/YouTube_Logo_2017.svg' },
  { name: 'Disney+ Hotstar', logo: 'https://upload.wikimedia.org/wikipedia/commons/3/3e/Disney%2B_Hotstar_logo.svg' },
  { name: 'Ullu', logo: 'https://picsum.photos/seed/ullu/100/100' },
  { name: 'NordVPN', logo: 'https://upload.wikimedia.org/wikipedia/commons/f/f9/NordVPN_logo.svg' },
  { name: 'ChatGPT Plus', logo: 'https://upload.wikimedia.org/wikipedia/commons/0/04/ChatGPT_logo.svg' },
  { name: 'Gemini Advanced', logo: 'https://upload.wikimedia.org/wikipedia/commons/8/8a/Google_Gemini_logo.svg' },
  { name: 'Google AI Studio', logo: 'https://upload.wikimedia.org/wikipedia/commons/c/c1/Google_Cloud_Logo.svg' },
  { name: 'Spotify', logo: 'https://upload.wikimedia.org/wikipedia/commons/1/19/Spotify_logo_with_text.svg' },
  { name: 'Canva Pro', logo: 'https://upload.wikimedia.org/wikipedia/commons/0/08/Canva_icon_2021.svg' },
  { name: 'Crunchyroll', logo: 'https://upload.wikimedia.org/wikipedia/commons/0/08/Crunchyroll_Logo.svg' },
  { name: 'Zee5', logo: 'https://upload.wikimedia.org/wikipedia/commons/5/5a/Zee5_logo.svg' },
  { name: 'SonyLIV', logo: 'https://upload.wikimedia.org/wikipedia/commons/d/d4/Sony_LIV_logo.svg' }
];

export default function SellForm() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [profile, setProfile] = useState<any>(null);
  const [applying, setApplying] = useState(false);
  const [existingApplication, setExistingApplication] = useState<any>(null);
  const [platforms, setPlatforms] = useState(defaultPlatforms);
  const [showPlatformDropdown, setShowPlatformDropdown] = useState(false);
  const [cooldown, setCooldown] = useState(0);
  
  const [applicationForm, setApplicationForm] = useState({
    storeName: '',
    whatsapp: '',
    altPhone1: '',
    altPhone2: '',
    realName: '',
    idProofUrl: '',
    experience: 'Beginner',
    source: '',
    reason: ''
  });
  const [formData, setFormData] = useState({
    serviceName: '',
    category: 'OTT Platforms',
    description: '',
    price: '',
    originalPrice: '',
    duration: '1 Month',
  });

  React.useEffect(() => {
    if (auth.currentUser) {
      const docRef = doc(db, 'users', auth.currentUser.uid);
      getDoc(docRef).then(snap => {
        if (snap.exists()) setProfile(snap.data());
      });

      // Check for existing application
      const q = query(collection(db, 'seller_applications'), where('uid', '==', auth.currentUser.uid));
      getDocs(q).then(snap => {
        if (!snap.empty) {
          setExistingApplication({ id: snap.docs[0].id, ...snap.docs[0].data() });
        }
      });
    }

    // Fetch platforms from buyers_needs
    const unsubNeeds = onSnapshot(collection(db, 'buyers_needs'), (snap) => {
      const needsPlatforms = snap.docs.map(doc => ({
        name: doc.data().platformName,
        logo: `https://picsum.photos/seed/${doc.data().platformName}/100/100`
      }));
      
      // Merge and remove duplicates
      const merged = [...defaultPlatforms];
      needsPlatforms.forEach(need => {
        if (!merged.find(p => p.name.toLowerCase() === need.name.toLowerCase())) {
          merged.push(need);
        }
      });
      setPlatforms(merged);
    });

    return () => unsubNeeds();
  }, []);

  React.useEffect(() => {
    if (profile?.lastListingAt) {
      const interval = setInterval(() => {
        const last = profile.lastListingAt.toMillis ? profile.lastListingAt.toMillis() : profile.lastListingAt;
        const diff = Date.now() - last;
        const remaining = Math.max(0, 5 * 60 * 1000 - diff);
        setCooldown(Math.ceil(remaining / 1000));
        if (remaining === 0) clearInterval(interval);
      }, 1000);
      return () => clearInterval(interval);
    }
  }, [profile?.lastListingAt]);

  const handleApply = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!auth.currentUser) return;
    setApplying(true);
    try {
      const appData = {
        uid: auth.currentUser.uid,
        email: auth.currentUser.email,
        ...applicationForm,
        status: 'pending',
        createdAt: serverTimestamp(),
      };
      const docRef = await addDoc(collection(db, 'seller_applications'), appData);
      setExistingApplication({ id: docRef.id, ...appData });
      alert("Application submitted! Admin will review it within 12-24 hours.");
    } catch (error) {
      console.error("Application failed:", error);
    } finally {
      setApplying(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!auth.currentUser) {
      alert("Please login to list a subscription");
      return;
    }

    if (!profile?.isApprovedSeller) {
      alert("Your seller account is not approved yet. Please apply first.");
      return;
    }

    if (cooldown > 0) {
      alert(`Please wait ${Math.floor(cooldown / 60)}m ${cooldown % 60}s before posting another listing.`);
      return;
    }

    const price = parseFloat(formData.price);
    if (formData.serviceName.toLowerCase().includes('netflix') && price < 149) {
      alert("Minimum price for Netflix is ₹149");
      return;
    }
    if (formData.serviceName.toLowerCase().includes('prime video') && price < 80) {
      alert("Minimum price for Prime Video is ₹80");
      return;
    }

    setLoading(true);
    try {
      await addDoc(collection(db, 'listings'), {
        ...formData,
        price: parseFloat(formData.price),
        originalPrice: parseFloat(formData.originalPrice),
        sellerId: auth.currentUser.uid,
        sellerName: auth.currentUser.displayName || 'Anonymous',
        status: 'active',
        createdAt: serverTimestamp(),
      });

      // Update lastListingAt
      const userRef = doc(db, 'users', auth.currentUser.uid);
      await updateDoc(userRef, {
        lastListingAt: serverTimestamp()
      });

      setSuccess(true);
      setTimeout(() => navigate('/marketplace'), 3000);
    } catch (error) {
      console.error("Error adding listing:", error);
      alert("Failed to list subscription. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  if (!auth.currentUser) {
    return (
      <div className="container mx-auto px-4 py-24 text-center">
        <h2 className="text-2xl font-bold mb-4">Please Login to Sell</h2>
        <Button onClick={() => navigate('/')}>Go to Home</Button>
      </div>
    );
  }

  if (!profile?.isApprovedSeller) {
    if (existingApplication && existingApplication.status === 'pending') {
      return (
        <div className="container mx-auto px-4 py-24 flex justify-center">
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="w-full max-w-xl"
          >
            <Card className="rounded-[3rem] border-4 border-primary/20 shadow-2xl overflow-hidden text-center">
              <div className="bg-primary p-12 text-primary-foreground">
                <Clock className="h-20 w-20 mx-auto mb-6 animate-spin-slow" />
                <CardTitle className="text-4xl font-black tracking-tighter mb-4">Verification in Progress</CardTitle>
                <CardDescription className="text-primary-foreground/80 text-lg font-bold">
                  Your application is currently being reviewed by our team.
                </CardDescription>
              </div>
              <CardContent className="p-12 space-y-8">
                <div className="bg-muted/50 p-8 rounded-[2rem] border-2 border-dashed border-primary/20">
                  <h3 className="text-xl font-black uppercase tracking-widest mb-6">Estimated Time</h3>
                  <div className="text-5xl font-black text-primary mb-2">12-24 HOURS</div>
                  <p className="text-sm text-muted-foreground font-bold">Please wait while we verify your details.</p>
                </div>

                <div className="space-y-4">
                  <p className="text-sm font-black uppercase tracking-widest text-muted-foreground">Contact Support</p>
                  <div className="flex flex-col gap-3">
                    <div className="flex items-center justify-center gap-3 bg-background p-4 rounded-2xl border-2 border-muted">
                      <Phone className="h-5 w-5 text-primary" />
                      <span className="font-bold">+91 98274 47255 / 92438 14800</span>
                    </div>
                    <div className="flex items-center justify-center gap-3 bg-background p-4 rounded-2xl border-2 border-muted">
                      <LogIn className="h-5 w-5 text-primary" />
                      <span className="font-bold">ottbond01@gmail.com</span>
                    </div>
                  </div>
                </div>

                <Button 
                  variant="outline" 
                  onClick={() => navigate('/')}
                  className="w-full h-14 rounded-2xl font-black text-lg border-2"
                >
                  Back to Home
                </Button>
              </CardContent>
            </Card>
          </motion.div>
        </div>
      );
    }

    return (
      <div className="container mx-auto px-4 py-24 flex justify-center">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="w-full max-w-2xl"
        >
          <Card className="rounded-[2.5rem] border-2 border-primary/10 shadow-2xl overflow-hidden">
            <div className="bg-primary p-8 text-primary-foreground text-center">
              <ShieldCheck className="h-16 w-16 mx-auto mb-4 animate-pulse" />
              <CardTitle className="text-3xl font-black tracking-tighter">Become a Verified Seller</CardTitle>
              <CardDescription className="text-primary-foreground/80 font-medium mt-2">
                Join our elite community of trusted subscription providers.
              </CardDescription>
            </div>
            <CardContent className="p-10 space-y-8">
              <div className="bg-muted/30 p-6 rounded-3xl border-2 border-dashed border-muted-foreground/20">
                <h4 className="font-black text-sm uppercase tracking-widest mb-4">Application Details</h4>
                <form onSubmit={handleApply} className="space-y-6">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <label className="text-[10px] font-black text-muted-foreground uppercase">Real Name</label>
                      <Input 
                        required
                        placeholder="Your full legal name"
                        value={applicationForm.realName}
                        onChange={(e) => setApplicationForm({...applicationForm, realName: e.target.value})}
                        className="rounded-xl border-2 border-muted focus:ring-primary"
                      />
                    </div>
                    <div className="space-y-2">
                      <label className="text-[10px] font-black text-muted-foreground uppercase">Store Name</label>
                      <Input 
                        required
                        placeholder="Your business/store name"
                        value={applicationForm.storeName}
                        onChange={(e) => setApplicationForm({...applicationForm, storeName: e.target.value})}
                        className="rounded-xl border-2 border-muted focus:ring-primary"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <label className="text-[10px] font-black text-muted-foreground uppercase">WhatsApp Number</label>
                      <Input 
                        required
                        placeholder="+91 00000 00000"
                        value={applicationForm.whatsapp}
                        onChange={(e) => setApplicationForm({...applicationForm, whatsapp: e.target.value})}
                        className="rounded-xl border-2 border-muted focus:ring-primary"
                      />
                    </div>
                    <div className="space-y-2">
                      <label className="text-[10px] font-black text-muted-foreground uppercase">Alt Phone Number 1</label>
                      <Input 
                        required
                        placeholder="+91 00000 00000"
                        value={applicationForm.altPhone1}
                        onChange={(e) => setApplicationForm({...applicationForm, altPhone1: e.target.value})}
                        className="rounded-xl border-2 border-muted focus:ring-primary"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <label className="text-[10px] font-black text-muted-foreground uppercase">Alt Phone Number 2</label>
                      <Input 
                        required
                        placeholder="+91 00000 00000"
                        value={applicationForm.altPhone2}
                        onChange={(e) => setApplicationForm({...applicationForm, altPhone2: e.target.value})}
                        className="rounded-xl border-2 border-muted focus:ring-primary"
                      />
                    </div>
                    <div className="space-y-2">
                      <label className="text-[10px] font-black text-muted-foreground uppercase">Experience Level</label>
                      <select 
                        className="w-full h-10 rounded-xl border-2 border-muted bg-background px-3 text-sm font-bold focus:ring-primary outline-none"
                        value={applicationForm.experience}
                        onChange={(e) => setApplicationForm({...applicationForm, experience: e.target.value})}
                      >
                        <option>Beginner</option>
                        <option>Intermediate</option>
                        <option>Pro Seller</option>
                      </select>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <label className="text-[10px] font-black text-muted-foreground uppercase">Identification Image URL (ID Proof)</label>
                    <Input 
                      required
                      placeholder="Link to your ID proof (Aadhaar/PAN/etc.)"
                      value={applicationForm.idProofUrl}
                      onChange={(e) => setApplicationForm({...applicationForm, idProofUrl: e.target.value})}
                      className="rounded-xl border-2 border-muted focus:ring-primary"
                    />
                  </div>

                  <div className="space-y-2">
                    <label className="text-[10px] font-black text-muted-foreground uppercase">Source of Subscriptions</label>
                    <Input 
                      required
                      placeholder="Direct/Reseller/etc."
                      value={applicationForm.source}
                      onChange={(e) => setApplicationForm({...applicationForm, source: e.target.value})}
                      className="rounded-xl border-2 border-muted focus:ring-primary"
                    />
                  </div>

                  <div className="space-y-2">
                    <label className="text-[10px] font-black text-muted-foreground uppercase">Why do you want to sell on OTTBond?</label>
                    <textarea 
                      required
                      className="w-full h-24 rounded-2xl border-2 border-muted bg-background p-4 text-sm font-medium focus:ring-2 focus:ring-primary outline-none transition-all"
                      placeholder="Tell us about your sources and experience..."
                      value={applicationForm.reason}
                      onChange={(e) => setApplicationForm({...applicationForm, reason: e.target.value})}
                    />
                  </div>

                  <Button 
                    type="submit"
                    disabled={applying} 
                    className="w-full h-16 rounded-2xl font-black text-xl shadow-xl shadow-primary/20 bg-primary hover:bg-primary/90 transition-all active:scale-95"
                  >
                    {applying ? <Loader2 className="h-6 w-6 animate-spin mr-2" /> : "Submit Application Request"}
                  </Button>
                </form>
              </div>

              <div className="text-center space-y-4">
                <div className="inline-flex items-center gap-2 bg-primary/10 text-primary px-4 py-2 rounded-full font-black text-xs uppercase tracking-widest animate-bounce">
                  <Clock className="h-4 w-4" />
                  Verification Time: 12-24 Hours
                </div>
                <p className="text-[10px] text-muted-foreground uppercase tracking-widest">
                  Admin: ottbond01@gmail.com
                </p>
              </div>
            </CardContent>
          </Card>
        </motion.div>
      </div>
    );
  }

  if (success) {
    return (
      <div className="container mx-auto px-4 py-24 flex justify-center">
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="w-full max-w-md"
        >
          <Card className="text-center p-12 rounded-[3rem] border-4 border-green-500/20 shadow-2xl overflow-hidden">
            <div className="bg-green-500/10 p-6 rounded-full w-24 h-24 flex items-center justify-center mx-auto mb-8">
              <CheckCircle2 className="h-12 w-12 text-green-500" />
            </div>
            <CardTitle className="text-3xl font-black tracking-tighter mb-4">Listing Successful!</CardTitle>
            <CardDescription className="text-lg font-bold mb-8">
              Your subscription is now live on the marketplace.
            </CardDescription>
            <div className="bg-muted/50 p-6 rounded-2xl border-2 border-dashed border-green-500/20">
              <p className="text-xs font-black uppercase tracking-widest text-muted-foreground mb-2">Fairness Cooldown</p>
              <p className="text-sm font-bold text-green-600">You can post your next listing in 5 minutes.</p>
            </div>
            <Button 
              onClick={() => navigate('/marketplace')}
              className="w-full h-14 rounded-2xl font-black text-lg mt-8 bg-green-500 hover:bg-green-600 shadow-xl shadow-green-500/20"
            >
              Go to Marketplace
            </Button>
          </Card>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-12 flex justify-center">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-3xl"
      >
        <Card className="rounded-[3rem] border-2 border-primary/10 shadow-2xl overflow-hidden">
          <div className="bg-primary p-10 text-primary-foreground flex items-center justify-between">
            <div>
              <CardTitle className="text-4xl font-black tracking-tighter mb-2">List Subscription</CardTitle>
              <CardDescription className="text-primary-foreground/80 font-bold text-lg">
                Create a new premium deal for the marketplace.
              </CardDescription>
            </div>
            <div className="p-4 bg-primary-foreground/10 rounded-3xl backdrop-blur-sm">
              <ShoppingBag className="h-10 w-10" />
            </div>
          </div>
          
          <CardContent className="p-10">
            <form onSubmit={handleSubmit} className="space-y-10">
              {/* Basic Info */}
              <div className="space-y-6">
                <div className="flex items-center gap-3 mb-4">
                  <div className="h-8 w-8 rounded-full bg-primary/10 text-primary flex items-center justify-center font-semibold text-sm">1</div>
                  <h3 className="text-xl font-semibold tracking-tight">Platform Details</h3>
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-2 relative">
                    <label className="text-[10px] font-semibold text-muted-foreground uppercase tracking-widest ml-1">Service Name</label>
                    <div className="relative">
                      <Input 
                        required 
                        placeholder="Select or type platform name" 
                        value={formData.serviceName}
                        onChange={(e) => setFormData({...formData, serviceName: e.target.value})}
                        onFocus={() => setShowPlatformDropdown(true)}
                        className="h-14 rounded-2xl border-2 border-muted focus:ring-primary font-medium text-lg pr-12"
                      />
                      <button 
                        type="button"
                        onClick={() => setShowPlatformDropdown(!showPlatformDropdown)}
                        className="absolute right-4 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-primary transition-colors"
                      >
                        <ChevronDown className={cn("h-5 w-5 transition-transform", showPlatformDropdown && "rotate-180")} />
                      </button>
                    </div>

                    <AnimatePresence>
                      {showPlatformDropdown && (
                        <motion.div
                          initial={{ opacity: 0, y: 10 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, y: 10 }}
                          className="absolute z-50 top-full left-0 right-0 mt-2 bg-background border-2 border-muted rounded-2xl shadow-2xl max-h-64 overflow-y-auto p-2 scrollbar-hide"
                        >
                          {platforms.filter(p => p.name.toLowerCase().includes(formData.serviceName.toLowerCase())).map((p) => (
                            <button
                              key={p.name}
                              type="button"
                              onClick={() => {
                                setFormData({...formData, serviceName: p.name});
                                setShowPlatformDropdown(false);
                              }}
                              className="w-full flex items-center gap-3 p-3 hover:bg-primary/10 rounded-xl transition-colors text-left"
                            >
                              <img src={p.logo} alt={p.name} className="h-6 w-6 object-contain rounded" referrerPolicy="no-referrer" />
                              <span className="font-medium">{p.name}</span>
                            </button>
                          ))}
                          {platforms.filter(p => p.name.toLowerCase().includes(formData.serviceName.toLowerCase())).length === 0 && (
                            <div className="p-4 text-center text-sm text-muted-foreground">
                              No platform found. Type to add custom.
                            </div>
                          )}
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                  <div className="space-y-2">
                    <label className="text-[10px] font-semibold text-muted-foreground uppercase tracking-widest ml-1">Category</label>
                    <div className="flex flex-wrap gap-2 p-2 bg-muted/30 rounded-2xl border-2 border-muted">
                      {categories.map(cat => (
                        <button 
                          key={cat}
                          type="button"
                          onClick={() => setFormData({...formData, category: cat})}
                          className={cn(
                            "px-4 py-2 rounded-xl text-[10px] font-semibold uppercase tracking-widest transition-all",
                            formData.category === cat 
                              ? "bg-primary text-white shadow-lg shadow-primary/20" 
                              : "hover:bg-background text-muted-foreground"
                          )}
                        >
                          {cat}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="text-[10px] font-semibold text-muted-foreground uppercase tracking-widest ml-1">Description & Plan Details (Optional)</label>
                  <textarea 
                    className="w-full h-32 rounded-3xl border-2 border-muted bg-background p-6 text-sm font-medium focus:ring-2 focus:ring-primary outline-none transition-all resize-none"
                    placeholder="Describe the plan (e.g., 4K UHD, 4 Screens, Personal Account, etc.)"
                    value={formData.description}
                    onChange={(e) => setFormData({...formData, description: e.target.value})}
                  />
                </div>
              </div>

              {/* Pricing Info */}
              <div className="space-y-6">
                <div className="flex items-center gap-3 mb-4">
                  <div className="h-8 w-8 rounded-full bg-primary/10 text-primary flex items-center justify-center font-semibold text-sm">2</div>
                  <h3 className="text-xl font-semibold tracking-tight">Pricing & Duration</h3>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  <div className="space-y-2">
                    <label className="text-[10px] font-semibold text-muted-foreground uppercase tracking-widest ml-1">Selling Price (₹)</label>
                    <div className="relative">
                      <span className="absolute left-4 top-1/2 -translate-y-1/2 font-semibold text-primary">₹</span>
                      <Input 
                        required 
                        type="number" 
                        placeholder="0.00" 
                        value={formData.price}
                        onChange={(e) => setFormData({...formData, price: e.target.value})}
                        className="h-14 pl-10 rounded-2xl border-2 border-muted focus:ring-primary font-semibold text-xl"
                      />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <label className="text-[10px] font-semibold text-muted-foreground uppercase tracking-widest ml-1">Original Price (₹)</label>
                    <div className="relative">
                      <span className="absolute left-4 top-1/2 -translate-y-1/2 font-semibold text-muted-foreground">₹</span>
                      <Input 
                        required 
                        type="number" 
                        placeholder="0.00" 
                        value={formData.originalPrice}
                        onChange={(e) => setFormData({...formData, originalPrice: e.target.value})}
                        className="h-14 pl-10 rounded-2xl border-2 border-muted focus:ring-primary font-medium text-xl text-muted-foreground"
                      />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <label className="text-[10px] font-semibold text-muted-foreground uppercase tracking-widest ml-1">Plan Duration</label>
                    <Input 
                      required 
                      placeholder="e.g. 1 Month, 1 Year" 
                      value={formData.duration}
                      onChange={(e) => setFormData({...formData, duration: e.target.value})}
                      className="h-14 rounded-2xl border-2 border-muted focus:ring-primary font-medium text-lg"
                    />
                  </div>
                </div>
              </div>

              <div className="pt-6">
                {cooldown > 0 && (
                  <div className="mb-6 p-4 bg-amber-500/10 border border-amber-500/20 rounded-2xl flex items-center gap-3">
                    <Clock className="h-5 w-5 text-amber-500 animate-pulse" />
                    <p className="text-sm font-bold text-amber-600">
                      Cooldown active: {Math.floor(cooldown / 60)}m {cooldown % 60}s remaining
                    </p>
                  </div>
                )}
                <Button 
                  type="submit" 
                  disabled={loading || cooldown > 0}
                  className="w-full h-20 rounded-[2rem] font-semibold text-2xl shadow-2xl shadow-primary/20 bg-primary hover:bg-primary/90 transition-all active:scale-95 gap-3"
                >
                  {loading ? <Loader2 className="h-8 w-8 animate-spin" /> : (
                    <>
                      <Zap className="h-8 w-8" />
                      {cooldown > 0 ? 'Cooldown Active' : 'Publish Listing'}
                    </>
                  )}
                </Button>
                <p className="text-center text-[10px] font-semibold text-muted-foreground uppercase tracking-[0.3em] mt-6">
                  By publishing, you agree to our seller terms and conditions.
                </p>
              </div>
            </form>
          </CardContent>
        </Card>
      </motion.div>
    </div>
  );
}
