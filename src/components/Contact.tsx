import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Phone, MessageSquare, Mail, MapPin, Clock } from 'lucide-react';
import { motion } from 'motion/react';
import { Button } from '@/components/ui/button';

export default function Contact() {
  return (
    <div className="container mx-auto px-4 py-24">
      <div className="max-w-5xl mx-auto">
        <div className="text-center mb-16">
          <h1 className="text-5xl font-black tracking-tighter mb-4">Contact Us</h1>
          <p className="text-xl text-muted-foreground font-medium">We're here to help you with any queries or support.</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
          >
            <Card className="h-full border-2 hover:border-primary/50 transition-all text-center p-8">
              <div className="flex justify-center mb-6">
                <div className="p-4 rounded-full bg-primary/10 text-primary">
                  <Phone className="h-8 w-8" />
                </div>
              </div>
              <CardTitle className="text-2xl font-black mb-4">Call Us</CardTitle>
              <div className="space-y-2 font-bold text-lg">
                <p>9243814800</p>
                <p>9827447255</p>
              </div>
              <p className="mt-4 text-sm text-muted-foreground">Available for calls and WhatsApp</p>
            </Card>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
          >
            <Card className="h-full border-2 hover:border-primary/50 transition-all text-center p-8">
              <div className="flex justify-center mb-6">
                <div className="p-4 rounded-full bg-primary/10 text-primary">
                  <Mail className="h-8 w-8" />
                </div>
              </div>
              <CardTitle className="text-2xl font-black mb-4">Email Us</CardTitle>
              <p className="font-bold text-lg">chandanjaiswal0410@gmail.com</p>
              <p className="mt-4 text-sm text-muted-foreground">We usually respond within 24 hours</p>
            </Card>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
          >
            <Card className="h-full border-2 hover:border-primary/50 transition-all text-center p-8">
              <div className="flex justify-center mb-6">
                <div className="p-4 rounded-full bg-primary/10 text-primary">
                  <Clock className="h-8 w-8" />
                </div>
              </div>
              <CardTitle className="text-2xl font-black mb-4">Working Hours</CardTitle>
              <div className="space-y-2 font-bold text-lg">
                <p>24 / 7 Available</p>
                <p>Open All Days</p>
              </div>
              <p className="mt-4 text-sm text-muted-foreground">IST (India Standard Time)</p>
            </Card>
          </motion.div>
        </div>

        <div className="mt-24 text-center">
          <div className="glass-card p-12 rounded-3xl border-2 border-primary/20 max-w-3xl mx-auto">
            <h2 className="text-3xl font-black mb-6">Need Instant Support?</h2>
            <p className="text-lg text-muted-foreground mb-8 font-medium">
              Join our Telegram group or contact us directly on WhatsApp for faster resolution of your issues.
            </p>
            <div className="flex flex-wrap justify-center gap-4">
              <Button size="lg" className="h-14 px-8 rounded-full font-black text-lg shadow-xl shadow-primary/20">
                Chat on WhatsApp
              </Button>
              <Button variant="outline" size="lg" className="h-14 px-8 rounded-full font-black text-lg border-primary text-primary">
                Join Telegram
              </Button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
