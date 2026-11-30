import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ArrowRight,
  Camera,
  Eye,
  EyeOff,
  Globe,
  Instagram,
  Loader2,
  Lock,
  Mail,
} from 'lucide-react';
import Logo from '../components/Logo';
import { STOCK_MEDIA } from '../assets/stockMedia';
import { useAuth, useToast } from '../hooks/useAppContext';
import { extractErrorMessage } from '../services/api';
import { validateEmail } from '../utils/formatters';

export default function LoginPage() {
  const { login } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    email: '',
    password: '',
    rememberMe: false,
  });
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState({});
  const [serverError, setServerError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const validate = () => {
    const nextErrors = {};
    if (!form.email.trim()) {
      nextErrors.email = 'Email address is required.';
    } else if (!validateEmail(form.email)) {
      nextErrors.email = 'Please enter a valid email address.';
    }
    if (!form.password) {
      nextErrors.password = 'Password is required.';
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
      await login({
        email: form.email.trim(),
        password: form.password,
        rememberMe: form.rememberMe,
      });
      toast.success('Welcome back to LensCraft.');
      navigate('/dashboard', { replace: true });
    } catch (err) {
      const msg = extractErrorMessage(err, 'Invalid email or password.');
      setServerError(msg);
      toast.error(msg);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen grid grid-cols-1 lg:grid-cols-2 bg-white">
      {/* LEFT SECTION (50%) */}
      <div className="relative min-h-[380px] lg:min-h-screen flex flex-col justify-between p-8 sm:p-12 lg:p-16 overflow-hidden">
        <img
          src={STOCK_MEDIA.loginHero.url}
          alt={STOCK_MEDIA.loginHero.alt}
          className="absolute inset-0 w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-charcoal-900/90 via-charcoal-900/55 to-charcoal-900/50" />

        <div className="relative z-10 flex items-center justify-between">
          <Logo variant="light" size="lg" showTagline />
          <Link
            to="/portfolio"
            className="text-xs uppercase tracking-[0.2em] text-white/85 hover:text-white transition hidden sm:inline-block"
          >
            Portfolio
          </Link>
        </div>

        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="relative z-10 max-w-lg my-10 lg:my-0"
        >
          <p className="text-xs uppercase tracking-[0.25em] text-beige-200 mb-4">
            Editorial Photography Studio
          </p>
          <h1 className="font-serif text-4xl sm:text-5xl lg:text-[3.4rem] font-semibold text-white leading-[1.08] tracking-tight">
            Capture Life&apos;s Beautiful Moments.
          </h1>
          <p className="text-base sm:text-lg text-white/85 mt-5 leading-relaxed font-light">
            Turn your memories into timeless art.
          </p>

          <div className="mt-8 flex flex-wrap items-center gap-4">
            <Link
              to="/portfolio"
              className="inline-flex items-center gap-2.5 px-6 py-3.5 rounded-xl bg-white text-charcoal-900 text-sm font-medium hover:bg-beige-100 transition shadow-soft"
            >
              <span>Explore Portfolio</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
            <Link
              to="/services"
              className="inline-flex items-center gap-2 px-5 py-3.5 rounded-xl border border-white/35 text-white text-sm font-medium hover:bg-white/10 transition"
            >
              <span>View Services</span>
            </Link>
          </div>
        </motion.div>

        <div className="relative z-10 flex items-center justify-between border-t border-white/15 pt-6">
          <div className="flex items-center gap-3">
            <a
              href="https://instagram.com"
              target="_blank"
              rel="noreferrer"
              aria-label="LensCraft Instagram"
              className="w-9 h-9 rounded-full border border-white/25 text-white/85 hover:text-white hover:bg-white/10 flex items-center justify-center transition"
            >
              <Instagram className="w-4 h-4" />
            </a>
            <Link
              to="/portfolio"
              aria-label="LensCraft Portfolio"
              className="w-9 h-9 rounded-full border border-white/25 text-white/85 hover:text-white hover:bg-white/10 flex items-center justify-center transition"
            >
              <Camera className="w-4 h-4" />
            </Link>
            <Link
              to="/about"
              aria-label="LensCraft Studio"
              className="w-9 h-9 rounded-full border border-white/25 text-white/85 hover:text-white hover:bg-white/10 flex items-center justify-center transition"
            >
              <Globe className="w-4 h-4" />
            </Link>
          </div>

          <div className="flex items-center gap-5 text-xs text-white/75">
            <Link to="/about" className="hover:text-white transition">About</Link>
            <Link to="/contact" className="hover:text-white transition">Contact</Link>
          </div>
        </div>
      </div>

      {/* RIGHT SECTION (50%) */}
      <div className="bg-white flex items-center justify-center p-6 sm:p-12 lg:p-16">
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45 }}
          className="w-full max-w-md"
        >
          <div className="flex justify-center mb-8">
            <Logo size="lg" />
          </div>

          <div className="text-center mb-8">
            <h2 className="font-serif text-4xl font-semibold text-charcoal-900">Welcome Back</h2>
            <p className="text-sm text-charcoal-700/80 mt-2">
              Sign in to continue to your account.
            </p>
          </div>

          {serverError && (
            <div className="mb-5 rounded-xl border border-red-200 bg-red-50/70 px-4 py-3 text-sm text-red-800">
              {serverError}
            </div>
          )}

          <form onSubmit={handleSubmit} noValidate className="space-y-5">
            <div>
              <label
                htmlFor="login-email"
                className="block text-xs font-medium uppercase tracking-[0.14em] text-charcoal-700 mb-2"
              >
                Email Address
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-charcoal-700/50 absolute left-4 top-1/2 -translate-y-1/2" />
                <input
                  id="login-email"
                  type="email"
                  autoComplete="email"
                  value={form.email}
                  onChange={(e) => {
                    setForm({ ...form, email: e.target.value });
                    if (errors.email) setErrors({ ...errors, email: '' });
                  }}
                  placeholder="you@example.com"
                  className={`w-full pl-11 pr-4 py-3 rounded-xl border text-sm transition focus:outline-none ${
                    errors.email
                      ? 'border-red-400 focus:border-red-500'
                      : 'border-beige-200 focus:border-charcoal-900'
                  }`}
                />
              </div>
              {errors.email && <p className="mt-1.5 text-xs text-red-600">{errors.email}</p>}
            </div>

            <div>
              <label
                htmlFor="login-password"
                className="block text-xs font-medium uppercase tracking-[0.14em] text-charcoal-700 mb-2"
              >
                Password
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-charcoal-700/50 absolute left-4 top-1/2 -translate-y-1/2" />
                <input
                  id="login-password"
                  type={showPassword ? 'text' : 'password'}
                  autoComplete="current-password"
                  value={form.password}
                  onChange={(e) => {
                    setForm({ ...form, password: e.target.value });
                    if (errors.password) setErrors({ ...errors, password: '' });
                  }}
                  placeholder="Enter your password"
                  className={`w-full pl-11 pr-11 py-3 rounded-xl border text-sm transition focus:outline-none ${
                    errors.password
                      ? 'border-red-400 focus:border-red-500'
                      : 'border-beige-200 focus:border-charcoal-900'
                  }`}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-charcoal-700/60 hover:text-charcoal-900 transition"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
              {errors.password && <p className="mt-1.5 text-xs text-red-600">{errors.password}</p>}
            </div>

            <div className="flex items-center justify-between text-sm">
              <label className="inline-flex items-center gap-2.5 cursor-pointer text-charcoal-700">
                <input
                  type="checkbox"
                  checked={form.rememberMe}
                  onChange={(e) => setForm({ ...form, rememberMe: e.target.checked })}
                  className="w-4 h-4 rounded border-beige-300 accent-charcoal-900"
                />
                <span>Remember Me</span>
              </label>
              <Link
                to="/forgot-password"
                className="text-charcoal-800 hover:text-beige-500 font-medium transition"
              >
                Forgot Password?
              </Link>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full py-3.5 rounded-xl bg-charcoal-900 text-white text-sm font-medium hover:bg-charcoal-800 transition flex items-center justify-center gap-2 disabled:opacity-60 shadow-card"
            >
              {submitting && <Loader2 className="w-4 h-4 animate-spin" />}
              <span>{submitting ? 'Signing In...' : 'Sign In'}</span>
            </button>
          </form>

          <div className="mt-8 pt-6 border-t border-beige-200/80 text-center space-y-3">
            <p className="text-sm text-charcoal-700">
              Don&apos;t have an account yet?{' '}
              <Link
                to="/register"
                className="font-semibold text-charcoal-900 underline underline-offset-4 decoration-beige-400 hover:decoration-charcoal-900 transition"
              >
                Create Account
              </Link>
            </p>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
