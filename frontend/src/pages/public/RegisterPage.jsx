import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { Link, useNavigate } from 'react-router-dom';
import { AlertCircle } from 'lucide-react';
import BrandLogo from '../../components/BrandLogo';
import { ButtonSpinner, GoogleIcon } from '../../components/ThemeLoader';
import { useAuth } from '../../context/AuthContext';
import { LANGUAGES } from '../../utils/constants';
import api from '../../services/api';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api';

export default function RegisterPage() {
  const { register: registerUser } = useAuth();
  const navigate = useNavigate();
  const [serverError, setServerError] = useState('');
  const [oauthLoading, setOauthLoading] = useState(false);
  const [googleEnabled, setGoogleEnabled] = useState(true);
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting }
  } = useForm({
    defaultValues: { preferredLanguage: 'English' }
  });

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
    try {
      await registerUser(values);
      navigate('/app', { replace: true });
    } catch (err) {
      setServerError(err.message || 'Registration failed. Please check your details.');
    }
  };

  const handleGoogleSignIn = () => {
    setServerError('');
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
    <div className="flex min-h-[calc(100vh-8rem)] items-center justify-center bg-[#f8f9fb] px-4 py-12">
      <div className="card w-full max-w-md border-slate-200/90 p-8 shadow-sm">
        <div className="mb-6 text-center">
          <div className="flex justify-center">
            <BrandLogo />
          </div>
          <h1 className="mt-5 text-xl font-bold text-navy-900">Create your LegalEase AI account</h1>
          <p className="mt-1 text-sm text-slate-600">Start simplifying and analyzing your legal documents</p>
        </div>

        {serverError && (
          <div role="alert" className="mb-5 flex items-start gap-2.5 rounded-lg border border-rose-200 bg-rose-50 p-3 text-sm text-rose-800">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
            <span>{serverError}</span>
          </div>
        )}

        <button
          type="button"
          disabled={busy}
          onClick={handleGoogleSignIn}
          className="flex w-full items-center justify-center gap-2.5 rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-sm font-medium text-navy-900 shadow-sm transition-colors hover:border-brass-400 hover:bg-brass-50/40 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {oauthLoading ? <ButtonSpinner light={false} /> : <GoogleIcon />}
          <span>{oauthLoading ? 'Redirecting to Google...' : 'Continue with Google'}</span>
        </button>

        <div className="my-5 flex items-center gap-3">
          <div className="h-px flex-1 bg-slate-200" />
          <span className="text-[11px] font-semibold uppercase tracking-wider text-slate-400">or create with email</span>
          <div className="h-px flex-1 bg-slate-200" />
        </div>

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4" noValidate>
          <div>
            <label htmlFor="name" className="block text-sm font-medium text-slate-700">
              Full name
            </label>
            <input
              id="name"
              type="text"
              className="input-field mt-1"
              placeholder="Aarav Sharma"
              {...register('name', {
                required: 'Full name is required',
                minLength: { value: 2, message: 'Name must be at least 2 characters' }
              })}
            />
            {errors.name && <p className="mt-1 text-xs text-rose-600">{errors.name.message}</p>}
          </div>

          <div>
            <label htmlFor="reg-email" className="block text-sm font-medium text-slate-700">
              Email address
            </label>
            <input
              id="reg-email"
              type="email"
              className="input-field mt-1"
              placeholder="you@example.com"
              {...register('email', {
                required: 'Email is required',
                pattern: { value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/, message: 'Enter a valid email address' }
              })}
            />
            {errors.email && <p className="mt-1 text-xs text-rose-600">{errors.email.message}</p>}
          </div>

          <div>
            <label htmlFor="reg-password" className="block text-sm font-medium text-slate-700">
              Password
            </label>
            <input
              id="reg-password"
              type="password"
              className="input-field mt-1"
              placeholder="Minimum 8 chars with letters & numbers"
              {...register('password', {
                required: 'Password is required',
                minLength: { value: 8, message: 'Password must be at least 8 characters' },
                validate: (val) =>
                  (/[A-Za-z]/.test(val) && /[0-9]/.test(val)) ||
                  'Password must contain at least one letter and one number'
              })}
            />
            {errors.password && <p className="mt-1 text-xs text-rose-600">{errors.password.message}</p>}
          </div>

          <div>
            <label htmlFor="preferredLanguage" className="block text-sm font-medium text-slate-700">
              Preferred explanation language
            </label>
            <select id="preferredLanguage" className="input-field mt-1" {...register('preferredLanguage')}>
              {LANGUAGES.map((lang) => (
                <option key={lang} value={lang}>
                  {lang}
                </option>
              ))}
            </select>
          </div>

          <button type="submit" disabled={busy} className="btn-primary w-full py-2.5">
            {isSubmitting ? (
              <>
                <ButtonSpinner />
                <span>Creating account...</span>
              </>
            ) : (
              'Create Account'
            )}
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-slate-600">
          Already have an account?{' '}
          <Link to="/login" className="font-medium text-brass-700 hover:text-navy-800">
            Sign in
          </Link>
        </p>
      </div>
    </div>
  );
}
