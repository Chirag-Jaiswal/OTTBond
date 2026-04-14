import { ShieldCheck, Zap, Headphones, Lock } from 'lucide-react';
import { motion } from 'motion/react';

const trustItems = [
  {
    title: "100% Safe Payments",
    desc: "Your transactions are protected by industry-leading encryption and escrow.",
    icon: <ShieldCheck className="h-8 w-8" />
  },
  {
    title: "Instant Delivery",
    desc: "Get your login credentials instantly via WhatsApp or email after payment.",
    icon: <Zap className="h-8 w-8" />
  },
  {
    title: "24/7 Support",
    desc: "Our dedicated team is always available on WhatsApp to help you out.",
    icon: <Headphones className="h-8 w-8" />
  },
  {
    title: "No Password Change",
    desc: "We guarantee that your profile will remain active throughout the duration.",
    icon: <Lock className="h-8 w-8" />
  }
];

export default function TrustSection() {
  return (
    <section className="py-24 bg-muted/10 border-y border-border">
      <div className="container mx-auto px-4">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-12">
          {trustItems.map((item, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.1 }}
              className="flex flex-col items-center text-center group"
            >
              <div className="h-16 w-16 rounded-2xl bg-primary/10 flex items-center justify-center text-primary mb-6 group-hover:scale-110 group-hover:bg-primary group-hover:text-white transition-all duration-500">
                {item.icon}
              </div>
              <h3 className="text-xl font-semibold mb-3 tracking-tight">{item.title}</h3>
              <p className="text-sm text-muted-foreground leading-relaxed font-medium">{item.desc}</p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
