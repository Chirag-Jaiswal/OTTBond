import { useState, useEffect } from 'react';
import { useListings, Listing } from '../hooks/useListings';
import ListingCard from './ListingCard';
import { Input } from '@/components/ui/input';
import { Tabs, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Search, Filter, Loader2 } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { useSearchParams } from 'react-router-dom';

const categories = ['All', 'OTT Platforms', 'AI Tools', 'Design Tools', 'Music', 'Education', 'Gaming', 'VPN/Cloud'];

export default function Marketplace() {
  const [searchParams] = useSearchParams();
  const [selectedCategory, setSelectedCategory] = useState(searchParams.get('category') || 'All');
  const [searchQuery, setSearchQuery] = useState(searchParams.get('q') || '');
  const { listings, loading, error } = useListings(selectedCategory);

  useEffect(() => {
    const q = searchParams.get('q');
    const cat = searchParams.get('category');
    if (q) setSearchQuery(q);
    if (cat) setSelectedCategory(cat);
  }, [searchParams]);

  const filteredListings = listings.filter(listing => 
    listing.serviceName.toLowerCase().includes(searchQuery.toLowerCase()) ||
    listing.description?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="container mx-auto px-4 py-20">
      <div className="flex flex-col gap-12 mb-20">
        <div className="flex flex-col md:flex-row items-center justify-between gap-8">
          <div className="w-full md:w-auto overflow-x-auto pb-4 scrollbar-hide">
            <Tabs value={selectedCategory} onValueChange={setSelectedCategory} className="w-full">
              <TabsList className="h-16 p-1.5 glass-card border-border gap-2 rounded-2xl">
                {categories.map(cat => (
                  <TabsTrigger 
                    key={cat} 
                    value={cat} 
                    className="px-8 h-13 rounded-xl data-[state=active]:bg-primary data-[state=active]:text-white transition-all font-semibold text-[10px] uppercase tracking-widest"
                  >
                    {cat}
                  </TabsTrigger>
                ))}
              </TabsList>
            </Tabs>
          </div>
          
          <div className="relative w-full md:w-96 group">
            <Search className="absolute left-5 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground/30 group-focus-within:text-primary transition-colors" />
            <Input 
              className="h-16 pl-14 pr-6 rounded-2xl border-border bg-muted/30 backdrop-blur-xl focus-visible:ring-primary/20 font-semibold shadow-2xl placeholder:text-muted-foreground/30"
              placeholder="Search platform..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
        </div>

        <div className="flex items-center gap-4">
          <div className="h-px flex-grow bg-gradient-to-r from-transparent via-border to-transparent" />
          <div className="flex items-center gap-2 text-[10px] font-semibold uppercase tracking-[0.3em] text-muted-foreground/40">
            <Filter className="h-3 w-3" />
            Showing {filteredListings.length} Results
          </div>
          <div className="h-px flex-grow bg-gradient-to-r from-transparent via-border to-transparent" />
        </div>
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-24">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
        </div>
      ) : error ? (
        <div className="text-center py-24 text-destructive">
          <p>Error loading marketplace: {error}</p>
        </div>
      ) : filteredListings.length === 0 ? (
        <div className="text-center py-24 text-muted-foreground">
          <p className="text-xl font-medium">No listings found</p>
          <p className="mt-2 text-sm">Try adjusting your search or category filters.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
          <AnimatePresence mode="popLayout">
            {filteredListings.map((listing) => (
              <motion.div
                key={listing.id}
                layout
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.9 }}
                transition={{ duration: 0.3 }}
              >
                <ListingCard 
                  listing={listing} 
                />
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      )}
    </div>
  );
}
