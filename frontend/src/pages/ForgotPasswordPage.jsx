import { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { ArrowLeft, KeyRound, Loader2, Lock, Mail } from 'lucide-react';
import Logo from '../components/Logo';
import { authService } from '../services/authService';
import { extractErrorMessage } from '../services/api';
import { useToast } from '../hooks/useAppContext';
import { validateEmail } from '../utils/formatters';

export default function ForgotPasswordPage() {
  const [searchParams] = useSearchParams();
  const initialToken = searchParams.get('token') || '';
  const toast = useToast();
  const navigate = useNavigate();

  const [step, setStep] = useState(initialToken ? 'reset' : 'request');
  const [email, setEmail] = useState('');
  const [token, setToken] = useState(initialToken);
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [infoMessage, setInfoMessage] = useState('');

  const handleRequestReset = async (e) => {
    e.preventDefault();
    if (!validateEmail(email)) {
      toast.error('Please enter a valid email address.');
      return;
    }
    setSubmitting(true);
    try {
      const res = await authService.forgotPassword({ email: email.trim() });
      const devToken = res.data?.resetToken;
      if (devToken) {
        setToken(devToken);
        setInfoMessage('Reset token generated for your local session. You can set a new password below.');
      } else {
        setInfoMessage(
          'If an account matches that email, a password reset token has been generated in the server logs.'
        );
      }
      toast.success('Password reset request submitted.');
      setStep('reset');
    } catch (err) {
      toast.error(extractErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  };

  const handleResetPassword = async (e) => {
    e.preventDefault();
    if (!token.trim()) {
      toast.error('Reset token is required.');
      return;
    }
    if (newPassword.length < 8) {
      toast.error('Password must be at least 8 characters with uppercase, lowercase, and a number.');
      return;
    }
    if (newPassword !== confirmPassword) {
      toast.error('Passwords do not match.');
      return;
    }

    setSubmitting(true);
    try {
      await authService.resetPassword({
        token: token.trim(),
        newPassword,
        confirmPassword,
      });
      toast.success('Password reset successfully. Please sign in.');
      navigate('/login', { replace: true });
    } catch (err) {
      toast.error(extractErrorMessage(err));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-ivory flex items-center justify-center p-6">
      <div className="w-full max-w-md bg-white rounded-2xl border border-beige-200 p-8 sm:p-10 shadow-soft">
        <div className="flex justify-center mb-6">
          <Logo size="lg" />
        </div>

        <div className="text-center mb-7">
          <h1 className="font-serif text-3xl font-semibold text-charcoal-900">
            {step === 'request' ? 'Reset Your Password' : 'Choose a New Password'}
          </h1>
          <p className="text-sm text-charcoal-700/80 mt-2">
            {step === 'request'
              ? 'Enter your account email address to request a password reset token.'
              : 'Enter your reset token and set a strong new password.'}
          </p>
        </div>

        {infoMessage && (
          <div className="mb-5 rounded-xl bg-beige-50 border border-beige-200 px-4 py-3 text-xs text-charcoal-800 leading-relaxed">
            {infoMessage}
          </div>
        )}

        {step === 'request' ? (
          <form onSubmit={handleRequestReset} className="space-y-4">
            <div>
              <label className="block text-xs font-medium uppercase tracking-wider text-charcoal-700 mb-1.5">
                Email Address
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-charcoal-700/50 absolute left-4 top-1/2 -translate-y-1/2" />
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="w-full pl-11 pr-4 py-3 rounded-xl border border-beige-200 focus:outline-none focus:border-charcoal-900 text-sm"
                  required
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full py-3.5 rounded-xl bg-charcoal-900 text-white text-sm font-medium hover:bg-charcoal-800 transition flex items-center justify-center gap-2 disabled:opacity-60"
            >
              {submitting && <Loader2 className="w-4 h-4 animate-spin" />}
              <span>Request Reset Token</span>
            </button>

            <button
              type="button"
              onClick={() => setStep('reset')}
              className="w-full text-xs text-charcoal-700 hover:text-charcoal-900 underline underline-offset-4 pt-1"
            >
              Already have a reset token?
            </button>
          </form>
        ) : (
          <form onSubmit={handleResetPassword} className="space-y-4">
            <div>
              <label className="block text-xs font-medium uppercase tracking-wider text-charcoal-700 mb-1.5">
                Reset Token
              </label>
              <div className="relative">
                <KeyRound className="w-4 h-4 text-charcoal-700/50 absolute left-4 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={token}
                  onChange={(e) => setToken(e.target.value)}
                  placeholder="Paste reset token"
                  className="w-full pl-11 pr-4 py-3 rounded-xl border border-beige-200 focus:outline-none focus:border-charcoal-900 text-sm"
                  required
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium uppercase tracking-wider text-charcoal-700 mb-1.5">
                New Password
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-charcoal-700/50 absolute left-4 top-1/2 -translate-y-1/2" />
                <input
                  type="password"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  placeholder="8+ chars, upper, lower, number"
                  className="w-full pl-11 pr-4 py-3 rounded-xl border border-beige-200 focus:outline-none focus:border-charcoal-900 text-sm"
                  required
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium uppercase tracking-wider text-charcoal-700 mb-1.5">
                Confirm New Password
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-charcoal-700/50 absolute left-4 top-1/2 -translate-y-1/2" />
                <input
                  type="password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="Repeat new password"
                  className="w-full pl-11 pr-4 py-3 rounded-xl border border-beige-200 focus:outline-none focus:border-charcoal-900 text-sm"
                  required
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full py-3.5 rounded-xl bg-charcoal-900 text-white text-sm font-medium hover:bg-charcoal-800 transition flex items-center justify-center gap-2 disabled:opacity-60"
            >
              {submitting && <Loader2 className="w-4 h-4 animate-spin" />}
              <span>Reset Password</span>
            </button>
          </form>
        )}

        <div className="mt-7 pt-5 border-t border-beige-100 text-center">
          <Link
            to="/login"
            className="inline-flex items-center gap-2 text-sm text-charcoal-700 hover:text-charcoal-900 transition"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Back to Sign In</span>
          </Link>
        </div>
      </div>
    </div>
  );
}
