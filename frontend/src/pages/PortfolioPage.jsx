import { useEffect, useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { Expand, MapPin, Search } from 'lucide-react';
import { photoService } from '../services/photoService';
import { STOCK_MEDIA } from '../assets/stockMedia';
import LightboxModal from '../components/LightboxModal';
import LoadingSpinner from '../components/LoadingSpinner';

const CATEGORIES = ['All', 'Wedding', 'Portrait', 'Fashion', 'Nature', 'Wildlife', 'Travel', 'Events'];

export default function PortfolioPage() {
  const [photos, setPhotos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [search, setSearch] = useState('');
  const [lightboxIndex, setLightboxIndex] = useState(null);

  useEffect(() => {
    let active = true;
    const loadPortfolio = async () => {
      setLoading(true);
      try {
        const res = await photoService.getPublicPortfolio();
        if (active) setPhotos(res.data || []);
      } finally {
        if (active) setLoading(false);
      }
    };
    loadPortfolio();
    return () => {
      active = false;
    };
  }, []);

  const filteredPhotos = useMemo(() => {
    return photos.filter((photo) => {
      const catMatch =
        selectedCategory === 'All' ||
        photo.categoryName?.toLowerCase() === selectedCategory.toLowerCase();
      const q = search.trim().toLowerCase();
      const searchMatch =
        !q ||
        photo.title?.toLowerCase().includes(q) ||
        photo.description?.toLowerCase().includes(q) ||
        photo.location?.toLowerCase().includes(q) ||
        photo.categoryName?.toLowerCase().includes(q);
      return catMatch && searchMatch;
    });
  }, [photos, selectedCategory, search]);

  return (
    <div className="bg-white">
      <section className="bg-ivory border-b border-beige-200/80 py-16 sm:py-20">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 text-center max-w-3xl">
          <p className="text-xs uppercase tracking-[0.25em] text-beige-500 font-medium mb-3">
            Public Exhibition
          </p>
          <h1 className="font-serif text-4xl sm:text-6xl font-semibold text-charcoal-900">
            Selected Photography Portfolio
          </h1>
          <p className="text-base text-charcoal-700/85 mt-4 leading-relaxed">
            A curated collection of weddings, intimate portraits, fashion editorials, landscapes, wildlife, and cultural journeys. Curated stock imagery is gracefully replaceable with personal studio series.
          </p>
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-5 sm:px-8 py-10 sm:py-14">
        {/* Filter Bar */}
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-5 mb-10">
          <div className="flex flex-wrap items-center gap-2">
            {CATEGORIES.map((category) => (
              <button
                key={category}
                type="button"
                onClick={() => setSelectedCategory(category)}
                className={`px-4 py-2 rounded-full text-xs font-medium uppercase tracking-wider transition ${
                  selectedCategory === category
                    ? 'bg-charcoal-900 text-white'
                    : 'bg-ivory text-charcoal-700 border border-beige-200 hover:border-charcoal-900'
                }`}
              >
                {category}
              </button>
            ))}
          </div>

          <div className="relative w-full lg:w-72">
            <Search className="w-4 h-4 text-charcoal-700/50 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search title or location..."
              className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-beige-200 text-sm focus:outline-none focus:border-charcoal-900"
            />
          </div>
        </div>

        {loading ? (
          <LoadingSpinner label="Curating Gallery..." />
        ) : filteredPhotos.length === 0 ? (
          <div className="text-center py-20 border border-dashed border-beige-200 rounded-2xl bg-ivory/60">
            <p className="font-serif text-2xl text-charcoal-900">No photographs match your filter.</p>
            <p className="text-sm text-charcoal-700/80 mt-2">
              Try selecting another category or clearing your search query.
            </p>
          </div>
        ) : (
          <div className="columns-1 sm:columns-2 lg:columns-3 gap-6 space-y-6">
            {filteredPhotos.map((photo, index) => (
              <motion.article
                key={photo.id}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.35, delay: Math.min(index * 0.03, 0.3) }}
                onClick={() => setLightboxIndex(index)}
                className="break-inside-avoid group relative rounded-2xl overflow-hidden bg-ivory border border-beige-200/70 cursor-pointer shadow-card hover:shadow-soft transition"
              >
                <img
                  src={photo.imageUrl}
                  alt={photo.altText || photo.title}
                  loading="lazy"
                  onError={(e) => {
                    e.currentTarget.src = STOCK_MEDIA.fallbackImage;
                  }}
                  className="w-full h-auto object-cover transition duration-500 group-hover:scale-[1.03]"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-charcoal-900/85 via-charcoal-900/20 to-transparent opacity-0 group-hover:opacity-100 transition duration-300 flex flex-col justify-between p-5">
                  <div className="flex justify-between items-center">
                    <span className="px-3 py-1 rounded-full bg-white/90 text-charcoal-900 text-[11px] font-medium uppercase tracking-wider">
                      {photo.categoryName}
                    </span>
                    <span className="w-8 h-8 rounded-full bg-white/20 backdrop-blur-sm text-white flex items-center justify-center">
                      <Expand className="w-4 h-4" />
                    </span>
                  </div>
                  <div className="text-white">
                    <h3 className="font-serif text-2xl font-semibold leading-tight">{photo.title}</h3>
                    {photo.location && (
                      <p className="text-xs text-white/80 mt-1 flex items-center gap-1.5">
                        <MapPin className="w-3.5 h-3.5" />
                        <span>{photo.location}</span>
                      </p>
                    )}
                  </div>
                </div>
              </motion.article>
            ))}
          </div>
        )}
      </section>

      <LightboxModal
        photos={filteredPhotos}
        currentIndex={lightboxIndex}
        onClose={() => setLightboxIndex(null)}
        onNavigate={(nextIdx) => setLightboxIndex(nextIdx)}
      />
    </div>
  );
}
