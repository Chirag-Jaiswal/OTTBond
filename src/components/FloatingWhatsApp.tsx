import { motion } from 'motion/react';
import { MessageSquare } from 'lucide-react';

export default function FloatingWhatsApp() {
  const handleWhatsApp = () => {
    const message = encodeURIComponent("Hi, I want to buy OTT subscription");
    window.open(`https://wa.me/919827447255?text=${message}`, '_blank');
  };

  return (
    <motion.button
      initial={{ scale: 0, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      whileHover={{ scale: 1.1 }}
      whileTap={{ scale: 0.9 }}
      onClick={handleWhatsApp}
      className="fixed bottom-6 right-6 z-50 bg-[#25D366] text-white p-4 rounded-full shadow-2xl shadow-[#25D366]/30 flex items-center justify-center group"
    >
      <div className="absolute right-full mr-4 bg-white text-black px-4 py-2 rounded-xl text-xs font-black uppercase tracking-widest opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap pointer-events-none shadow-xl">
        Chat with us
      </div>
      <MessageSquare className="h-6 w-6" />
      <span className="absolute top-0 right-0 h-3 w-3 bg-red-500 rounded-full border-2 border-white animate-pulse" />
    </motion.button>
  );
}
