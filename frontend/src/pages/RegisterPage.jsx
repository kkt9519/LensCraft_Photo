import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowLeft, Eye, EyeOff, Loader2, Lock, Mail, User } from 'lucide-react';
import Logo from '../components/Logo';
import { STOCK_MEDIA } from '../assets/stockMedia';
import { useAuth, useToast } from '../hooks/useAppContext';
import { extractErrorMessage } from '../services/api';
import { getPasswordStrength, validateEmail } from '../utils/formatters';

export default function RegisterPage() {
  const { register } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    fullName: '',
    email: '',
    password: '',
    confirmPassword: '',
  });
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const strength = getPasswordStrength(form.password);

  const validate = () => {
    const nextErrors = {};
    if (!form.fullName.trim() || form.fullName.trim().length < 2) {
      nextErrors.fullName = 'Please enter your full name (at least 2 characters).';
    }
    if (!form.email.trim()) {
      nextErrors.email = 'Email address is required.';
    } else if (!validateEmail(form.email)) {
      nextErrors.email = 'Please enter a valid email address.';
    }
    if (!form.password) {
      nextErrors.password = 'Password is required.';
    } else if (
      form.password.length < 8 ||
      !/[a-z]/.test(form.password) ||
      !/[A-Z]/.test(form.password) ||
      !/\d/.test(form.password)
    ) {
      nextErrors.password = 'Use 8+ characters with uppercase, lowercase, and at least one number.';
    }
    if (!form.confirmPassword) {
      nextErrors.confirmPassword = 'Please confirm your password.';
    } else if (form.password !== form.confirmPassword) {
      nextErrors.confirmPassword = 'Passwords do not match.';
    }
    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setServerError('');
    if (!validate()) return;

    setSubmitting(true);
    try {
      await register({
        fullName: form.fullName.trim(),
        email: form.email.trim(),
        password: form.password,
        confirmPassword: form.confirmPassword,
      });
      toast.success('Account created successfully! Please sign in.');
      navigate('/login', { replace: true });
    } catch (err) {
      const msg = extractErrorMessage(err, 'Could not complete registration.');
      setServerError(msg);
      toast.error(msg);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen grid grid-cols-1 lg:grid-cols-2 bg-white">
      {/* LEFT SECTION */}
      <div className="relative min-h-[300px] lg:min-h-screen flex flex-col justify-between p-8 sm:p-12 lg:p-16 overflow-hidden">
        <img
          src={STOCK_MEDIA.registerHero.url}
          alt={STOCK_MEDIA.registerHero.alt}
          className="absolute inset-0 w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-charcoal-900/90 via-charcoal-900/55 to-charcoal-900/45" />

        <div className="relative z-10">
          <Logo variant="light" size="lg" showTagline />
        </div>

        <div className="relative z-10 max-w-lg my-8 lg:my-0">
          <p className="text-xs uppercase tracking-[0.25em] text-beige-200 mb-4">
            Curate Your Visual Archive
          </p>
          <h1 className="font-serif text-4xl sm:text-5xl font-semibold text-white leading-[1.1]">
            Capture Life&apos;s Beautiful Moments.
          </h1>
          <p className="text-base text-white/85 mt-4 leading-relaxed font-light">
            Create your private LensCraft studio account to archive high-resolution photography and book creative sessions.
          </p>
        </div>

        <div className="relative z-10">
          <Link
            to="/portfolio"
            className="inline-flex items-center gap-2 text-sm text-white/90 hover:text-white transition"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Explore Public Portfolio</span>
          </Link>
        </div>
      </div>

      {/* RIGHT SECTION */}
      <div className="bg-white flex items-center justify-center p-6 sm:p-12 lg:p-16">
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45 }}
          className="w-full max-w-md"
        >
          <div className="flex justify-center mb-6">
            <Logo size="lg" />
          </div>

          <div className="text-center mb-7">
            <h2 className="font-serif text-4xl font-semibold text-charcoal-900">Create Account</h2>
            <p className="text-sm text-charcoal-700/80 mt-2">
              Begin archiving and curating your photography portfolio.
            </p>
          </div>

          {serverError && (
            <div className="mb-5 rounded-xl border border-red-200 bg-red-50/70 px-4 py-3 text-sm text-red-800">
              {serverError}
            </div>
          )}

          <form onSubmit={handleSubmit} noValidate className="space-y-4">
            <div>
              <label className="block text-xs font-medium uppercase tracking-[0.14em] text-charcoal-700 mb-1.5">
                Full Name
              </label>
              <div className="relative">
                <User className="w-4 h-4 text-charcoal-700/50 absolute left-4 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={form.fullName}
                  onChange={(e) => setForm({ ...form, fullName: e.target.value })}
                  placeholder="Elena Vance"
                  className={`w-full pl-11 pr-4 py-3 rounded-xl border text-sm focus:outline-none ${
                    errors.fullName ? 'border-red-400' : 'border-beige-200 focus:border-charcoal-900'
                  }`}
                />
              </div>
              {errors.fullName && <p className="mt-1 text-xs text-red-600">{errors.fullName}</p>}
            </div>

            <div>
              <label className="block text-xs font-medium uppercase tracking-[0.14em] text-charcoal-700 mb-1.5">
                Email Address
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-charcoal-700/50 absolute left-4 top-1/2 -translate-y-1/2" />
                <input
                  type="email"
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  placeholder="you@example.com"
                  className={`w-full pl-11 pr-4 py-3 rounded-xl border text-sm focus:outline-none ${
                    errors.email ? 'border-red-400' : 'border-beige-200 focus:border-charcoal-900'
                  }`}
                />
              </div>
              {errors.email && <p className="mt-1 text-xs text-red-600">{errors.email}</p>}
            </div>

            <div>
              <label className="block text-xs font-medium uppercase tracking-[0.14em] text-charcoal-700 mb-1.5">
                Password
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-charcoal-700/50 absolute left-4 top-1/2 -translate-y-1/2" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={form.password}
                  onChange={(e) => setForm({ ...form, password: e.target.value })}
                  placeholder="Minimum 8 characters"
                  className={`w-full pl-11 pr-11 py-3 rounded-xl border text-sm focus:outline-none ${
                    errors.password ? 'border-red-400' : 'border-beige-200 focus:border-charcoal-900'
                  }`}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-charcoal-700/60 hover:text-charcoal-900"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
              {form.password && (
                <div className="mt-2 flex items-center gap-2">
                  <div className="flex-1 h-1.5 rounded-full bg-beige-100 overflow-hidden flex gap-1">
                    {[1, 2, 3, 4].map((step) => (
                      <div
                        key={step}
                        className={`flex-1 rounded-full ${
                          strength.score >= step ? strength.color : 'bg-transparent'
                        }`}
                      />
                    ))}
                  </div>
                  <span className={`text-xs font-medium ${strength.textColor}`}>{strength.label}</span>
                </div>
              )}
              {errors.password && <p className="mt-1 text-xs text-red-600">{errors.password}</p>}
            </div>

            <div>
              <label className="block text-xs font-medium uppercase tracking-[0.14em] text-charcoal-700 mb-1.5">
                Confirm Password
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-charcoal-700/50 absolute left-4 top-1/2 -translate-y-1/2" />
                <input
                  type={showConfirm ? 'text' : 'password'}
                  value={form.confirmPassword}
                  onChange={(e) => setForm({ ...form, confirmPassword: e.target.value })}
                  placeholder="Re-enter your password"
                  className={`w-full pl-11 pr-11 py-3 rounded-xl border text-sm focus:outline-none ${
                    errors.confirmPassword ? 'border-red-400' : 'border-beige-200 focus:border-charcoal-900'
                  }`}
                />
                <button
                  type="button"
                  onClick={() => setShowConfirm(!showConfirm)}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-charcoal-700/60 hover:text-charcoal-900"
                >
                  {showConfirm ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
              {errors.confirmPassword && (
                <p className="mt-1 text-xs text-red-600">{errors.confirmPassword}</p>
              )}
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full py-3.5 mt-2 rounded-xl bg-charcoal-900 text-white text-sm font-medium hover:bg-charcoal-800 transition flex items-center justify-center gap-2 disabled:opacity-60"
            >
              {submitting && <Loader2 className="w-4 h-4 animate-spin" />}
              <span>{submitting ? 'Creating Account...' : 'Create Account'}</span>
            </button>
          </form>

          <div className="mt-7 pt-6 border-t border-beige-200/80 text-center">
            <p className="text-sm text-charcoal-700">
              Already have an account?{' '}
              <Link
                to="/login"
                className="font-semibold text-charcoal-900 underline underline-offset-4 decoration-beige-400 hover:decoration-charcoal-900"
              >
                Sign In
              </Link>
            </p>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
