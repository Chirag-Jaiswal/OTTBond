import { useState, useEffect } from 'react';
import { auth, db } from '../lib/firebase';
import { doc, getDoc, updateDoc } from 'firebase/firestore';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Loader2, User, Mail, ShieldCheck, Calendar, Save } from 'lucide-react';
import { motion } from 'motion/react';

export default function Profile() {
  const [profile, setProfile] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [displayName, setDisplayName] = useState('');

  useEffect(() => {
    const fetchProfile = async () => {
      if (auth.currentUser) {
        const docRef = doc(db, 'users', auth.currentUser.uid);
        const docSnap = await getDoc(docRef);
        if (docSnap.exists()) {
          const data = docSnap.data();
          setProfile(data);
          setDisplayName(data.displayName || '');
        }
      }
      setLoading(false);
    };
    fetchProfile();
  }, []);

  const handleUpdate = async () => {
    if (!auth.currentUser) return;
    setSaving(true);
    try {
      await updateDoc(doc(db, 'users', auth.currentUser.uid), {
        displayName: displayName
      });
      alert("Profile updated successfully!");
    } catch (error) {
      console.error("Update failed:", error);
      alert("Failed to update profile.");
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="container mx-auto px-4 py-24 flex justify-center">
        <Loader2 className="h-12 w-12 animate-spin text-primary" />
      </div>
    );
  }

  if (!auth.currentUser) {
    return (
      <div className="container mx-auto px-4 py-24 text-center">
        <h2 className="text-2xl font-black mb-4">Please login to view your profile</h2>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-12">
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="max-w-4xl mx-auto"
      >
        <div className="flex flex-col md:flex-row gap-8 items-start">
          {/* Left Column: Avatar & Status */}
          <div className="w-full md:w-1/3 space-y-6">
            <Card className="rounded-[2.5rem] overflow-hidden border-none shadow-2xl">
              <div className="h-32 bg-primary/10 relative">
                <div className="absolute -bottom-12 left-1/2 -translate-x-1/2">
                  <Avatar className="h-24 w-24 border-4 border-background shadow-xl">
                    <AvatarImage src={auth.currentUser.photoURL || ''} />
                    <AvatarFallback className="text-2xl font-black bg-primary/10 text-primary">
                      {auth.currentUser.displayName?.charAt(0)}
                    </AvatarFallback>
                  </Avatar>
                </div>
              </div>
              <CardContent className="pt-16 pb-8 text-center">
                <h2 className="text-xl font-black tracking-tight mb-1">{auth.currentUser.displayName}</h2>
                <p className="text-xs text-muted-foreground font-medium mb-6">{auth.currentUser.email}</p>
                
                <div className="flex flex-col gap-3">
                  <div className="bg-muted/50 p-4 rounded-2xl flex items-center justify-between">
                    <span className="text-[10px] font-black uppercase tracking-widest text-muted-foreground">Status</span>
                    <Badge className={profile?.isApprovedSeller ? "bg-primary text-white" : "bg-muted text-muted-foreground"}>
                      {profile?.isApprovedSeller ? 'Verified Seller' : 'Premium Buyer'}
                    </Badge>
                  </div>
                  {profile?.isApprovedSeller && (
                    <div className="bg-primary/5 p-4 rounded-2xl flex items-center gap-3 border border-primary/10">
                      <ShieldCheck className="h-5 w-5 text-primary" />
                      <span className="text-[10px] font-black uppercase tracking-widest text-primary">Trusted Partner</span>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>

            <Card className="rounded-[2.5rem] border-none shadow-xl bg-primary text-primary-foreground p-8">
              <div className="flex items-center gap-4 mb-4">
                <Calendar className="h-6 w-6 text-primary-foreground" />
                <div>
                  <div className="text-[10px] font-black uppercase tracking-widest text-primary-foreground/40">Member Since</div>
                  <div className="font-bold">{profile?.createdAt?.toDate().toLocaleDateString()}</div>
                </div>
              </div>
            </Card>
          </div>

          {/* Right Column: Settings */}
          <div className="flex-grow space-y-6">
            <Card className="rounded-[3rem] border-none shadow-2xl overflow-hidden">
              <CardHeader className="bg-muted/30 p-8">
                <CardTitle className="text-2xl font-black tracking-tighter">Account Settings</CardTitle>
                <CardDescription className="font-medium">Update your public profile information</CardDescription>
              </CardHeader>
              <CardContent className="p-8 space-y-8">
                <div className="space-y-4">
                  <div className="group">
                    <label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground mb-2 block ml-1">Display Name</label>
                    <div className="relative">
                      <User className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
                      <Input 
                        value={displayName}
                        onChange={(e) => setDisplayName(e.target.value)}
                        className="h-14 pl-12 rounded-2xl border-2 border-muted focus-visible:ring-primary font-bold"
                      />
                    </div>
                  </div>

                  <div className="group opacity-60">
                    <label className="text-[10px] font-black uppercase tracking-widest text-muted-foreground mb-2 block ml-1">Email Address (Private)</label>
                    <div className="relative">
                      <Mail className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
                      <Input 
                        disabled
                        value={auth.currentUser.email || ''}
                        className="h-14 pl-12 rounded-2xl border-2 border-muted font-bold bg-muted/20"
                      />
                    </div>
                  </div>
                </div>

                <Button 
                  onClick={handleUpdate}
                  disabled={saving}
                  className="w-full h-16 rounded-2xl font-black text-lg gap-3 shadow-xl shadow-primary/20 transition-all active:scale-95"
                >
                  {saving ? <Loader2 className="h-6 w-6 animate-spin" /> : <Save className="h-6 w-6" />}
                  Save Changes
                </Button>
              </CardContent>
            </Card>

            <div className="bg-muted/30 p-8 rounded-[2.5rem] border-2 border-dashed border-muted flex flex-col items-center text-center gap-4">
              <ShieldCheck className="h-10 w-10 text-primary/40" />
              <div>
                <h4 className="font-black tracking-tight">Security & Privacy</h4>
                <p className="text-xs text-muted-foreground font-medium max-w-xs mx-auto">Your data is encrypted and stored securely. We never share your private information with third parties.</p>
              </div>
            </div>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
