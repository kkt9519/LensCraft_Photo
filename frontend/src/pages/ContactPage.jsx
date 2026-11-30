import { useState } from 'react';
import { Clock, Loader2, Mail, MapPin, Send } from 'lucide-react';
import { contactService } from '../services/platformService';
import { extractErrorMessage } from '../services/api';
import { useToast } from '../hooks/useAppContext';
import { validateEmail } from '../utils/formatters';

export default function ContactPage() {
  const toast = useToast();
  const [form, setForm] = useState({
    name: '',
    email: '',
    subject: '',
    message: '',
  });
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.name.trim() || !form.subject.trim() || form.message.trim().length < 10) {
      toast.error('Please fill in all fields (message must be at least 10 characters).');
      return;
    }
    if (!validateEmail(form.email)) {
      toast.error('Please enter a valid email address.');
      return;
    }

    setSubmitting(true);
    try {
      await contactService.submitMessage({
        name: form.name.trim(),
        email: form.email.trim(),
        subject: form.subject.trim(),
        message: form.message.trim(),
      });
      toast.success('Your message has been sent to LensCraft Studio.');
      setSubmitted(true);
      setForm({ name: '', email: '', subject: '', message: '' });
    } catch (err) {
      toast.error(extractErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="bg-white">
      <section className="bg-ivory border-b border-beige-200/80 py-16 sm:py-20">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 text-center max-w-2xl">
          <p className="text-xs uppercase tracking-[0.25em] text-beige-500 font-medium mb-3">
            Inquiries
          </p>
          <h1 className="font-serif text-4xl sm:text-6xl font-semibold text-charcoal-900">
            Get in Touch
          </h1>
          <p className="text-base text-charcoal-700/85 mt-4 leading-relaxed">
            Have a question about availability, custom editorial commissions, or prints? Send a note and our team will respond promptly.
          </p>
        </div>
      </section>

      <section className="max-w-6xl mx-auto px-5 sm:px-8 py-14 sm:py-20 grid grid-cols-1 lg:grid-cols-12 gap-12">
        <div className="lg:col-span-5 space-y-6">
          <h2 className="font-serif text-3xl font-semibold text-charcoal-900">Studio Details</h2>
          <p className="text-sm text-charcoal-700 leading-relaxed">
            Every inquiry is stored directly in our studio desk so administrators can track and follow up with care.
          </p>

          <div className="space-y-4 pt-2">
            <div className="flex items-start gap-3.5 p-4 rounded-xl bg-ivory border border-beige-200">
              <Mail className="w-5 h-5 text-beige-500 mt-0.5" />
              <div>
                <p className="text-xs uppercase tracking-wider text-charcoal-700/70">Email</p>
                <p className="text-sm font-medium text-charcoal-900 mt-0.5">studio@lenscraft.studio</p>
              </div>
            </div>
            <div className="flex items-start gap-3.5 p-4 rounded-xl bg-ivory border border-beige-200">
              <MapPin className="w-5 h-5 text-beige-500 mt-0.5" />
              <div>
                <p className="text-xs uppercase tracking-wider text-charcoal-700/70">Studio Location</p>
                <p className="text-sm font-medium text-charcoal-900 mt-0.5">SoHo Creative Loft, New York</p>
              </div>
            </div>
            <div className="flex items-start gap-3.5 p-4 rounded-xl bg-ivory border border-beige-200">
              <Clock className="w-5 h-5 text-beige-500 mt-0.5" />
              <div>
                <p className="text-xs uppercase tracking-wider text-charcoal-700/70">Response Hours</p>
                <p className="text-sm font-medium text-charcoal-900 mt-0.5">Mon – Sat, 9:00 AM – 6:00 PM</p>
              </div>
            </div>
          </div>
        </div>

        <div className="lg:col-span-7 bg-white rounded-2xl border border-beige-200 p-7 sm:p-10 shadow-card">
          {submitted && (
            <div className="mb-6 rounded-xl bg-emerald-50 border border-emerald-200 px-4 py-3 text-sm text-emerald-900">
              Thank you for reaching out. Your inquiry has been recorded in our studio inbox.
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium uppercase tracking-wider text-charcoal-700 mb-1.5">
                  Name *
                </label>
                <input
                  type="text"
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  placeholder="Your name"
                  className="w-full px-4 py-3 rounded-xl border border-beige-200 focus:outline-none focus:border-charcoal-900 text-sm"
                  required
                />
              </div>
              <div>
                <label className="block text-xs font-medium uppercase tracking-wider text-charcoal-700 mb-1.5">
                  Email *
                </label>
                <input
                  type="email"
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  placeholder="you@example.com"
                  className="w-full px-4 py-3 rounded-xl border border-beige-200 focus:outline-none focus:border-charcoal-900 text-sm"
                  required
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium uppercase tracking-wider text-charcoal-700 mb-1.5">
                Subject *
              </label>
              <input
                type="text"
                value={form.subject}
                onChange={(e) => setForm({ ...form, subject: e.target.value })}
                placeholder="Wedding coverage, editorial inquiry..."
                className="w-full px-4 py-3 rounded-xl border border-beige-200 focus:outline-none focus:border-charcoal-900 text-sm"
                required
              />
            </div>

            <div>
              <label className="block text-xs font-medium uppercase tracking-wider text-charcoal-700 mb-1.5">
                Message *
              </label>
              <textarea
                rows={5}
                value={form.message}
                onChange={(e) => setForm({ ...form, message: e.target.value })}
                placeholder="Tell us about your project, dates, or questions..."
                className="w-full px-4 py-3 rounded-xl border border-beige-200 focus:outline-none focus:border-charcoal-900 text-sm resize-none"
                required
              />
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="px-6 py-3.5 rounded-xl bg-charcoal-900 text-white text-sm font-medium hover:bg-charcoal-800 transition inline-flex items-center gap-2 disabled:opacity-60"
            >
              {submitting ? <Loader2 className="w-4 h-4 animate-spin" /> : <Send className="w-4 h-4" />}
              <span>{submitting ? 'Sending...' : 'Send Message'}</span>
            </button>
          </form>
        </div>
      </section>
    </div>
  );
}
