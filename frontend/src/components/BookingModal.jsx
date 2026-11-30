import { useEffect, useState } from 'react';
import { Calendar, Loader2, MapPin, X } from 'lucide-react';
import { bookingService } from '../services/bookingService';
import { extractErrorMessage } from '../services/api';
import { useAuth, useToast } from '../hooks/useAppContext';
import { validateEmail } from '../utils/formatters';

const DEFAULT_SERVICES = [
  'Wedding Photography',
  'Pre-Wedding Photography',
  'Portrait Photography',
  'Fashion Photography',
  'Nature Photography',
  'Travel Photography',
  'Event Photography',
];

export default function BookingModal({ isOpen, onClose, initialService = '', services = [], onCreated }) {
  const { user } = useAuth();
  const toast = useToast();
  const today = new Date().toISOString().split('T')[0];

  const [form, setForm] = useState({
    customerName: '',
    email: '',
    phoneNumber: '',
    photographyService: initialService || DEFAULT_SERVICES[0],
    preferredDate: '',
    location: '',
    additionalMessage: '',
  });
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setForm((prev) => ({
        ...prev,
        customerName: prev.customerName || user?.fullName || '',
        email: prev.email || user?.email || '',
        phoneNumber: prev.phoneNumber || user?.phone || '',
        photographyService: initialService || prev.photographyService || DEFAULT_SERVICES[0],
      }));
    }
  }, [isOpen, initialService, user]);

  if (!isOpen) return null;

  const serviceOptions = services.length > 0 ? services.map((s) => s.title) : DEFAULT_SERVICES;

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.customerName.trim() || !form.phoneNumber.trim() || !form.preferredDate || !form.location.trim()) {
      toast.error('Please complete all required booking fields.');
      return;
    }
    if (!validateEmail(form.email)) {
      toast.error('Please enter a valid email address.');
      return;
    }
    if (form.preferredDate < today) {
      toast.error('Preferred date must be today or a future date.');
      return;
    }

    setSubmitting(true);
    try {
      const res = await bookingService.createBooking({
        ...form,
        customerName: form.customerName.trim(),
        email: form.email.trim(),
        phoneNumber: form.phoneNumber.trim(),
        location: form.location.trim(),
        additionalMessage: form.additionalMessage.trim(),
      });
      toast.success('Booking request submitted! Our studio team will review it shortly.');
      if (onCreated) onCreated(res.data);
      onClose();
    } catch (err) {
      toast.error(extractErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-charcoal-900/60 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl max-w-xl w-full border border-beige-200 shadow-2xl overflow-hidden max-h-[92vh] flex flex-col">
        <div className="px-6 py-4 border-b border-beige-100 flex items-center justify-between">
          <div>
            <h3 className="font-serif text-2xl font-semibold text-charcoal-900">Book a Photography Session</h3>
            <p className="text-xs text-charcoal-700/75 mt-0.5">Reserve your preferred date with LensCraft Studio.</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg text-charcoal-700 hover:bg-beige-50 transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4 overflow-y-auto">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium uppercase tracking-wider text-charcoal-700 mb-1.5">
                Customer Name *
              </label>
              <input
                type="text"
                value={form.customerName}
                onChange={(e) => setForm({ ...form, customerName: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-beige-200 focus:outline-none focus:border-charcoal-900 text-sm"
                required
              />
            </div>
            <div>
              <label className="block text-xs font-medium uppercase tracking-wider text-charcoal-700 mb-1.5">
                Email Address *
              </label>
              <input
                type="email"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-beige-200 focus:outline-none focus:border-charcoal-900 text-sm"
                required
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium uppercase tracking-wider text-charcoal-700 mb-1.5">
                Phone Number *
              </label>
              <input
                type="tel"
                value={form.phoneNumber}
                onChange={(e) => setForm({ ...form, phoneNumber: e.target.value })}
                placeholder="+1 (555) 234-5678"
                className="w-full px-3.5 py-2.5 rounded-xl border border-beige-200 focus:outline-none focus:border-charcoal-900 text-sm"
                required
              />
            </div>
            <div>
              <label className="block text-xs font-medium uppercase tracking-wider text-charcoal-700 mb-1.5">
                Photography Service *
              </label>
              <select
                value={form.photographyService}
                onChange={(e) => setForm({ ...form, photographyService: e.target.value })}
                className="w-full px-3.5 py-2.5 rounded-xl border border-beige-200 focus:outline-none focus:border-charcoal-900 text-sm bg-white"
                required
              >
                {serviceOptions.map((title) => (
                  <option key={title} value={title}>
                    {title}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium uppercase tracking-wider text-charcoal-700 mb-1.5">
                Preferred Date *
              </label>
              <div className="relative">
                <Calendar className="w-4 h-4 text-charcoal-700/60 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="date"
                  min={today}
                  value={form.preferredDate}
                  onChange={(e) => setForm({ ...form, preferredDate: e.target.value })}
                  className="w-full pl-10 pr-3.5 py-2.5 rounded-xl border border-beige-200 focus:outline-none focus:border-charcoal-900 text-sm"
                  required
                />
              </div>
            </div>
            <div>
              <label className="block text-xs font-medium uppercase tracking-wider text-charcoal-700 mb-1.5">
                Location *
              </label>
              <div className="relative">
                <MapPin className="w-4 h-4 text-charcoal-700/60 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="text"
                  value={form.location}
                  onChange={(e) => setForm({ ...form, location: e.target.value })}
                  placeholder="City or Venue"
                  className="w-full pl-10 pr-3.5 py-2.5 rounded-xl border border-beige-200 focus:outline-none focus:border-charcoal-900 text-sm"
                  required
                />
              </div>
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium uppercase tracking-wider text-charcoal-700 mb-1.5">
              Additional Message
            </label>
            <textarea
              rows={3}
              value={form.additionalMessage}
              onChange={(e) => setForm({ ...form, additionalMessage: e.target.value })}
              placeholder="Share details about your creative vision, schedule, or venue..."
              className="w-full px-3.5 py-2.5 rounded-xl border border-beige-200 focus:outline-none focus:border-charcoal-900 text-sm resize-none"
            />
          </div>

          <div className="pt-2 flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 rounded-xl border border-beige-200 text-sm font-medium text-charcoal-700 hover:bg-beige-50 transition"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="px-5 py-2.5 rounded-xl bg-charcoal-900 text-white text-sm font-medium hover:bg-charcoal-800 transition inline-flex items-center gap-2 disabled:opacity-60"
            >
              {submitting && <Loader2 className="w-4 h-4 animate-spin" />}
              Submit Booking Request
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
