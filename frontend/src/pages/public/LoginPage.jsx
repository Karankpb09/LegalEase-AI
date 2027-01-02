import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { Link, useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import { AlertCircle, Clock, Eye, EyeOff, ShieldCheck } from 'lucide-react';
import BrandLogo from '../../components/BrandLogo';
import { ButtonSpinner, GoogleIcon } from '../../components/ThemeLoader';
import { useAuth } from '../../context/AuthContext';
import api from '../../services/api';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api';

export default function LoginPage() {
  const { login, sessionNotice, clearSessionNotice } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [searchParams] = useSearchParams();
  const [serverError, setServerError] = useState(() => searchParams.get('oauthError') || '');
  const [wakingServer, setWakingServer] = useState(false);
  const [oauthLoading, setOauthLoading] = useState(false);
  const [googleEnabled, setGoogleEnabled] = useState(true);
  const [showPassword, setShowPassword] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting }
  } = useForm();

  useEffect(() => {
    api
      .get('/auth/oauth/providers')
      .then((res) => {
        if (typeof res.data?.data?.googleEnabled === 'boolean') {
          setGoogleEnabled(res.data.data.googleEnabled);
        }
      })
      .catch(() => {});
  }, []);

  const onSubmit = async (values) => {
    setServerError('');
    clearSessionNotice();
    const wakeTimer = setTimeout(() => setWakingServer(true), 2500);
    try {
      await login(values);
      const destination = location.state?.from?.pathname || '/app';
      navigate(destination, { replace: true });
    } catch (err) {
      setServerError(err.message || 'Unable to sign in. Please verify your credentials.');
    } finally {
      clearTimeout(wakeTimer);
      setWakingServer(false);
    }
  };

  const handleGoogleSignIn = () => {
    setServerError('');
    clearSessionNotice();
    if (!googleEnabled) {
      setServerError(
        'Google Sign-In is not configured on the backend yet. Set GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET, and GOOGLE_CALLBACK_URL on Render / backend/.env.'
      );
      return;
    }
    setOauthLoading(true);
    const originParam = encodeURIComponent(window.location.origin);
    window.location.href = `${API_BASE_URL}/auth/google?origin=${originParam}`;
  };

  const busy = isSubmitting || oauthLoading;

  return (
    <div className="flex min-h-[calc(100vh-4rem)] items-start justify-center bg-[#f8f9fb] px-3 py-6 sm:min-h-[calc(100vh-8rem)] sm:items-center sm:px-4 sm:py-12">
      <div className="card w-full max-w-md border-slate-200/90 p-5 shadow-sm sm:p-8">
        <div className="mb-5 text-center sm:mb-6">
          <div className="flex justify-center">
            <BrandLogo size="sm" />
          </div>
          <h1 className="mt-4 text-lg font-bold text-navy-900 sm:mt-5 sm:text-xl">Sign in to your account</h1>
          <p className="mt-1 text-xs text-slate-600 sm:text-sm">
            Access your legal documents, analyses, and RAG workspace
          </p>
        </div>

        {sessionNotice && !serverError && (
          <div role="status" className="mb-4 flex items-start gap-2.5 rounded-lg border border-brass-200 bg-brass-50 p-3 text-xs text-navy-800 sm:mb-5 sm:text-sm">
            <Clock className="mt-0.5 h-4 w-4 shrink-0 text-brass-600" />
            <span>{sessionNotice}</span>
          </div>
        )}

        {serverError && (
          <div role="alert" className="mb-4 flex items-start gap-2.5 rounded-lg border border-rose-200 bg-rose-50 p-3 text-xs text-rose-800 sm:mb-5 sm:text-sm">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
            <span>{serverError}</span>
          </div>
        )}

        <button
          type="button"
          disabled={busy}
          onClick={handleGoogleSignIn}
          className="flex min-h-[46px] w-full items-center justify-center gap-2.5 rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm font-medium text-navy-900 shadow-sm transition-colors hover:border-brass-400 hover:bg-brass-50/40 active:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {oauthLoading ? <ButtonSpinner light={false} /> : <GoogleIcon />}
          <span>{oauthLoading ? 'Redirecting to Google...' : 'Continue with Google'}</span>
        </button>

        <div className="my-4 flex items-center gap-3 sm:my-5">
          <div className="h-px flex-1 bg-slate-200" />
          <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">or with email</span>
          <div className="h-px flex-1 bg-slate-200" />
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
          <div>
            <label htmlFor="email" className="block text-sm font-medium text-slate-700">
              Email address
            </label>
            <input
              id="email"
              type="email"
              inputMode="email"
              autoComplete="email"
              enterKeyHint="next"
              className="input-field mt-1 min-h-[44px] text-base sm:text-sm"
              placeholder="you@example.com"
              {...register('email', {
                required: 'Email is required',
                pattern: { value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/, message: 'Enter a valid email address' }
              })}
            />
            {errors.email && <p className="mt-1 text-xs text-rose-600">{errors.email.message}</p>}
          </div>

          <div>
            <label htmlFor="password" className="block text-sm font-medium text-slate-700">
              Password
            </label>
            <div className="relative mt-1">
              <input
                id="password"
                type={showPassword ? 'text' : 'password'}
                autoComplete="current-password"
                enterKeyHint="go"
                className="input-field min-h-[44px] pr-11 text-base sm:text-sm"
                placeholder="Enter your password"
                {...register('password', { required: 'Password is required' })}
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                className="absolute inset-y-0 right-0 flex items-center px-3 text-slate-400 hover:text-navy-800"
                aria-label={showPassword ? 'Hide password' : 'Show password'}
              >
                {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
            {errors.password && <p className="mt-1 text-xs text-rose-600">{errors.password.message}</p>}
          </div>

          <button type="submit" disabled={busy} className="btn-primary min-h-[46px] w-full py-2.5 text-sm">
            {isSubmitting ? (
              <>
                <ButtonSpinner />
                <span>Signing in...</span>
              </>
            ) : (
              'Sign in'
            )}
          </button>

          {wakingServer && isSubmitting && (
            <p className="rounded-lg border border-brass-200 bg-brass-50 px-3 py-2 text-center text-xs text-brass-700">
              Connecting to LegalEase server (first wake-up on free tier may take ~30s)...
            </p>
          )}
        </form>

        <div className="mt-5 flex items-center justify-center gap-1.5 rounded-lg bg-slate-50 px-3 py-2 text-[11px] text-slate-500">
          <ShieldCheck className="h-3.5 w-3.5 text-brass-600 shrink-0" />
          <span>30-min inactivity auto-logout · User-isolated access</span>
        </div>

        <p className="mt-5 text-center text-sm text-slate-600">
          New to LegalEase AI?{' '}
          <Link to="/register" className="font-medium text-brass-700 hover:text-navy-800">
            Create an account
          </Link>
        </p>

        <p className="mt-3 text-center text-xs text-slate-500">
          Using Android?{' '}
          <a
            href="/downloads/legalease-ai.apk"
            download="LegalEase-AI.apk"
            className="font-medium text-navy-800 underline decoration-brass-500/70 underline-offset-2 hover:text-brass-700"
          >
            Download Android App (.apk)
          </a>
        </p>
      </div>
    </div>
  );
}
