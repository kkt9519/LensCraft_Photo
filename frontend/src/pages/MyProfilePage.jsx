import { useEffect, useState } from 'react';
import { KeyRound, Loader2, Save, UserCircle } from 'lucide-react';
import { authService } from '../services/authService';
import { extractErrorMessage } from '../services/api';
import { useAuth, useToast } from '../hooks/useAppContext';
import { formatDate } from '../utils/formatters';

export default function MyProfilePage({ defaultTab = 'profile' }) {
  const { user, setUser } = useAuth();
  const toast = useToast();
  const [tab, setTab] = useState(defaultTab);

  const [profileForm, setProfileForm] = useState({
    fullName: '',
    phone: '',
    location: '',
    bio: '',
  });
  const [savingProfile, setSavingProfile] = useState(false);

  const [passwordForm, setPasswordForm] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  });
  const [savingPassword, setSavingPassword] = useState(false);

  useEffect(() => {
    setTab(defaultTab);
  }, [defaultTab]);

  useEffect(() => {
    if (user) {
      setProfileForm({
        fullName: user.fullName || '',
        phone: user.phone || '',
        location: user.location || '',
        bio: user.bio || '',
      });
    }
  }, [user]);

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    if (!profileForm.fullName.trim()) {
      toast.error('Full name is required.');
      return;
    }
    setSavingProfile(true);
    try {
      const res = await authService.updateProfile(profileForm);
      setUser(res.data);
      toast.success('Profile updated successfully.');
    } catch (err) {
      toast.error(extractErrorMessage(err));
    } finally {
      setSavingProfile(false);
    }
  };

  const handleChangePassword = async (e) => {
    e.preventDefault();
    if (passwordForm.newPassword !== passwordForm.confirmPassword) {
      toast.error('New password and confirmation do not match.');
      return;
    }
    setSavingPassword(true);
    try {
      await authService.changePassword(passwordForm);
      toast.success('Password updated successfully.');
      setPasswordForm({ currentPassword: '', newPassword: '', confirmPassword: '' });
    } catch (err) {
      toast.error(extractErrorMessage(err));
    } finally {
      setSavingPassword(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div>
        <p className="text-xs uppercase tracking-[0.2em] text-beige-500 font-medium">Account</p>
        <h1 className="font-serif text-3xl sm:text-4xl font-semibold text-charcoal-900 mt-1">
          {tab === 'settings' ? 'Account Settings' : 'My Profile'}
        </h1>
      </div>

      {/* Tabs */}
      <div className="flex items-center gap-2 border-b border-beige-200 pb-3">
        <button
          type="button"
          onClick={() => setTab('profile')}
          className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium transition ${
            tab === 'profile'
              ? 'bg-charcoal-900 text-white'
              : 'text-charcoal-700 hover:bg-beige-100'
          }`}
        >
          <UserCircle className="w-4 h-4" />
          <span>Profile Details</span>
        </button>
        <button
          type="button"
          onClick={() => setTab('settings')}
          className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium transition ${
            tab === 'settings'
              ? 'bg-charcoal-900 text-white'
              : 'text-charcoal-700 hover:bg-beige-100'
          }`}
        >
          <KeyRound className="w-4 h-4" />
          <span>Security &amp; Password</span>
        </button>
      </div>

      {tab === 'profile' ? (
        <form
          onSubmit={handleSaveProfile}
          className="bg-white rounded-2xl border border-beige-200 p-6 sm:p-8 shadow-card space-y-5"
        >
          <div className="flex items-center gap-4 pb-5 border-b border-beige-100">
            <div className="w-16 h-16 rounded-full bg-charcoal-900 text-white flex items-center justify-center font-serif text-2xl font-semibold">
              {user?.fullName?.charAt(0)?.toUpperCase() || 'L'}
            </div>
            <div>
              <h2 className="font-serif text-2xl font-semibold text-charcoal-900">{user?.fullName}</h2>
              <p className="text-sm text-charcoal-700/80">
                {user?.email} · Member since {formatDate(user?.createdAt)}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            <div>
              <label className="block text-xs font-medium uppercase tracking-wider text-charcoal-700 mb-1.5">
                Full Name *
              </label>
              <input
                type="text"
                value={profileForm.fullName}
                onChange={(e) => setProfileForm({ ...profileForm, fullName: e.target.value })}
                className="w-full px-4 py-3 rounded-xl border border-beige-200 focus:outline-none focus:border-charcoal-900 text-sm"
                required
              />
            </div>

            <div>
              <label className="block text-xs font-medium uppercase tracking-wider text-charcoal-700 mb-1.5">
                Email Address
              </label>
              <input
                type="email"
                value={user?.email || ''}
                disabled
                className="w-full px-4 py-3 rounded-xl border border-beige-200 bg-ivory text-charcoal-700/75 text-sm cursor-not-allowed"
              />
            </div>

            <div>
              <label className="block text-xs font-medium uppercase tracking-wider text-charcoal-700 mb-1.5">
                Phone Number
              </label>
              <input
                type="tel"
                value={profileForm.phone}
                onChange={(e) => setProfileForm({ ...profileForm, phone: e.target.value })}
                placeholder="+1 (555) 234-5678"
                className="w-full px-4 py-3 rounded-xl border border-beige-200 focus:outline-none focus:border-charcoal-900 text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-medium uppercase tracking-wider text-charcoal-700 mb-1.5">
                Location
              </label>
              <input
                type="text"
                value={profileForm.location}
                onChange={(e) => setProfileForm({ ...profileForm, location: e.target.value })}
                placeholder="City, Country"
                className="w-full px-4 py-3 rounded-xl border border-beige-200 focus:outline-none focus:border-charcoal-900 text-sm"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="block text-xs font-medium uppercase tracking-wider text-charcoal-700 mb-1.5">
                Bio / Photographer Statement
              </label>
              <textarea
                rows={4}
                value={profileForm.bio}
                onChange={(e) => setProfileForm({ ...profileForm, bio: e.target.value })}
                placeholder="Tell clients about your photography style..."
                className="w-full px-4 py-3 rounded-xl border border-beige-200 focus:outline-none focus:border-charcoal-900 text-sm resize-none"
              />
            </div>
          </div>

          <div className="flex justify-end pt-2">
            <button
              type="submit"
              disabled={savingProfile}
              className="px-6 py-3 rounded-xl bg-charcoal-900 text-white text-sm font-medium hover:bg-charcoal-800 transition inline-flex items-center gap-2 disabled:opacity-60"
            >
              {savingProfile ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
              <span>Save Profile</span>
            </button>
          </div>
        </form>
      ) : (
        <form
          onSubmit={handleChangePassword}
          className="bg-white rounded-2xl border border-beige-200 p-6 sm:p-8 shadow-card space-y-5 max-w-xl"
        >
          <div>
            <h2 className="font-serif text-2xl font-semibold text-charcoal-900">Change Password</h2>
            <p className="text-xs text-charcoal-700/75 mt-1">
              Passwords must be at least 8 characters and include uppercase, lowercase, and a number.
            </p>
          </div>

          <div>
            <label className="block text-xs font-medium uppercase tracking-wider text-charcoal-700 mb-1.5">
              Current Password *
            </label>
            <input
              type="password"
              value={passwordForm.currentPassword}
              onChange={(e) =>
                setPasswordForm({ ...passwordForm, currentPassword: e.target.value })
              }
              className="w-full px-4 py-3 rounded-xl border border-beige-200 focus:outline-none focus:border-charcoal-900 text-sm"
              required
            />
          </div>

          <div>
            <label className="block text-xs font-medium uppercase tracking-wider text-charcoal-700 mb-1.5">
              New Password *
            </label>
            <input
              type="password"
              value={passwordForm.newPassword}
              onChange={(e) => setPasswordForm({ ...passwordForm, newPassword: e.target.value })}
              className="w-full px-4 py-3 rounded-xl border border-beige-200 focus:outline-none focus:border-charcoal-900 text-sm"
              required
            />
          </div>

          <div>
            <label className="block text-xs font-medium uppercase tracking-wider text-charcoal-700 mb-1.5">
              Confirm New Password *
            </label>
            <input
              type="password"
              value={passwordForm.confirmPassword}
              onChange={(e) =>
                setPasswordForm({ ...passwordForm, confirmPassword: e.target.value })
              }
              className="w-full px-4 py-3 rounded-xl border border-beige-200 focus:outline-none focus:border-charcoal-900 text-sm"
              required
            />
          </div>

          <button
            type="submit"
            disabled={savingPassword}
            className="px-6 py-3 rounded-xl bg-charcoal-900 text-white text-sm font-medium hover:bg-charcoal-800 transition inline-flex items-center gap-2 disabled:opacity-60"
          >
            {savingPassword ? <Loader2 className="w-4 h-4 animate-spin" /> : <KeyRound className="w-4 h-4" />}
            <span>Update Password</span>
          </button>
        </form>
      )}
    </div>
  );
}
