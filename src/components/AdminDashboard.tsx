import { useState, useEffect } from 'react';
import { db, auth } from '../lib/firebase';
import { collection, query, orderBy, onSnapshot, doc, updateDoc, getDoc } from 'firebase/firestore';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Loader2, ShieldCheck, CheckCircle2, XCircle, User, Phone, Mail, Store } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { useNavigate } from 'react-router-dom';

const ADMIN_EMAIL = 'ottbond01@gmail.com';

export default function AdminDashboard() {
  const [applications, setApplications] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [processingId, setProcessingId] = useState<string | null>(null);
  const navigate = useNavigate();

  useEffect(() => {
    if (!auth.currentUser || auth.currentUser.email !== ADMIN_EMAIL) {
      navigate('/');
      return;
    }

    const q = query(collection(db, 'seller_applications'), orderBy('createdAt', 'desc'));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const data = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      setApplications(data);
      setLoading(false);
    });

    return () => unsubscribe();
  }, [navigate]);

  const handleApprove = async (app: any) => {
    setProcessingId(app.id);
    try {
      // 1. Update application status
      await updateDoc(doc(db, 'seller_applications', app.id), {
        status: 'approved'
      });

      // 2. Update user profile to be an approved seller
      await updateDoc(doc(db, 'users', app.uid), {
        isApprovedSeller: true,
        storeName: app.storeName,
        whatsapp: app.whatsapp,
        realName: app.realName
      });

      alert(`Seller ${app.storeName} approved successfully!`);
    } catch (error) {
      console.error("Approval failed:", error);
      alert("Failed to approve seller.");
    } finally {
      setProcessingId(null);
    }
  };

  const handleReject = async (appId: string) => {
    setProcessingId(appId);
    try {
      await updateDoc(doc(db, 'seller_applications', appId), {
        status: 'rejected'
      });
      alert("Application rejected.");
    } catch (error) {
      console.error("Rejection failed:", error);
    } finally {
      setProcessingId(null);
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
    <div className="container mx-auto px-4 py-12">
      <div className="flex items-center gap-4 mb-12">
        <div className="p-4 rounded-3xl bg-primary/10 text-primary">
          <ShieldCheck className="h-8 w-8" />
        </div>
        <div>
          <h1 className="text-4xl font-black tracking-tighter">Admin Dashboard</h1>
          <p className="text-muted-foreground font-medium">Manage seller applications and platform verification</p>
        </div>
      </div>

      <div className="grid gap-6">
        <h2 className="text-2xl font-black mb-4">Seller Applications ({applications.length})</h2>
        <AnimatePresence>
          {applications.map((app) => (
            <motion.div
              key={app.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95 }}
            >
              <Card className="rounded-[2.5rem] border-2 border-muted overflow-hidden">
                <div className="bg-muted/30 p-6 border-b flex justify-between items-center">
                  <div className="flex items-center gap-4">
                    <Badge className={
                      app.status === 'approved' ? 'bg-green-500' : 
                      app.status === 'pending' ? 'bg-amber-500' : 'bg-red-500'
                    }>
                      {app.status.toUpperCase()}
                    </Badge>
                    <span className="text-xs font-bold text-muted-foreground">
                      Submitted: {app.createdAt?.toDate().toLocaleString()}
                    </span>
                  </div>
                </div>
                <CardContent className="p-8">
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                    <div className="space-y-4">
                      <div className="flex items-center gap-3">
                        <Store className="h-5 w-5 text-primary" />
                        <div>
                          <p className="text-[10px] font-black text-muted-foreground uppercase">Store Name</p>
                          <p className="font-bold text-lg">{app.storeName}</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-3">
                        <User className="h-5 w-5 text-primary" />
                        <div>
                          <p className="text-[10px] font-black text-muted-foreground uppercase">Real Name</p>
                          <p className="font-bold">{app.realName}</p>
                        </div>
                      </div>
                    </div>

                    <div className="space-y-4">
                      <div className="flex items-center gap-3">
                        <Phone className="h-5 w-5 text-primary" />
                        <div>
                          <p className="text-[10px] font-black text-muted-foreground uppercase">Contact Details</p>
                          <p className="font-bold">WA: {app.whatsapp}</p>
                          <p className="text-sm text-muted-foreground">Alt 1: {app.altPhone1}</p>
                          <p className="text-sm text-muted-foreground">Alt 2: {app.altPhone2}</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-3">
                        <Mail className="h-5 w-5 text-primary" />
                        <div>
                          <p className="text-[10px] font-black text-muted-foreground uppercase">Email</p>
                          <p className="font-bold">{app.email}</p>
                        </div>
                      </div>
                    </div>

                    <div className="flex flex-col justify-center gap-3">
                      {app.status === 'pending' && (
                        <>
                          <Button 
                            onClick={() => handleApprove(app)}
                            disabled={processingId === app.id}
                            className="h-12 rounded-xl font-black bg-green-600 hover:bg-green-700 shadow-lg shadow-green-500/20"
                          >
                            {processingId === app.id ? <Loader2 className="h-5 w-5 animate-spin" /> : <CheckCircle2 className="h-5 w-5 mr-2" />}
                            Approve Seller
                          </Button>
                          <Button 
                            variant="outline"
                            onClick={() => handleReject(app.id)}
                            disabled={processingId === app.id}
                            className="h-12 rounded-xl font-black border-2 border-destructive/20 text-destructive hover:bg-destructive/10"
                          >
                            <XCircle className="h-5 w-5 mr-2" />
                            Reject
                          </Button>
                        </>
                      )}
                    </div>
                  </div>
                  
                  <div className="mt-8 grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="p-4 bg-muted/30 rounded-2xl">
                      <p className="text-[10px] font-black text-muted-foreground uppercase mb-2 tracking-widest">Reason for Joining</p>
                      <p className="text-sm font-medium italic">"{app.reason}"</p>
                    </div>
                    {app.idProofUrl && (
                      <div className="p-4 bg-muted/30 rounded-2xl">
                        <p className="text-[10px] font-black text-muted-foreground uppercase mb-2 tracking-widest">Identification Image</p>
                        <img 
                          src={app.idProofUrl} 
                          alt="ID Proof" 
                          className="w-full h-32 object-cover rounded-xl border border-border cursor-pointer hover:scale-105 transition-transform"
                          onClick={() => window.open(app.idProofUrl, '_blank')}
                          referrerPolicy="no-referrer"
                        />
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          ))}
        </AnimatePresence>

        {applications.length === 0 && (
          <div className="text-center py-24 bg-muted/30 rounded-[3rem] border-2 border-dashed border-muted">
            <p className="text-muted-foreground font-bold">No applications found.</p>
          </div>
        )}
      </div>
    </div>
  );
}
