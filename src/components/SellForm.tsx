import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { auth, db } from '../lib/firebase';
import { collection, addDoc, serverTimestamp, doc, getDoc, query, where, getDocs } from 'firebase/firestore';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Loader2, CheckCircle2, ShieldCheck, Clock, Phone, LogIn } from 'lucide-react';
import { motion } from 'motion/react';

const categories = ['OTT Platforms', 'AI Tools', 'Design Tools', 'Music', 'Education', 'Gaming', 'VPN/Cloud'];

export default function SellForm() {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [profile, setProfile] = useState<any>(null);
  const [applying, setApplying] = useState(false);
  const [existingApplication, setExistingApplication] = useState<any>(null);
  const [applicationForm, setApplicationForm] = useState({
    storeName: '',
    whatsapp: '',
    altPhone1: '',
    altPhone2: '',
    realName: '',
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
  }, []);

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
      setSuccess(true);
      setTimeout(() => navigate('/marketplace'), 2000);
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
              <div className="bg-primary p-12 text-white">
                <Clock className="h-20 w-20 mx-auto mb-6 animate-spin-slow" />
                <CardTitle className="text-4xl font-black tracking-tighter mb-4">Verification in Progress</CardTitle>
                <CardDescription className="text-white/80 text-lg font-bold">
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
                      <span className="font-bold">+91 00000 00000</span>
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
            <div className="bg-primary p-8 text-white text-center">
              <ShieldCheck className="h-16 w-16 mx-auto mb-4 animate-pulse" />
              <CardTitle className="text-3xl font-black tracking-tighter">Become a Verified Seller</CardTitle>
              <CardDescription className="text-white/80 font-medium mt-2">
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
        <Card className="w-full max-w-md text-center p-8">
          <div className="flex justify-center mb-6">
            <CheckCircle2 className="h-16 w-16 text-green-500" />
          </div>
          <CardTitle className="text-2xl mb-2">Listing Successful!</CardTitle>
          <CardDescription>Your subscription has been listed on the marketplace. Redirecting...</CardDescription>
        </Card>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-12 flex justify-center">
      <Card className="w-full max-w-2xl border-muted-foreground/20">
        <CardHeader>
          <CardTitle className="text-2xl">List Your Subscription</CardTitle>
          <CardDescription>Fill in the details of the subscription you want to sell.</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-2">
                <label className="text-sm font-medium">Service Name</label>
                <Input 
                  required 
                  placeholder="e.g. Netflix, Spotify" 
                  value={formData.serviceName}
                  onChange={(e) => setFormData({...formData, serviceName: e.target.value})}
                />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium">Category</label>
                <div className="flex flex-wrap gap-2">
                  {categories.map(cat => (
                    <Badge 
                      key={cat}
                      variant={formData.category === cat ? 'default' : 'outline'}
                      className="cursor-pointer px-3 py-1"
                      onClick={() => setFormData({...formData, category: cat})}
                    >
                      {cat}
                    </Badge>
                  ))}
                </div>
              </div>
            </div>

            <div className="space-y-2">
              <label className="text-sm font-medium">Description</label>
              <textarea 
                className="flex min-h-[100px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
                placeholder="Describe the plan details, number of screens, etc."
                value={formData.description}
                onChange={(e) => setFormData({...formData, description: e.target.value})}
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="space-y-2">
                <label className="text-sm font-medium">Your Price (₹)</label>
                <Input 
                  required 
                  type="number" 
                  placeholder="0.00" 
                  value={formData.price}
                  onChange={(e) => setFormData({...formData, price: e.target.value})}
                />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium">Original Price (₹)</label>
                <Input 
                  required 
                  type="number" 
                  placeholder="0.00" 
                  value={formData.originalPrice}
                  onChange={(e) => setFormData({...formData, originalPrice: e.target.value})}
                />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium">Duration</label>
                <Input 
                  required 
                  placeholder="e.g. 1 Month, 3 Months" 
                  value={formData.duration}
                  onChange={(e) => setFormData({...formData, duration: e.target.value})}
                />
              </div>
            </div>

            <Button type="submit" className="w-full h-12 text-lg font-bold" disabled={loading}>
              {loading ? <Loader2 className="h-5 w-5 animate-spin mr-2" /> : null}
              List Subscription
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
