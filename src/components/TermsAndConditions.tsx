import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { motion } from 'motion/react';
import { FileText, Gavel, AlertCircle, CheckCircle2, HelpCircle } from 'lucide-react';

export default function TermsAndConditions() {
  return (
    <div className="container mx-auto px-4 py-24">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="max-w-4xl mx-auto"
      >
        <div className="text-center mb-16">
          <h1 className="text-5xl font-black tracking-tighter mb-4">Terms & Conditions</h1>
          <p className="text-xl text-muted-foreground font-medium">Please read these terms carefully before using OTTBond.</p>
        </div>

        <div className="space-y-12">
          <section>
            <div className="flex items-center gap-3 mb-4">
              <div className="p-2 rounded-lg bg-primary/10 text-primary">
                <Gavel className="h-6 w-6" />
              </div>
              <h2 className="text-2xl font-black tracking-tight">1. Acceptance of Terms</h2>
            </div>
            <Card className="border-2 border-muted">
              <CardContent className="p-6 text-muted-foreground leading-relaxed">
                By accessing or using OTTBond, you agree to be bound by these Terms and Conditions and all applicable laws and regulations. If you do not agree with any of these terms, you are prohibited from using or accessing this site.
              </CardContent>
            </Card>
          </section>

          <section>
            <div className="flex items-center gap-3 mb-4">
              <div className="p-2 rounded-lg bg-primary/10 text-primary">
                <CheckCircle2 className="h-6 w-6" />
              </div>
              <h2 className="text-2xl font-black tracking-tight">2. Marketplace Rules</h2>
            </div>
            <Card className="border-2 border-muted">
              <CardContent className="p-6 text-muted-foreground leading-relaxed">
                OTTBond is a marketplace that facilitates the sharing of unused subscription periods. Sellers must provide accurate information about their listings. Buyers must confirm receipt of credentials before the escrow payment is released. Any attempt to defraud users will result in an immediate and permanent ban.
              </CardContent>
            </Card>
          </section>

          <section>
            <div className="flex items-center gap-3 mb-4">
              <div className="p-2 rounded-lg bg-primary/10 text-primary">
                <AlertCircle className="h-6 w-6" />
              </div>
              <h2 className="text-2xl font-black tracking-tight">3. Refund Policy</h2>
            </div>
            <Card className="border-2 border-muted">
              <CardContent className="p-6 text-muted-foreground leading-relaxed">
                Refunds are only issued if the credentials provided do not work or if the subscription is terminated before the agreed duration. Disputes must be raised within 24 hours of purchase. Our admin team will review all disputes and their decision will be final.
              </CardContent>
            </Card>
          </section>

          <section>
            <div className="flex items-center gap-3 mb-4">
              <div className="p-2 rounded-lg bg-primary/10 text-primary">
                <HelpCircle className="h-6 w-6" />
              </div>
              <h2 className="text-2xl font-black tracking-tight">4. Limitation of Liability</h2>
            </div>
            <Card className="border-2 border-muted">
              <CardContent className="p-6 text-muted-foreground leading-relaxed">
                OTTBond is not responsible for any actions taken by the original subscription providers (e.g., Netflix, Spotify) against shared accounts. Users assume all risks associated with sharing or purchasing shared subscriptions.
              </CardContent>
            </Card>
          </section>
        </div>

        <div className="mt-16 p-8 bg-muted/30 rounded-3xl text-center">
          <p className="text-sm text-muted-foreground font-bold">
            Last Updated: April 13, 2026. By using our service, you acknowledge that you have read and understood these terms.
          </p>
        </div>
      </motion.div>
    </div>
  );
}
