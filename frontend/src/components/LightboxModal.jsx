import { useEffect } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ChevronLeft, ChevronRight, MapPin, Tag, User, X } from 'lucide-react';
import { STOCK_MEDIA } from '../assets/stockMedia';

export default function LightboxModal({ photos, currentIndex, onClose, onNavigate }) {
  const photo = currentIndex !== null && photos?.[currentIndex] ? photos[currentIndex] : null;

  useEffect(() => {
    if (!photo) return undefined;
    const handleKey = (e) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowLeft' && photos.length > 1) {
        onNavigate((currentIndex - 1 + photos.length) % photos.length);
      }
      if (e.key === 'ArrowRight' && photos.length > 1) {
        onNavigate((currentIndex + 1) % photos.length);
      }
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [photo, currentIndex, photos, onClose, onNavigate]);

  return (
    <AnimatePresence>
      {photo && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 z-50 bg-charcoal-900/95 backdrop-blur-sm flex items-center justify-center p-4 sm:p-8"
          onClick={onClose}
        >
          <button
            type="button"
            onClick={onClose}
            aria-label="Close fullscreen preview"
            className="absolute top-5 right-5 z-10 w-10 h-10 rounded-full bg-white/10 hover:bg-white/20 text-white flex items-center justify-center transition"
          >
            <X className="w-5 h-5" />
          </button>

          {photos.length > 1 && (
            <>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onNavigate((currentIndex - 1 + photos.length) % photos.length);
                }}
                aria-label="Previous photograph"
                className="absolute left-3 sm:left-6 top-1/2 -translate-y-1/2 z-10 w-11 h-11 rounded-full bg-white/10 hover:bg-white/20 text-white flex items-center justify-center transition"
              >
                <ChevronLeft className="w-6 h-6" />
              </button>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onNavigate((currentIndex + 1) % photos.length);
                }}
                aria-label="Next photograph"
                className="absolute right-3 sm:right-6 top-1/2 -translate-y-1/2 z-10 w-11 h-11 rounded-full bg-white/10 hover:bg-white/20 text-white flex items-center justify-center transition"
              >
                <ChevronRight className="w-6 h-6" />
              </button>
            </>
          )}

          <motion.div
            initial={{ scale: 0.96, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            exit={{ scale: 0.96, opacity: 0 }}
            transition={{ duration: 0.2 }}
            onClick={(e) => e.stopPropagation()}
            className="max-w-5xl w-full bg-white rounded-2xl overflow-hidden shadow-2xl grid grid-cols-1 lg:grid-cols-12 max-h-[90vh]"
          >
            <div className="lg:col-span-8 bg-charcoal-900 flex items-center justify-center max-h-[60vh] lg:max-h-[85vh]">
              <img
                src={photo.imageUrl}
                alt={photo.altText || photo.title}
                onError={(e) => {
                  e.currentTarget.src = STOCK_MEDIA.fallbackImage;
                }}
                className="max-h-[60vh] lg:max-h-[85vh] w-full object-contain"
              />
            </div>
            <div className="lg:col-span-4 p-6 sm:p-8 flex flex-col justify-between bg-white overflow-y-auto">
              <div>
                <div className="flex items-center justify-between text-xs uppercase tracking-[0.18em] text-beige-500 mb-3">
                  <span>{photo.categoryName}</span>
                  <span>
                    {currentIndex + 1} / {photos.length}
                  </span>
                </div>
                <h3 className="font-serif text-3xl font-semibold text-charcoal-900 leading-tight mb-4">
                  {photo.title}
                </h3>
                <p className="text-sm text-charcoal-700 leading-relaxed mb-6">
                  {photo.description || 'Captured and archived in the LensCraft studio collection.'}
                </p>
              </div>

              <div className="border-t border-beige-200 pt-5 space-y-3 text-sm text-charcoal-700">
                {photo.location && (
                  <div className="flex items-center gap-2.5">
                    <MapPin className="w-4 h-4 text-beige-500 shrink-0" />
                    <span>{photo.location}</span>
                  </div>
                )}
                <div className="flex items-center gap-2.5">
                  <Tag className="w-4 h-4 text-beige-500 shrink-0" />
                  <span>{photo.categoryName}</span>
                </div>
                {photo.ownerName && (
                  <div className="flex items-center gap-2.5">
                    <User className="w-4 h-4 text-beige-500 shrink-0" />
                    <span>{photo.ownerName}</span>
                  </div>
                )}
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
