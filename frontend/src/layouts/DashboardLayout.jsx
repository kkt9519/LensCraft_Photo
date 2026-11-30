import { useState } from 'react';
import { Link, NavLink, Outlet, useNavigate } from 'react-router-dom';
import {
  CalendarCheck,
  ExternalLink,
  Images,
  LayoutDashboard,
  LogOut,
  Menu,
  Settings,
  ShieldCheck,
  UploadCloud,
  UserCircle,
  X,
} from 'lucide-react';
import Logo from '../components/Logo';
import { useAuth, useToast } from '../hooks/useAppContext';

const SIDEBAR_ITEMS = [
  { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard, end: true },
  { to: '/dashboard/my-photos', label: 'My Photos', icon: Images },
  { to: '/dashboard/upload', label: 'Upload Photos', icon: UploadCloud },
  { to: '/dashboard/bookings', label: 'My Bookings', icon: CalendarCheck },
  { to: '/dashboard/profile', label: 'My Profile', icon: UserCircle },
  { to: '/dashboard/settings', label: 'Settings', icon: Settings },
];

export default function DashboardLayout() {
  const { user, isAdmin, logout } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const handleLogout = async () => {
    await logout();
    toast.info('You have been signed out.');
    navigate('/login', { replace: true });
  };

  const navContent = (
    <div className="flex flex-col h-full justify-between py-6 px-4 bg-white border-r border-beige-200/80">
      <div>
        <div className="px-3 mb-8 flex items-center justify-between">
          <Link to="/dashboard" onClick={() => setSidebarOpen(false)}>
            <Logo showTagline />
          </Link>
          <button
            type="button"
            onClick={() => setSidebarOpen(false)}
            className="lg:hidden p-1.5 rounded-lg text-charcoal-700 hover:bg-beige-50"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <nav className="space-y-1.5">
          {SIDEBAR_ITEMS.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                onClick={() => setSidebarOpen(false)}
                className={({ isActive }) =>
                  `flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition ${
                    isActive
                      ? 'bg-charcoal-900 text-white shadow-xs'
                      : 'text-charcoal-700 hover:bg-beige-100/70 hover:text-charcoal-900'
                  }`
                }
              >
                <Icon className="w-4 h-4 shrink-0" />
                <span>{item.label}</span>
              </NavLink>
            );
          })}

          {isAdmin && (
            <div className="pt-4 mt-4 border-t border-beige-200/80">
              <p className="px-3.5 pb-2 text-[11px] uppercase tracking-[0.18em] text-beige-500 font-medium">
                Administration
              </p>
              <NavLink
                to="/admin/dashboard"
                onClick={() => setSidebarOpen(false)}
                className={({ isActive }) =>
                  `flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium transition ${
                    isActive
                      ? 'bg-charcoal-900 text-white'
                      : 'text-charcoal-800 bg-beige-50 hover:bg-beige-100'
                  }`
                }
              >
                <ShieldCheck className="w-4 h-4 shrink-0" />
                <span>Admin Dashboard</span>
              </NavLink>
            </div>
          )}
        </nav>
      </div>

      <div className="space-y-2 pt-4 border-t border-beige-200/80">
        <Link
          to="/portfolio"
          className="flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs font-medium text-charcoal-700 hover:bg-beige-50 transition"
        >
          <span>Public Portfolio</span>
          <ExternalLink className="w-3.5 h-3.5" />
        </Link>
        <button
          type="button"
          onClick={handleLogout}
          className="w-full flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-medium text-red-700 hover:bg-red-50 transition"
        >
          <LogOut className="w-4 h-4 shrink-0" />
          <span>Logout</span>
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-ivory flex">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:block w-68 shrink-0 sticky top-0 h-screen">{navContent}</aside>

      {/* Mobile Sidebar Overlay */}
      {sidebarOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div className="fixed inset-0 bg-charcoal-900/50" onClick={() => setSidebarOpen(false)} />
          <aside className="relative z-10 w-72 max-w-[82vw] h-full">{navContent}</aside>
        </div>
      )}

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="sticky top-0 z-30 bg-white/90 backdrop-blur-md border-b border-beige-200/70 px-5 sm:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden p-2 rounded-lg border border-beige-200 text-charcoal-800"
              aria-label="Open menu"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="hidden sm:flex items-center gap-4 text-xs font-medium text-charcoal-700">
              <Link to="/portfolio" className="hover:text-charcoal-900 transition">Portfolio</Link>
              <Link to="/services" className="hover:text-charcoal-900 transition">Services</Link>
              <Link to="/about" className="hover:text-charcoal-900 transition">About</Link>
              <Link to="/contact" className="hover:text-charcoal-900 transition">Contact</Link>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="text-right hidden sm:block">
              <p className="text-sm font-medium text-charcoal-900 leading-none">{user?.fullName}</p>
              <p className="text-[11px] uppercase tracking-wider text-beige-500 mt-1">{user?.role}</p>
            </div>
            <Link
              to="/dashboard/profile"
              className="w-9 h-9 rounded-full bg-charcoal-900 text-white flex items-center justify-center text-sm font-serif font-semibold"
              title={user?.fullName}
            >
              {user?.fullName?.charAt(0)?.toUpperCase() || 'L'}
            </Link>
          </div>
        </header>

        <main className="flex-1 p-5 sm:p-8 max-w-7xl w-full mx-auto">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
