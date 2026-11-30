import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ArrowRight,
  CalendarCheck,
  Clock,
  FolderOpen,
  Images,
  UploadCloud,
} from 'lucide-react';
import { dashboardService } from '../services/platformService';
import { useAuth } from '../hooks/useAppContext';
import { STOCK_MEDIA } from '../assets/stockMedia';
import { formatDate } from '../utils/formatters';
import LoadingSpinner from '../components/LoadingSpinner';

export default function DashboardPage() {
  const { user } = useAuth();
  const [summary, setSummary] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    const loadSummary = async () => {
      try {
        const res = await dashboardService.getSummary();
        if (active) setSummary(res.data);
      } finally {
        if (active) setLoading(false);
      }
    };
    loadSummary();
    return () => {
      active = false;
    };
  }, []);

  if (loading) {
    return <LoadingSpinner label="Loading Studio Dashboard..." />;
  }

  const stats = [
    {
      label: 'Total Uploaded Photos',
      value: summary?.totalPhotos ?? 0,
      icon: Images,
      accent: 'bg-beige-100 text-charcoal-900',
      to: '/dashboard/my-photos',
    },
    {
      label: 'Total Bookings',
      value: summary?.totalBookings ?? 0,
      icon: CalendarCheck,
      accent: 'bg-beige-100 text-charcoal-900',
      to: '/dashboard/bookings',
    },
    {
      label: 'Pending Bookings',
      value: summary?.pendingBookings ?? 0,
      icon: Clock,
      accent: 'bg-amber-50 text-amber-800',
      to: '/dashboard/bookings',
    },
  ];

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="bg-white rounded-2xl border border-beige-200 p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-6 shadow-card">
        <div>
          <p className="text-xs uppercase tracking-[0.2em] text-beige-500 font-medium">
            Studio Workspace
          </p>
          <h1 className="font-serif text-3xl sm:text-4xl font-semibold text-charcoal-900 mt-1">
            Welcome back, {user?.fullName}
          </h1>
          <p className="text-sm text-charcoal-700/80 mt-2">
            Manage your private photograph archive, review upcoming bookings, and curate your visual portfolio.
          </p>
        </div>

        <Link
          to="/dashboard/upload"
          className="inline-flex items-center justify-center gap-2.5 px-5 py-3 rounded-xl bg-charcoal-900 text-white text-sm font-medium hover:bg-charcoal-800 transition shrink-0 shadow-card"
        >
          <UploadCloud className="w-4 h-4" />
          <span>Quick Upload</span>
        </Link>
      </div>

      {/* Stat Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {stats.map((stat, idx) => {
          const Icon = stat.icon;
          return (
            <motion.div
              key={stat.label}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: idx * 0.06 }}
            >
              <Link
                to={stat.to}
                className="block bg-white rounded-2xl border border-beige-200 p-6 shadow-card hover:shadow-soft hover:border-beige-300 transition"
              >
                <div className="flex items-center justify-between">
                  <span className={`w-11 h-11 rounded-xl flex items-center justify-center ${stat.accent}`}>
                    <Icon className="w-5 h-5" />
                  </span>
                  <ArrowRight className="w-4 h-4 text-charcoal-700/40" />
                </div>
                <p className="font-serif text-4xl font-semibold text-charcoal-900 mt-5">
                  {stat.value}
                </p>
                <p className="text-xs uppercase tracking-[0.14em] text-charcoal-700/75 mt-1.5">
                  {stat.label}
                </p>
              </Link>
            </motion.div>
          );
        })}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Recent Uploaded Photographs */}
        <div className="lg:col-span-8 bg-white rounded-2xl border border-beige-200 p-6 sm:p-7 shadow-card">
          <div className="flex items-center justify-between mb-6">
            <div>
              <h2 className="font-serif text-2xl font-semibold text-charcoal-900">
                Recent Uploaded Photographs
              </h2>
              <p className="text-xs text-charcoal-700/75 mt-0.5">
                Your latest additions to LensCraft.
              </p>
            </div>
            <Link
              to="/dashboard/my-photos"
              className="text-xs font-medium uppercase tracking-wider text-charcoal-900 hover:text-beige-500 transition inline-flex items-center gap-1"
            >
              <span>View Gallery</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          {!summary?.recentPhotos || summary.recentPhotos.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-beige-300 bg-ivory/70 py-14 px-6 text-center">
              <Images className="w-9 h-9 text-beige-500 mx-auto mb-3" strokeWidth={1.5} />
              <p className="font-serif text-2xl text-charcoal-900">No photographs uploaded yet</p>
              <p className="text-sm text-charcoal-700/80 mt-1.5 max-w-sm mx-auto">
                Start building your private gallery by uploading your first high-resolution photograph.
              </p>
              <Link
                to="/dashboard/upload"
                className="inline-flex items-center gap-2 mt-5 px-5 py-2.5 rounded-xl bg-charcoal-900 text-white text-sm font-medium hover:bg-charcoal-800 transition"
              >
                <UploadCloud className="w-4 h-4" />
                <span>Upload Your First Photo</span>
              </Link>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
              {summary.recentPhotos.map((photo) => (
                <Link
                  key={photo.id}
                  to="/dashboard/my-photos"
                  className="group rounded-xl overflow-hidden border border-beige-200 bg-ivory"
                >
                  <div className="aspect-[4/3] overflow-hidden bg-beige-100">
                    <img
                      src={photo.imageUrl}
                      alt={photo.altText || photo.title}
                      onError={(e) => {
                        e.currentTarget.src = STOCK_MEDIA.fallbackImage;
                      }}
                      className="w-full h-full object-cover group-hover:scale-105 transition duration-500"
                    />
                  </div>
                  <div className="p-3 bg-white">
                    <p className="text-sm font-medium text-charcoal-900 truncate">{photo.title}</p>
                    <p className="text-[11px] text-charcoal-700/70 mt-0.5">
                      {photo.categoryName} · {formatDate(photo.createdAt)}
                    </p>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>

        {/* Category Overview */}
        <div className="lg:col-span-4 bg-white rounded-2xl border border-beige-200 p-6 sm:p-7 shadow-card">
          <div className="flex items-center gap-2.5 mb-5">
            <FolderOpen className="w-5 h-5 text-beige-500" />
            <h2 className="font-serif text-2xl font-semibold text-charcoal-900">
              Category Overview
            </h2>
          </div>

          <div className="space-y-3">
            {(summary?.categoryOverview || []).map((cat) => (
              <div
                key={cat.categoryId}
                className="flex items-center justify-between py-2.5 px-3.5 rounded-xl bg-ivory border border-beige-100"
              >
                <span className="text-sm font-medium text-charcoal-800">{cat.categoryName}</span>
                <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-white border border-beige-200 text-charcoal-900">
                  {cat.count}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
