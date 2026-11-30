import { useCallback, useEffect, useState } from 'react';
import { Calendar, Eye, MapPin, Plus, X } from 'lucide-react';
import { bookingService } from '../services/bookingService';
import { serviceCatalogService } from '../services/platformService';
import { extractErrorMessage } from '../services/api';
import { useToast } from '../hooks/useAppContext';
import { formatDate } from '../utils/formatters';
import LoadingSpinner from '../components/LoadingSpinner';
import BookingModal from '../components/BookingModal';

const STATUS_BADGES = {
  PENDING: 'bg-amber-50 text-amber-800 border-amber-200',
  APPROVED: 'bg-emerald-50 text-emerald-800 border-emerald-200',
  REJECTED: 'bg-red-50 text-red-700 border-red-200',
  COMPLETED: 'bg-beige-100 text-charcoal-900 border-beige-300',
};

export default function MyBookingsPage() {
  const toast = useToast();
  const [bookings, setBookings] = useState([]);
  const [services, setServices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [detailBooking, setDetailBooking] = useState(null);

  const loadBookings = useCallback(async () => {
    setLoading(true);
    try {
      const [bRes, sRes] = await Promise.all([
        bookingService.getMyBookings(),
        serviceCatalogService.getServices(),
      ]);
      setBookings(bRes.data || []);
      setServices(sRes.data || []);
    } catch (err) {
      toast.error(extractErrorMessage(err));
    } finally {
      setLoading(false);
    }
  }, [toast]);

  useEffect(() => {
    loadBookings();
  }, [loadBookings]);

  const handleViewDetails = async (id) => {
    try {
      const res = await bookingService.getBookingById(id);
      setDetailBooking(res.data);
    } catch (err) {
      toast.error(extractErrorMessage(err));
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <p className="text-xs uppercase tracking-[0.2em] text-beige-500 font-medium">
            Session Reservations
          </p>
          <h1 className="font-serif text-3xl sm:text-4xl font-semibold text-charcoal-900 mt-1">
            My Bookings
          </h1>
        </div>

        <button
          type="button"
          onClick={() => setModalOpen(true)}
          className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-charcoal-900 text-white text-sm font-medium hover:bg-charcoal-800 transition shrink-0"
        >
          <Plus className="w-4 h-4" />
          <span>New Booking</span>
        </button>
      </div>

      {loading ? (
        <LoadingSpinner label="Loading Bookings..." />
      ) : bookings.length === 0 ? (
        <div className="bg-white rounded-2xl border border-dashed border-beige-300 py-20 px-6 text-center shadow-card">
          <Calendar className="w-10 h-10 text-beige-500 mx-auto mb-4" strokeWidth={1.5} />
          <h2 className="font-serif text-3xl font-semibold text-charcoal-900">
            No session bookings yet
          </h2>
          <p className="text-sm text-charcoal-700/80 mt-2 max-w-md mx-auto">
            Reserve a wedding, portrait, fashion, or travel photography session with LensCraft Studio.
          </p>
          <button
            type="button"
            onClick={() => setModalOpen(true)}
            className="inline-flex items-center gap-2 mt-6 px-6 py-3 rounded-xl bg-charcoal-900 text-white text-sm font-medium hover:bg-charcoal-800 transition"
          >
            <Plus className="w-4 h-4" />
            <span>Book a Photography Session</span>
          </button>
        </div>
      ) : (
        <div className="bg-white rounded-2xl border border-beige-200 overflow-hidden shadow-card">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-beige-200 bg-ivory text-[11px] uppercase tracking-wider text-charcoal-700/80">
                  <th className="py-3.5 px-5 font-semibold">Service</th>
                  <th className="py-3.5 px-5 font-semibold">Preferred Date</th>
                  <th className="py-3.5 px-5 font-semibold">Location</th>
                  <th className="py-3.5 px-5 font-semibold">Status</th>
                  <th className="py-3.5 px-5 font-semibold text-right">Details</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-beige-100 text-sm">
                {bookings.map((booking) => (
                  <tr key={booking.id} className="hover:bg-ivory/50 transition">
                    <td className="py-4 px-5 font-medium text-charcoal-900">
                      {booking.photographyService}
                    </td>
                    <td className="py-4 px-5 text-charcoal-700">{formatDate(booking.preferredDate)}</td>
                    <td className="py-4 px-5 text-charcoal-700">
                      <span className="inline-flex items-center gap-1.5">
                        <MapPin className="w-3.5 h-3.5 text-beige-500" />
                        <span>{booking.location}</span>
                      </span>
                    </td>
                    <td className="py-4 px-5">
                      <span
                        className={`inline-flex px-2.5 py-1 rounded-full text-[11px] font-semibold border ${
                          STATUS_BADGES[booking.status] || STATUS_BADGES.PENDING
                        }`}
                      >
                        {booking.status}
                      </span>
                    </td>
                    <td className="py-4 px-5 text-right">
                      <button
                        type="button"
                        onClick={() => handleViewDetails(booking.id)}
                        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-beige-200 text-xs font-medium text-charcoal-800 hover:bg-beige-50 transition"
                      >
                        <Eye className="w-3.5 h-3.5" />
                        <span>View</span>
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <BookingModal
        isOpen={modalOpen}
        onClose={() => setModalOpen(false)}
        services={services}
        onCreated={(created) => setBookings((prev) => [created, ...prev])}
      />

      {detailBooking && (
        <div className="fixed inset-0 z-50 bg-charcoal-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-lg w-full border border-beige-200 shadow-2xl overflow-hidden">
            <div className="px-6 py-4 border-b border-beige-100 flex items-center justify-between">
              <h3 className="font-serif text-2xl font-semibold text-charcoal-900">
                Booking Details #{detailBooking.id}
              </h3>
              <button
                type="button"
                onClick={() => setDetailBooking(null)}
                className="p-1.5 rounded-lg text-charcoal-700 hover:bg-beige-50"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="p-6 space-y-3 text-sm">
              <div className="flex justify-between py-2 border-b border-beige-100">
                <span className="text-charcoal-700/75">Service</span>
                <span className="font-medium text-charcoal-900">{detailBooking.photographyService}</span>
              </div>
              <div className="flex justify-between py-2 border-b border-beige-100">
                <span className="text-charcoal-700/75">Status</span>
                <span
                  className={`px-2.5 py-0.5 rounded-full text-xs font-semibold border ${
                    STATUS_BADGES[detailBooking.status]
                  }`}
                >
                  {detailBooking.status}
                </span>
              </div>
              <div className="flex justify-between py-2 border-b border-beige-100">
                <span className="text-charcoal-700/75">Preferred Date</span>
                <span className="font-medium text-charcoal-900">{formatDate(detailBooking.preferredDate)}</span>
              </div>
              <div className="flex justify-between py-2 border-b border-beige-100">
                <span className="text-charcoal-700/75">Location</span>
                <span className="font-medium text-charcoal-900">{detailBooking.location}</span>
              </div>
              <div className="flex justify-between py-2 border-b border-beige-100">
                <span className="text-charcoal-700/75">Contact</span>
                <span className="font-medium text-charcoal-900">
                  {detailBooking.email} · {detailBooking.phoneNumber}
                </span>
              </div>
              {detailBooking.additionalMessage && (
                <div className="pt-2">
                  <p className="text-xs uppercase tracking-wider text-charcoal-700/70 mb-1">
                    Additional Notes
                  </p>
                  <p className="p-3 rounded-xl bg-ivory border border-beige-100 text-charcoal-800">
                    {detailBooking.additionalMessage}
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
