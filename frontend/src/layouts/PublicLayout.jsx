import { useState } from 'react';
import { Link, NavLink, Outlet } from 'react-router-dom';
import { Menu, X } from 'lucide-react';
import Logo from '../components/Logo';
import { useAuth } from '../hooks/useAppContext';

const PUBLIC_LINKS = [
  { to: '/portfolio', label: 'Portfolio' },
  { to: '/services', label: 'Services' },
  { to: '/about', label: 'About' },
  { to: '/contact', label: 'Contact' },
];

export default function PublicLayout() {
  const { isAuthenticated, isAdmin } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <div className="min-h-screen flex flex-col bg-white text-charcoal-900">
      <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-beige-200/80">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 h-18 py-4 flex items-center justify-between">
          <Link to={isAuthenticated ? '/dashboard' : '/login'}>
            <Logo showTagline />
          </Link>

          <nav className="hidden md:flex items-center gap-8">
            {PUBLIC_LINKS.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                className={({ isActive }) =>
                  `text-sm tracking-wide transition ${
                    isActive
                      ? 'text-charcoal-900 font-semibold underline underline-offset-8 decoration-beige-400'
                      : 'text-charcoal-700 hover:text-charcoal-900'
                  }`
                }
              >
                {item.label}
              </NavLink>
            ))}
          </nav>

          <div className="hidden md:flex items-center gap-3">
            {isAuthenticated ? (
              <>
                {isAdmin && (
                  <Link
                    to="/admin/dashboard"
                    className="px-4 py-2 rounded-xl border border-beige-300 text-xs font-medium uppercase tracking-wider text-charcoal-900 hover:bg-beige-50 transition"
                  >
                    Admin Console
                  </Link>
                )}
                <Link
                  to="/dashboard"
                  className="px-5 py-2.5 rounded-xl bg-charcoal-900 text-white text-sm font-medium hover:bg-charcoal-800 transition"
                >
                  Dashboard
                </Link>
              </>
            ) : (
              <>
                <Link
                  to="/login"
                  className="px-4 py-2 rounded-xl text-sm font-medium text-charcoal-800 hover:bg-beige-50 transition"
                >
                  Sign In
                </Link>
                <Link
                  to="/register"
                  className="px-5 py-2.5 rounded-xl bg-charcoal-900 text-white text-sm font-medium hover:bg-charcoal-800 transition"
                >
                  Create Account
                </Link>
              </>
            )}
          </div>

          <button
            type="button"
            onClick={() => setMobileOpen(!mobileOpen)}
            className="md:hidden p-2 rounded-lg border border-beige-200 text-charcoal-900"
            aria-label="Toggle navigation menu"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>

        {mobileOpen && (
          <div className="md:hidden border-t border-beige-200 bg-white px-5 py-4 space-y-3">
            {PUBLIC_LINKS.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                onClick={() => setMobileOpen(false)}
                className="block py-2 text-sm font-medium text-charcoal-800"
              >
                {item.label}
              </NavLink>
            ))}
            <div className="pt-2 border-t border-beige-100 flex flex-col gap-2">
              {isAuthenticated ? (
                <Link
                  to="/dashboard"
                  onClick={() => setMobileOpen(false)}
                  className="w-full text-center py-2.5 rounded-xl bg-charcoal-900 text-white text-sm font-medium"
                >
                  Go to Dashboard
                </Link>
              ) : (
                <>
                  <Link
                    to="/login"
                    onClick={() => setMobileOpen(false)}
                    className="w-full text-center py-2.5 rounded-xl border border-beige-200 text-sm font-medium"
                  >
                    Sign In
                  </Link>
                  <Link
                    to="/register"
                    onClick={() => setMobileOpen(false)}
                    className="w-full text-center py-2.5 rounded-xl bg-charcoal-900 text-white text-sm font-medium"
                  >
                    Create Account
                  </Link>
                </>
              )}
            </div>
          </div>
        )}
      </header>

      <main className="flex-1">
        <Outlet />
      </main>

      <footer className="border-t border-beige-200 bg-ivory py-12">
        <div className="max-w-7xl mx-auto px-5 sm:px-8 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
          <div>
            <Logo />
            <p className="text-sm text-charcoal-700/80 mt-2">
              Capture Life&apos;s Beautiful Moments. Curated photography portfolio &amp; booking platform.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-6 text-sm text-charcoal-700">
            <Link to="/portfolio" className="hover:text-charcoal-900 transition">Portfolio</Link>
            <Link to="/services" className="hover:text-charcoal-900 transition">Services</Link>
            <Link to="/about" className="hover:text-charcoal-900 transition">About</Link>
            <Link to="/contact" className="hover:text-charcoal-900 transition">Contact</Link>
            <Link to="/login" className="hover:text-charcoal-900 transition">Client Portal</Link>
          </div>
        </div>
      </footer>
    </div>
  );
}
