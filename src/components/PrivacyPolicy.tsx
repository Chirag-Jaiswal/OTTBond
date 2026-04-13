import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { motion } from 'motion/react';
import { Shield, Lock, Eye, FileText, Scale } from 'lucide-react';

export default function PrivacyPolicy() {
  return (
    <div className="container mx-auto px-4 py-24">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="max-w-4xl mx-auto"
      >
        <div className="text-center mb-16">
          <h1 className="text-5xl font-black tracking-tighter mb-4">Privacy Policy</h1>
          <p className="text-xl text-muted-foreground font-medium">Your security and privacy are our top priorities at OTTBond.</p>
        </div>

        <div className="space-y-12">
          <section>
            <div className="flex items-center gap-3 mb-4">
              <div className="p-2 rounded-lg bg-primary/10 text-primary">
                <Shield className="h-6 w-6" />
              </div>
              <h2 className="text-2xl font-black tracking-tight">1. Data Collection</h2>
            </div>
            <Card className="border-2 border-muted">
              <CardContent className="p-6 text-muted-foreground leading-relaxed">
                We collect information you provide directly to us when you create an account, list a subscription, or make a purchase. This includes your name, email address, and any communication you have with other users or our support team. We use Google Authentication to ensure secure and verified access to our platform.
              </CardContent>
            </Card>
          </section>

          <section>
            <div className="flex items-center gap-3 mb-4">
              <div className="p-2 rounded-lg bg-primary/10 text-primary">
                <Lock className="h-6 w-6" />
              </div>
              <h2 className="text-2xl font-black tracking-tight">2. Information Security</h2>
            </div>
            <Card className="border-2 border-muted">
              <CardContent className="p-6 text-muted-foreground leading-relaxed">
                OTTBond implements robust security measures to protect your data. All transactions are monitored, and seller accounts are manually verified by our admin team to prevent fraudulent activities. We do not store sensitive payment information on our servers; all payments are handled through secure, encrypted third-party providers.
              </CardContent>
            </Card>
          </section>

          <section>
            <div className="flex items-center gap-3 mb-4">
              <div className="p-2 rounded-lg bg-primary/10 text-primary">
                <Eye className="h-6 w-6" />
              </div>
              <h2 className="text-2xl font-black tracking-tight">3. Use of Information</h2>
            </div>
            <Card className="border-2 border-muted">
              <CardContent className="p-6 text-muted-foreground leading-relaxed">
                The information we collect is used to provide, maintain, and improve our services. This includes processing transactions, sending technical notices, updates, and support messages. We do not sell or rent your personal information to third parties for marketing purposes.
              </CardContent>
            </Card>
          </section>

          <section>
            <div className="flex items-center gap-3 mb-4">
              <div className="p-2 rounded-lg bg-primary/10 text-primary">
                <Scale className="h-6 w-6" />
              </div>
              <h2 className="text-2xl font-black tracking-tight">4. User Responsibilities</h2>
            </div>
            <Card className="border-2 border-muted">
              <CardContent className="p-6 text-muted-foreground leading-relaxed">
                Users are responsible for maintaining the confidentiality of their account information. Sellers must ensure that the subscriptions they list are valid and comply with the respective service provider's terms of service. OTTBond acts as a marketplace and is not responsible for the direct actions of individual users, though we take swift action against reported violations.
              </CardContent>
            </Card>
          </section>

          <section>
            <div className="flex items-center gap-3 mb-4">
              <div className="p-2 rounded-lg bg-primary/10 text-primary">
                <FileText className="h-6 w-6" />
              </div>
              <h2 className="text-2xl font-black tracking-tight">5. Changes to Policy</h2>
            </div>
            <Card className="border-2 border-muted">
              <CardContent className="p-6 text-muted-foreground leading-relaxed">
                We may update this Privacy Policy from time to time. We will notify you of any changes by posting the new Privacy Policy on this page and updating the "Last Updated" date. You are advised to review this Privacy Policy periodically for any changes.
              </CardContent>
            </Card>
          </section>
        </div>

        <div className="mt-16 p-8 bg-muted/30 rounded-3xl text-center">
          <p className="text-sm text-muted-foreground font-bold">
            Last Updated: April 13, 2026. For any queries regarding our privacy practices, contact us at chandanjaiswal0410@gmail.com.
          </p>
        </div>
      </motion.div>
    </div>
  );
}
