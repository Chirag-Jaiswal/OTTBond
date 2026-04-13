import { useState, useEffect } from 'react';
import { collection, query, where, onSnapshot, orderBy } from 'firebase/firestore';
import { db } from '../lib/firebase';

export interface Listing {
  id: string;
  sellerId: string;
  sellerName: string;
  serviceName: string;
  category: string;
  description: string;
  price: number;
  originalPrice: number;
  duration: string;
  expiryDate: any;
  status: 'active' | 'sold' | 'expired';
  createdAt: any;
}

export function useListings(category?: string) {
  const [listings, setListings] = useState<Listing[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let q = query(
      collection(db, 'listings'),
      where('status', '==', 'active'),
      orderBy('createdAt', 'desc')
    );

    if (category && category !== 'All') {
      q = query(
        collection(db, 'listings'),
        where('status', '==', 'active'),
        where('category', '==', category),
        orderBy('createdAt', 'desc')
      );
    }

    const unsubscribe = onSnapshot(q, 
      (snapshot) => {
        const data = snapshot.docs.map(doc => ({
          id: doc.id,
          ...doc.data()
        })) as Listing[];
        setListings(data);
        setLoading(false);
      },
      (err) => {
        console.error("Error fetching listings:", err);
        setError(err.message);
        setLoading(false);
      }
    );

    return () => unsubscribe();
  }, [category]);

  return { listings, loading, error };
}
