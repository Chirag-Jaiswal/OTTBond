import { motion } from 'motion/react';
import { Star, Quote } from 'lucide-react';

const testimonials = [
  {
    name: "Rohit Sharma",
    location: "Delhi",
    text: "Fastest delivery I've ever seen. Got my Netflix login within 5 minutes of payment. Highly recommended!",
    rating: 5,
    avatar: "RS"
  },
  {
    name: "Priya Patel",
    location: "Mumbai",
    text: "Trusted platform. I was hesitant at first but the support team is amazing. Cheap prices for premium plans.",
    rating: 5,
    avatar: "PP"
  },
  {
    name: "Ankit Verma",
    location: "Bangalore",
    text: "Best place for shared subscriptions. Using Prime and Hotstar for 3 months now, no issues at all.",
    rating: 5,
    avatar: "AV"
  },
  {
    name: "Sneha Reddy",
    location: "Hyderabad",
    text: "Very affordable and genuine. The WhatsApp support is very responsive. 10/10 experience.",
    rating: 4,
    avatar: "SR"
  },
  {
    name: "Vikram Singh",
    location: "Jaipur",
    text: "Saved so much money this year. OTT Bond is a lifesaver for students. Instant activation is real.",
    rating: 5,
    avatar: "VS"
  },
  {
    name: "Deepak Gupta",
    location: "Kolkata",
    text: "Secure and reliable. No password change issues like other resellers. This is a professional service.",
    rating: 5,
    avatar: "DG"
  }
];

export default function Testimonials() {
  return (
    <section className="py-24 relative overflow-hidden">
      <div className="container mx-auto px-4">
        <div className="text-center mb-16">
          <h2 className="text-4xl md:text-6xl font-black tracking-tighter mb-4 text-gradient">What Our Users Say</h2>
          <p className="text-muted-foreground font-medium uppercase tracking-[0.3em] text-[10px]">Trusted by 10,000+ Happy Customers</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {testimonials.map((t, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.1 }}
              className="glass-card p-8 rounded-[2rem] relative group hover:bg-white/[0.05] transition-all"
            >
              <Quote className="absolute top-6 right-8 h-8 w-8 text-primary/10 group-hover:text-primary/20 transition-colors" />
              
              <div className="flex items-center gap-4 mb-6">
                <div className="h-12 w-12 rounded-full bg-primary/20 flex items-center justify-center text-primary font-black text-sm">
                  {t.avatar}
                </div>
                <div>
                  <h4 className="font-semibold text-foreground">{t.name}</h4>
                  <p className="text-[10px] text-muted-foreground uppercase tracking-widest font-semibold">{t.location}</p>
                </div>
              </div>

              <div className="flex gap-1 mb-4">
                {[...Array(5)].map((_, i) => (
                  <Star key={i} className={`h-3 w-3 ${i < t.rating ? 'text-yellow-500 fill-yellow-500' : 'text-white/10'}`} />
                ))}
              </div>

              <p className="text-sm text-foreground/70 leading-relaxed italic">"{t.text}"</p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
