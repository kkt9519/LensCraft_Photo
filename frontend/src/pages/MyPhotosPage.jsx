import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowUpDown,
  Edit3,
  Expand,
  Globe,
  Images,
  Lock,
  MapPin,
  Search,
  Trash2,
  UploadCloud,
} from 'lucide-react';
import { photoService } from '../services/photoService';
import { categoryService } from '../services/platformService';
import { extractErrorMessage } from '../services/api';
import { useToast } from '../hooks/useAppContext';
import { STOCK_MEDIA } from '../assets/stockMedia';
import { formatDate } from '../utils/formatters';
import LoadingSpinner from '../components/LoadingSpinner';
import LightboxModal from '../components/LightboxModal';
import EditPhotoModal from '../components/EditPhotoModal';

export default function MyPhotosPage() {
  const toast = useToast();
  const [photos, setPhotos] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);

  const [search, setSearch] = useState('');
  const [categoryId, setCategoryId] = useState('');
  const [sortDir, setSortDir] = useState('desc');

  const [lightboxIndex, setLightboxIndex] = useState(null);
  const [editingPhoto, setEditingPhoto] = useState(null);

  const fetchPhotos = useCallback(async () => {
    setLoading(true);
    try {
      const params = { sort: sortDir };
      if (search.trim()) params.search = search.trim();
      if (categoryId) params.categoryId = categoryId;
      const res = await photoService.getMyPhotos(params);
      setPhotos(res.data || []);
    } catch (err) {
      toast.error(extractErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, [search, categoryId, sortDir, toast]);

  useEffect(() => {
    categoryService.getCategories().then((res) => setCategories(res.data || []));
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => {
      fetchPhotos();
    }, 200);
    return () => clearTimeout(timer);
  }, [fetchPhotos]);

  const handleDelete = async (photo) => {
    if (!window.confirm(`Delete "${photo.title}" permanently?`)) return;
    try {
      await photoService.deletePhoto(photo.id);
      setPhotos((prev) => prev.filter((p) => p.id !== photo.id));
      toast.success('Photograph deleted.');
    } catch (err) {
      toast.error(extractErrorMessage(err));
    }
  };

  const handlePhotoUpdated = (updated) => {
    setPhotos((prev) => prev.map((p) => (p.id === updated.id ? updated : p)));
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <p className="text-xs uppercase tracking-[0.2em] text-beige-500 font-medium">
            Private Collection
          </p>
          <h1 className="font-serif text-3xl sm:text-4xl font-semibold text-charcoal-900 mt-1">
            My Photos Gallery
          </h1>
        </div>

        <Link
          to="/dashboard/upload"
          className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-charcoal-900 text-white text-sm font-medium hover:bg-charcoal-800 transition shrink-0"
        >
          <UploadCloud className="w-4 h-4" />
          <span>Upload Photo</span>
        </Link>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-2xl border border-beige-200 p-4 flex flex-col md:flex-row gap-3 items-stretch md:items-center shadow-card">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-charcoal-700/50 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by title, description, or location..."
            className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-beige-200 text-sm focus:outline-none focus:border-charcoal-900"
          />
        </div>

        <select
          value={categoryId}
          onChange={(e) => setCategoryId(e.target.value)}
          className="px-3.5 py-2.5 rounded-xl border border-beige-200 text-sm bg-white focus:outline-none focus:border-charcoal-900"
        >
          <option value="">All Categories</option>
          {categories.map((cat) => (
            <option key={cat.id} value={cat.id}>
              {cat.name}
            </option>
          ))}
        </select>

        <button
          type="button"
          onClick={() => setSortDir((d) => (d === 'desc' ? 'asc' : 'desc'))}
          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl border border-beige-200 text-sm font-medium text-charcoal-800 hover:bg-beige-50 transition"
        >
          <ArrowUpDown className="w-4 h-4" />
          <span>{sortDir === 'desc' ? 'Newest First' : 'Oldest First'}</span>
        </button>
      </div>

      {/* Gallery Grid / Empty State */}
      {loading ? (
        <LoadingSpinner label="Loading Your Gallery..." />
      ) : photos.length === 0 ? (
        <div className="bg-white rounded-2xl border border-dashed border-beige-300 py-20 px-6 text-center shadow-card">
          <div className="w-16 h-16 rounded-2xl bg-ivory border border-beige-200 flex items-center justify-center mx-auto mb-5">
            <Images className="w-7 h-7 text-beige-500" strokeWidth={1.5} />
          </div>
          <h2 className="font-serif text-3xl font-semibold text-charcoal-900">
            Your gallery is waiting for its first frame
          </h2>
          <p className="text-sm text-charcoal-700/80 mt-2 max-w-md mx-auto leading-relaxed">
            {search || categoryId
              ? 'No photographs match your current search or category filter.'
              : 'Upload your photographs from your computer to curate, organize, and preview them in fullscreen.'}
          </p>
          <Link
            to="/dashboard/upload"
            className="inline-flex items-center gap-2 mt-6 px-6 py-3 rounded-xl bg-charcoal-900 text-white text-sm font-medium hover:bg-charcoal-800 transition"
          >
            <UploadCloud className="w-4 h-4" />
            <span>Upload Your First Photo</span>
          </Link>
        </div>
      ) : (
        <div className="columns-1 sm:columns-2 lg:columns-3 gap-6 space-y-6">
          {photos.map((photo, index) => (
            <div
              key={photo.id}
              className="break-inside-avoid bg-white rounded-2xl border border-beige-200 overflow-hidden shadow-card hover:shadow-soft transition group"
            >
              <div
                onClick={() => setLightboxIndex(index)}
                className="relative cursor-pointer overflow-hidden bg-ivory"
              >
                <img
                  src={photo.imageUrl}
                  alt={photo.altText || photo.title}
                  loading="lazy"
                  onError={(e) => {
                    e.currentTarget.src = STOCK_MEDIA.fallbackImage;
                  }}
                  className="w-full h-auto object-cover group-hover:scale-[1.02] transition duration-500"
                />
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    setLightboxIndex(index);
                  }}
                  aria-label="Fullscreen preview"
                  className="absolute top-3 right-3 w-9 h-9 rounded-full bg-charcoal-900/75 text-white opacity-0 group-hover:opacity-100 transition flex items-center justify-center"
                >
                  <Expand className="w-4 h-4" />
                </button>
                <span className="absolute top-3 left-3 px-2.5 py-1 rounded-full bg-white/90 text-charcoal-900 text-[11px] font-medium inline-flex items-center gap-1">
                  {photo.isPublic ? (
                    <>
                      <Globe className="w-3 h-3 text-emerald-700" />
                      <span>Public</span>
                    </>
                  ) : (
                    <>
                      <Lock className="w-3 h-3 text-charcoal-700" />
                      <span>Private</span>
                    </>
                  )}
                </span>
              </div>

              <div className="p-4">
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <h3 className="font-serif text-xl font-semibold text-charcoal-900 truncate">
                      {photo.title}
                    </h3>
                    <p className="text-xs text-beige-500 uppercase tracking-wider font-medium mt-0.5">
                      {photo.categoryName}
                    </p>
                  </div>
                  <div className="flex items-center gap-1 shrink-0">
                    <button
                      type="button"
                      onClick={() => setEditingPhoto(photo)}
                      title="Edit details"
                      className="p-2 rounded-lg text-charcoal-700 hover:bg-beige-50 hover:text-charcoal-900 transition"
                    >
                      <Edit3 className="w-4 h-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDelete(photo)}
                      title="Delete photograph"
                      className="p-2 rounded-lg text-charcoal-700 hover:bg-red-50 hover:text-red-600 transition"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>

                {photo.description && (
                  <p className="text-xs text-charcoal-700/85 mt-2 line-clamp-2">{photo.description}</p>
                )}

                <div className="flex items-center justify-between text-[11px] text-charcoal-700/70 mt-3 pt-3 border-t border-beige-100">
                  <span className="inline-flex items-center gap-1 truncate">
                    {photo.location && (
                      <>
                        <MapPin className="w-3 h-3 shrink-0" />
                        <span className="truncate">{photo.location}</span>
                      </>
                    )}
                  </span>
                  <span className="shrink-0">{formatDate(photo.createdAt)}</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      <LightboxModal
        photos={photos}
        currentIndex={lightboxIndex}
        onClose={() => setLightboxIndex(null)}
        onNavigate={(next) => setLightboxIndex(next)}
      />

      <EditPhotoModal
        photo={editingPhoto}
        categories={categories}
        onClose={() => setEditingPhoto(null)}
        onSaved={handlePhotoUpdated}
      />
    </div>
  );
}
