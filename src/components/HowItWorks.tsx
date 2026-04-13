import { Card, CardContent } from '@/components/ui/card';
import { motion } from 'motion/react';
import { UserPlus, Search, ShoppingCart, Key, CheckCircle2, ArrowRight } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Link } from 'react-router-dom';

const steps = [
  {
    icon: <UserPlus className="h-8 w-8" />,
    title: "1. Create Account",
    description: "Sign up instantly using your Google account. It's fast, secure, and verified."
  },
  {
    icon: <Search className="h-8 w-8" />,
    title: "2. Browse Marketplace",
    description: "Explore hundreds of premium subscriptions at up to 70% discount. Use filters to find exactly what you need."
  },
  {
    icon: <ShoppingCart className="h-8 w-8" />,
    title: "3. Make a Purchase",
    description: "Click 'Buy Now' on your desired platform. Our system initiates a secure transaction between you and the seller."
  },
  {
    icon: <Key className="h-8 w-8" />,
    title: "4. Get Access",
    description: "Once the purchase is initiated, the seller will provide you with the login credentials or access link."
  },
  {
    icon: <CheckCircle2 className="h-8 w-8" />,
    title: "5. Enjoy Premium",
    description: "Start using your favorite platforms at a fraction of the cost. Your satisfaction is our priority."
  }
];

export default function HowItWorks() {
  return (
    <div className="container mx-auto px-4 py-24">
      <div className="max-w-5xl mx-auto">
        <div className="text-center mb-20">
          <h1 className="text-5xl font-black tracking-tighter mb-6">How OTT Bond Works</h1>
          <p className="text-xl text-muted-foreground font-medium max-w-2xl mx-auto">
            Your journey to affordable premium entertainment starts here. Follow these simple steps to get started.
          </p>
        </div>

        <div className="relative">
          {/* Connection Line */}
          <div className="absolute left-[50%] top-0 bottom-0 w-1 bg-primary/10 -translate-x-1/2 hidden lg:block" />

          <div className="space-y-12 lg:space-y-24">
            {steps.map((step, index) => (
              <motion.div
                key={index}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: index * 0.1 }}
                className={`flex flex-col lg:flex-row items-center gap-8 lg:gap-16 ${
                  index % 2 === 1 ? 'lg:flex-row-reverse' : ''
                }`}
              >
                <div className="flex-1 w-full">
                  <Card className="border-2 border-primary/10 hover:border-primary/30 transition-all shadow-xl rounded-[2rem] overflow-hidden">
                    <CardContent className="p-8 lg:p-12">
                      <div className="flex items-center gap-4 mb-6">
                        <div className="p-4 rounded-2xl bg-primary/10 text-primary">
                          {step.icon}
                        </div>
                        <h3 className="text-2xl font-black tracking-tight">{step.title}</h3>
                      </div>
                      <p className="text-lg text-muted-foreground font-medium leading-relaxed">
                        {step.description}
                      </p>
                    </CardContent>
                  </Card>
                </div>
                
                <div className="hidden lg:flex items-center justify-center z-10">
                  <div className="w-12 h-12 rounded-full bg-primary text-white flex items-center justify-center font-black text-xl shadow-lg shadow-primary/30">
                    {index + 1}
                  </div>
                </div>

                <div className="flex-1 hidden lg:block" />
              </motion.div>
            ))}
          </div>
        </div>

        <div className="mt-24 text-center">
          <div className="glass-card p-12 rounded-[3rem] border-2 border-primary/20">
            <h2 className="text-4xl font-black tracking-tighter mb-6">Ready to Save?</h2>
            <p className="text-lg text-muted-foreground mb-10 font-medium max-w-xl mx-auto">
              Join thousands of users who are already enjoying premium platforms at the best prices in India.
            </p>
            <div className="flex flex-wrap justify-center gap-4">
              <Link to="/marketplace">
                <Button size="lg" className="h-14 px-10 rounded-full font-black text-lg shadow-xl shadow-primary/20 gap-2">
                  Browse Marketplace
                  <ArrowRight className="h-5 w-5" />
                </Button>
              </Link>
              <Link to="/sell">
                <Button variant="outline" size="lg" className="h-14 px-10 rounded-full font-black text-lg border-primary text-primary">
                  Become a Seller
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
