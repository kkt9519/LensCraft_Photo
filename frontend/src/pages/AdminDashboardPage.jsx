import { useCallback, useEffect, useState } from 'react';
import {
  Briefcase,
  CalendarCheck,
  Clock,
  FolderKanban,
  Images,
  Mail,
  Plus,
  Trash2,
  Users,
} from 'lucide-react';
import { adminService, categoryService } from '../services/platformService';
import { bookingService } from '../services/bookingService';
import { extractErrorMessage } from '../services/api';
import { useAuth, useToast } from '../hooks/useAppContext';
import { formatCurrency, formatDate } from '../utils/formatters';
import { STOCK_MEDIA } from '../assets/stockMedia';
import LoadingSpinner from '../components/LoadingSpinner';

const TABS = [
  { id: 'overview', label: 'Overview' },
  { id: 'bookings', label: 'Bookings' },
  { id: 'users', label: 'Users' },
  { id: 'photos', label: 'Photos' },
  { id: 'categories', label: 'Categories' },
  { id: 'services', label: 'Services & Pricing' },
  { id: 'messages', label: 'Messages' },
];

export default function AdminDashboardPage() {
  const { user: currentAdmin } = useAuth();
  const toast = useToast();
  const [activeTab, setActiveTab] = useState('overview');
  const [loading, setLoading] = useState(true);

  const [stats, setStats] = useState(null);
  const [users, setUsers] = useState([]);
  const [photos, setPhotos] = useState([]);
  const [categories, setCategories] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [messages, setMessages] = useState([]);
  const [services, setServices] = useState([]);

  const [newCategory, setNewCategory] = useState({ name: '', description: '' });
  const [editingPrices, setEditingPrices] = useState({});

  const loadAll = useCallback(async () => {
    setLoading(true);
    try {
      const [st, us, ph, cat, bk, msg, sv] = await Promise.all([
        adminService.getStats(),
        adminService.getUsers(),
        adminService.getPhotos(),
        categoryService.getCategories(),
        adminService.getBookings(),
        adminService.getMessages(),
        adminService.getServices(),
      ]);
      setStats(st.data);
      setUsers(us.data || []);
      setPhotos(ph.data || []);
      setCategories(cat.data || []);
      setBookings(bk.data || []);
      setMessages(msg.data || []);
      setServices(sv.data || []);
      const priceMap = {};
      (sv.data || []).forEach((s) => {
        priceMap[s.id] = s.startingPrice;
      });
      setEditingPrices(priceMap);
    } catch (err) {
      toast.error(extractErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, [toast]);

  useEffect(() => {
    loadAll();
  }, [loadAll]);

  const handleToggleUserActive = async (targetUser) => {
    try {
      const res = await adminService.updateUser(targetUser.id, {
        role: targetUser.role,
        active: !targetUser.active,
      });
      setUsers((prev) => prev.map((u) => (u.id === targetUser.id ? res.data : u)));
      toast.success(`Updated ${targetUser.fullName}'s account status.`);
    } catch (err) {
      toast.error(extractErrorMessage(err));
    }
  };

  const handleChangeUserRole = async (targetUser, role) => {
    try {
      const res = await adminService.updateUser(targetUser.id, {
        role,
        active: targetUser.active,
      });
      setUsers((prev) => prev.map((u) => (u.id === targetUser.id ? res.data : u)));
      toast.success(`Role updated for ${targetUser.fullName}.`);
    } catch (err) {
      toast.error(extractErrorMessage(err));
    }
  };

  const handleBookingStatus = async (bookingId, status) => {
    try {
      const res = await bookingService.updateBookingStatus(bookingId, status);
      setBookings((prev) => prev.map((b) => (b.id === bookingId ? res.data : b)));
      const st = await adminService.getStats();
      setStats(st.data);
      toast.success(`Booking #${bookingId} marked as ${status}.`);
    } catch (err) {
      toast.error(extractErrorMessage(err));
    }
  };

  const handleDeletePhoto = async (photoId) => {
    if (!window.confirm('Remove this photograph permanently?')) return;
    try {
      await adminService.deletePhoto(photoId);
      setPhotos((prev) => prev.filter((p) => p.id !== photoId));
      toast.success('Photograph removed.');
    } catch (err) {
      toast.error(extractErrorMessage(err));
    }
  };

  const handleCreateCategory = async (e) => {
    e.preventDefault();
    if (!newCategory.name.trim()) return;
    try {
      const res = await adminService.createCategory(newCategory);
      setCategories((prev) => [...prev, res.data]);
      setNewCategory({ name: '', description: '' });
      toast.success('Category created.');
    } catch (err) {
      toast.error(extractErrorMessage(err));
    }
  };

  const handleDeleteCategory = async (id) => {
    try {
      await adminService.deleteCategory(id);
      setCategories((prev) => prev.filter((c) => c.id !== id));
      toast.success('Category deleted.');
    } catch (err) {
      toast.error(extractErrorMessage(err));
    }
  };

  const handleMessageStatus = async (id, status) => {
    try {
      const res = await adminService.updateMessageStatus(id, status);
      setMessages((prev) => prev.map((m) => (m.id === id ? res.data : m)));
      toast.success('Message status updated.');
    } catch (err) {
      toast.error(extractErrorMessage(err));
    }
  };

  const handleDeleteMessage = async (id) => {
    try {
      await adminService.deleteMessage(id);
      setMessages((prev) => prev.filter((m) => m.id !== id));
      toast.success('Message deleted.');
    } catch (err) {
      toast.error(extractErrorMessage(err));
    }
  };

  const handleSaveServicePrice = async (service) => {
    try {
      const res = await adminService.updateService(service.id, {
        title: service.title,
        description: service.description,
        startingPrice: Number(editingPrices[service.id]),
        durationLabel: service.durationLabel,
        deliverables: service.deliverables,
        active: service.active,
      });
      setServices((prev) => prev.map((s) => (s.id === service.id ? res.data : s)));
      toast.success(`Updated starting price for ${service.title}.`);
    } catch (err) {
      toast.error(extractErrorMessage(err));
    }
  };

  if (loading) {
    return <LoadingSpinner label="Loading Admin Console..." />;
  }

  const statCards = [
    { label: 'Total Users', value: stats?.totalUsers ?? 0, icon: Users },
    { label: 'Total Photos', value: stats?.totalPhotos ?? 0, icon: Images },
    { label: 'Total Bookings', value: stats?.totalBookings ?? 0, icon: CalendarCheck },
    { label: 'Pending Bookings', value: stats?.pendingBookings ?? 0, icon: Clock },
    { label: 'Total Messages', value: stats?.totalMessages ?? 0, icon: Mail },
  ];

  return (
    <div className="space-y-7">
      <div>
        <p className="text-xs uppercase tracking-[0.2em] text-beige-500 font-medium">
          Administration
        </p>
        <h1 className="font-serif text-3xl sm:text-4xl font-semibold text-charcoal-900 mt-1">
          LensCraft Admin Dashboard
        </h1>
      </div>

      {/* Stat Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
        {statCards.map((card) => {
          const Icon = card.icon;
          return (
            <div
              key={card.label}
              className="bg-white rounded-2xl border border-beige-200 p-5 shadow-card"
            >
              <Icon className="w-5 h-5 text-beige-500 mb-3" />
              <p className="font-serif text-3xl font-semibold text-charcoal-900">{card.value}</p>
              <p className="text-[11px] uppercase tracking-wider text-charcoal-700/75 mt-1">
                {card.label}
              </p>
            </div>
          );
        })}
      </div>

      {/* Management Tabs */}
      <div className="flex flex-wrap gap-2 border-b border-beige-200 pb-3">
        {TABS.map((t) => (
          <button
            key={t.id}
            type="button"
            onClick={() => setActiveTab(t.id)}
            className={`px-4 py-2 rounded-xl text-xs font-medium uppercase tracking-wider transition ${
              activeTab === t.id
                ? 'bg-charcoal-900 text-white'
                : 'bg-white text-charcoal-700 border border-beige-200 hover:bg-beige-50'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* OVERVIEW */}
      {activeTab === 'overview' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="bg-white rounded-2xl border border-beige-200 p-6 shadow-card">
            <h2 className="font-serif text-2xl font-semibold text-charcoal-900 mb-4">
              Recent Bookings
            </h2>
            <div className="space-y-3">
              {bookings.slice(0, 5).map((b) => (
                <div
                  key={b.id}
                  className="flex items-center justify-between p-3.5 rounded-xl bg-ivory border border-beige-100"
                >
                  <div>
                    <p className="text-sm font-medium text-charcoal-900">
                      {b.customerName} — {b.photographyService}
                    </p>
                    <p className="text-xs text-charcoal-700/75">
                      {formatDate(b.preferredDate)} · {b.location}
                    </p>
                  </div>
                  <span className="text-xs font-semibold px-2.5 py-1 rounded-full bg-white border border-beige-200">
                    {b.status}
                  </span>
                </div>
              ))}
              {bookings.length === 0 && (
                <p className="text-sm text-charcoal-700/75">No bookings yet.</p>
              )}
            </div>
          </div>

          <div className="bg-white rounded-2xl border border-beige-200 p-6 shadow-card">
            <h2 className="font-serif text-2xl font-semibold text-charcoal-900 mb-4">
              Recent Contact Inquiries
            </h2>
            <div className="space-y-3">
              {messages.slice(0, 5).map((m) => (
                <div
                  key={m.id}
                  className="p-3.5 rounded-xl bg-ivory border border-beige-100 flex items-start justify-between gap-3"
                >
                  <div className="min-w-0">
                    <p className="text-sm font-medium text-charcoal-900 truncate">{m.subject}</p>
                    <p className="text-xs text-charcoal-700/75">
                      From {m.name} ({m.email})
                    </p>
                  </div>
                  <span className="text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-white border border-beige-200 shrink-0">
                    {m.status}
                  </span>
                </div>
              ))}
              {messages.length === 0 && (
                <p className="text-sm text-charcoal-700/75">No contact messages yet.</p>
              )}
            </div>
          </div>
        </div>
      )}

      {/* BOOKINGS */}
      {activeTab === 'bookings' && (
        <div className="bg-white rounded-2xl border border-beige-200 overflow-hidden shadow-card">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="bg-ivory border-b border-beige-200 text-[11px] uppercase tracking-wider text-charcoal-700/80">
                  <th className="py-3.5 px-4">Client</th>
                  <th className="py-3.5 px-4">Service</th>
                  <th className="py-3.5 px-4">Date &amp; Location</th>
                  <th className="py-3.5 px-4">Status</th>
                  <th className="py-3.5 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-beige-100">
                {bookings.map((b) => (
                  <tr key={b.id}>
                    <td className="py-3.5 px-4">
                      <p className="font-medium text-charcoal-900">{b.customerName}</p>
                      <p className="text-xs text-charcoal-700/75">
                        {b.email} · {b.phoneNumber}
                      </p>
                    </td>
                    <td className="py-3.5 px-4">{b.photographyService}</td>
                    <td className="py-3.5 px-4">
                      <p>{formatDate(b.preferredDate)}</p>
                      <p className="text-xs text-charcoal-700/75">{b.location}</p>
                    </td>
                    <td className="py-3.5 px-4 font-medium">{b.status}</td>
                    <td className="py-3.5 px-4 text-right space-x-1.5 whitespace-nowrap">
                      {['APPROVED', 'REJECTED', 'COMPLETED'].map((st) => (
                        <button
                          key={st}
                          type="button"
                          onClick={() => handleBookingStatus(b.id, st)}
                          disabled={b.status === st}
                          className="px-2.5 py-1 rounded-lg border border-beige-200 text-xs font-medium hover:bg-charcoal-900 hover:text-white transition disabled:opacity-40"
                        >
                          {st}
                        </button>
                      ))}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* USERS */}
      {activeTab === 'users' && (
        <div className="bg-white rounded-2xl border border-beige-200 overflow-hidden shadow-card">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="bg-ivory border-b border-beige-200 text-[11px] uppercase tracking-wider text-charcoal-700/80">
                  <th className="py-3.5 px-4">Name</th>
                  <th className="py-3.5 px-4">Email</th>
                  <th className="py-3.5 px-4">Role</th>
                  <th className="py-3.5 px-4">Status</th>
                  <th className="py-3.5 px-4 text-right">Manage</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-beige-100">
                {users.map((u) => (
                  <tr key={u.id}>
                    <td className="py-3.5 px-4 font-medium text-charcoal-900">{u.fullName}</td>
                    <td className="py-3.5 px-4 text-charcoal-700">{u.email}</td>
                    <td className="py-3.5 px-4">
                      <select
                        value={u.role}
                        disabled={u.id === currentAdmin?.id}
                        onChange={(e) => handleChangeUserRole(u, e.target.value)}
                        className="px-2.5 py-1 rounded-lg border border-beige-200 text-xs bg-white disabled:opacity-50"
                      >
                        <option value="USER">USER</option>
                        <option value="ADMIN">ADMIN</option>
                      </select>
                    </td>
                    <td className="py-3.5 px-4">
                      <span
                        className={`px-2.5 py-0.5 rounded-full text-xs font-medium ${
                          u.active ? 'bg-emerald-50 text-emerald-700' : 'bg-red-50 text-red-700'
                        }`}
                      >
                        {u.active ? 'Active' : 'Disabled'}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 text-right">
                      <button
                        type="button"
                        disabled={u.id === currentAdmin?.id}
                        onClick={() => handleToggleUserActive(u)}
                        className="px-3 py-1.5 rounded-lg border border-beige-200 text-xs font-medium hover:bg-beige-50 disabled:opacity-40"
                      >
                        {u.active ? 'Disable' : 'Activate'}
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* PHOTOS */}
      {activeTab === 'photos' && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {photos.map((photo) => (
            <div
              key={photo.id}
              className="bg-white rounded-2xl border border-beige-200 overflow-hidden shadow-card flex flex-col"
            >
              <img
                src={photo.imageUrl}
                alt={photo.altText || photo.title}
                loading="lazy"
                onError={(e) => {
                  e.currentTarget.src = STOCK_MEDIA.fallbackImage;
                }}
                className="w-full h-48 object-cover bg-ivory"
              />
              <div className="p-4 flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <p className="font-serif text-xl font-semibold text-charcoal-900 truncate">
                    {photo.title}
                  </p>
                  <p className="text-xs text-charcoal-700/75 mt-0.5">
                    {photo.categoryName} · {photo.ownerName} ·{' '}
                    {photo.isPublic ? 'Public' : 'Private'}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => handleDeletePhoto(photo.id)}
                  className="p-2 rounded-lg text-red-600 hover:bg-red-50 transition shrink-0"
                  title="Remove photograph"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* CATEGORIES */}
      {activeTab === 'categories' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <form
            onSubmit={handleCreateCategory}
            className="lg:col-span-4 bg-white rounded-2xl border border-beige-200 p-6 shadow-card space-y-4 h-fit"
          >
            <h2 className="font-serif text-2xl font-semibold text-charcoal-900 flex items-center gap-2">
              <FolderKanban className="w-5 h-5 text-beige-500" />
              <span>Add Category</span>
            </h2>
            <input
              type="text"
              value={newCategory.name}
              onChange={(e) => setNewCategory({ ...newCategory, name: e.target.value })}
              placeholder="Category name"
              className="w-full px-3.5 py-2.5 rounded-xl border border-beige-200 text-sm"
              required
            />
            <textarea
              rows={3}
              value={newCategory.description}
              onChange={(e) => setNewCategory({ ...newCategory, description: e.target.value })}
              placeholder="Short description"
              className="w-full px-3.5 py-2.5 rounded-xl border border-beige-200 text-sm resize-none"
            />
            <button
              type="submit"
              className="w-full py-2.5 rounded-xl bg-charcoal-900 text-white text-sm font-medium inline-flex items-center justify-center gap-2"
            >
              <Plus className="w-4 h-4" />
              <span>Create Category</span>
            </button>
          </form>

          <div className="lg:col-span-8 bg-white rounded-2xl border border-beige-200 p-6 shadow-card space-y-3">
            {categories.map((cat) => (
              <div
                key={cat.id}
                className="flex items-center justify-between p-4 rounded-xl bg-ivory border border-beige-100"
              >
                <div>
                  <p className="font-medium text-charcoal-900">
                    {cat.name}{' '}
                    <span className="text-xs text-charcoal-700/70">({cat.photoCount} photos)</span>
                  </p>
                  {cat.description && (
                    <p className="text-xs text-charcoal-700/80 mt-0.5">{cat.description}</p>
                  )}
                </div>
                <button
                  type="button"
                  onClick={() => handleDeleteCategory(cat.id)}
                  className="p-2 rounded-lg text-charcoal-700 hover:bg-red-50 hover:text-red-600 transition"
                  title="Delete category"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* SERVICES & PRICING */}
      {activeTab === 'services' && (
        <div className="bg-white rounded-2xl border border-beige-200 p-6 shadow-card space-y-4">
          <div className="flex items-center gap-2 mb-2">
            <Briefcase className="w-5 h-5 text-beige-500" />
            <h2 className="font-serif text-2xl font-semibold text-charcoal-900">
              Manage Photography Services &amp; Starting Prices
            </h2>
          </div>
          <div className="space-y-3">
            {services.map((svc) => (
              <div
                key={svc.id}
                className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-4 rounded-xl bg-ivory border border-beige-100"
              >
                <div>
                  <p className="font-medium text-charcoal-900">{svc.title}</p>
                  <p className="text-xs text-charcoal-700/80">
                    Current: {formatCurrency(svc.startingPrice)} · {svc.durationLabel}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <input
                    type="number"
                    min="0"
                    step="10"
                    value={editingPrices[svc.id] ?? svc.startingPrice}
                    onChange={(e) =>
                      setEditingPrices({ ...editingPrices, [svc.id]: e.target.value })
                    }
                    className="w-32 px-3 py-2 rounded-xl border border-beige-200 bg-white text-sm"
                  />
                  <button
                    type="button"
                    onClick={() => handleSaveServicePrice(svc)}
                    className="px-4 py-2 rounded-xl bg-charcoal-900 text-white text-xs font-medium hover:bg-charcoal-800 transition"
                  >
                    Update Price
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* MESSAGES */}
      {activeTab === 'messages' && (
        <div className="space-y-4">
          {messages.length === 0 ? (
            <div className="bg-white rounded-2xl border border-beige-200 p-10 text-center text-sm text-charcoal-700">
              No contact messages have been received yet.
            </div>
          ) : (
            messages.map((msg) => (
              <div
                key={msg.id}
                className="bg-white rounded-2xl border border-beige-200 p-6 shadow-card space-y-3"
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div>
                    <h3 className="font-serif text-xl font-semibold text-charcoal-900">
                      {msg.subject}
                    </h3>
                    <p className="text-xs text-charcoal-700/75">
                      {msg.name} ({msg.email}) · {formatDate(msg.createdAt)}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <select
                      value={msg.status}
                      onChange={(e) => handleMessageStatus(msg.id, e.target.value)}
                      className="px-3 py-1.5 rounded-lg border border-beige-200 text-xs bg-white"
                    >
                      <option value="NEW">NEW</option>
                      <option value="READ">READ</option>
                      <option value="REPLIED">REPLIED</option>
                    </select>
                    <button
                      type="button"
                      onClick={() => handleDeleteMessage(msg.id)}
                      className="p-2 rounded-lg text-charcoal-700 hover:bg-red-50 hover:text-red-600 transition"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                </div>
                <p className="text-sm text-charcoal-800 leading-relaxed bg-ivory p-4 rounded-xl border border-beige-100">
                  {msg.message}
                </p>
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
}
