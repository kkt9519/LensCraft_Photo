import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Calendar, Check, Clock } from 'lucide-react';
import { serviceCatalogService } from '../services/platformService';
import { STOCK_MEDIA } from '../assets/stockMedia';
import { formatCurrency } from '../utils/formatters';
import { useAuth, useToast } from '../hooks/useAppContext';
import LoadingSpinner from '../components/LoadingSpinner';
import BookingModal from '../components/BookingModal';

export default function ServicesPage() {
  const { isAuthenticated } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();

  const [services, setServices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [bookingOpen, setBookingOpen] = useState(false);
  const [selectedService, setSelectedService] = useState('');

  useEffect(() => {
    let active = true;
    const loadServices = async () => {
      try {
        const res = await serviceCatalogService.getServices();
        if (active) setServices(res.data || []);
      } finally {
        if (active) setLoading(false);
      }
    };
    loadServices();
    return () => {
      active = false;
    };
  }, []);

  const handleBookNow = (serviceTitle) => {
    if (!isAuthenticated) {
      toast.info('Please sign in to submit a session booking request.');
      navigate('/login');
      return;
    }
    setSelectedService(serviceTitle);
    setBookingOpen(true);
  };

  return (
    <div className="bg-white">
      <section className="bg-ivory border-b border-beige-200/80 py-16 sm:py-20">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 text-center max-w-3xl">
          <p className="text-xs uppercase tracking-[0.25em] text-beige-500 font-medium mb-3">
            Bespoke Commissions
          </p>
          <h1 className="font-serif text-4xl sm:text-6xl font-semibold text-charcoal-900">
            Photography Services
          </h1>
          <p className="text-base text-charcoal-700/85 mt-4 leading-relaxed">
            Tailored visual coverage across weddings, portraits, fashion, nature, travel, and private events. Starting rates are managed directly by studio administrators.
          </p>
        </div>
      </section>

      <section className="max-w-7xl mx-auto px-5 sm:px-8 py-14 sm:py-16">
        {loading ? (
          <LoadingSpinner label="Loading Services..." />
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {services.map((service) => (
              <div
                key={service.id}
                className="rounded-2xl border border-beige-200 bg-white overflow-hidden shadow-card hover:shadow-soft transition flex flex-col"
              >
                <div className="h-60 overflow-hidden bg-beige-50">
                  <img
                    src={service.imageUrl}
                    alt={service.title}
                    loading="lazy"
                    onError={(e) => {
                      e.currentTarget.src = STOCK_MEDIA.fallbackImage;
                    }}
                    className="w-full h-full object-cover hover:scale-105 transition duration-500"
                  />
                </div>
                <div className="p-6 flex-1 flex flex-col justify-between">
                  <div>
                    <div className="flex items-baseline justify-between gap-2 mb-2">
                      <h2 className="font-serif text-2xl font-semibold text-charcoal-900">
                        {service.title}
                      </h2>
                    </div>
                    <p className="text-sm text-charcoal-700 leading-relaxed mb-4">
                      {service.description}
                    </p>
                    <div className="space-y-2 text-xs text-charcoal-700/85 border-t border-beige-100 pt-4">
                      {service.durationLabel && (
                        <div className="flex items-center gap-2">
                          <Clock className="w-3.5 h-3.5 text-beige-500 shrink-0" />
                          <span>{service.durationLabel}</span>
                        </div>
                      )}
                      {service.deliverables && (
                        <div className="flex items-start gap-2">
                          <Check className="w-3.5 h-3.5 text-beige-500 shrink-0 mt-0.5" />
                          <span>{service.deliverables}</span>
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="mt-6 pt-5 border-t border-beige-100 flex items-center justify-between">
                    <div>
                      <p className="text-[11px] uppercase tracking-wider text-charcoal-700/70">
                        Starting from
                      </p>
                      <p className="font-serif text-2xl font-semibold text-charcoal-900">
                        {formatCurrency(service.startingPrice)}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => handleBookNow(service.title)}
                      className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-charcoal-900 text-white text-sm font-medium hover:bg-charcoal-800 transition"
                    >
                      <Calendar className="w-4 h-4" />
                      <span>Book Now</span>
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      <BookingModal
        isOpen={bookingOpen}
        onClose={() => setBookingOpen(false)}
        initialService={selectedService}
        services={services}
        onCreated={() => navigate('/dashboard/bookings')}
      />
    </div>
  );
}
