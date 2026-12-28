import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AlertCircle } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { FullPageThemeLoader } from '../../components/ThemeLoader';

export default function OAuthCallbackPage() {
  const { loginWithToken } = useAuth();
  const navigate = useNavigate();
  const [error, setError] = useState('');

  useEffect(() => {
    let active = true;
    async function completeOAuth() {
      const hash = window.location.hash || '';
      const params = new URLSearchParams(hash.startsWith('#') ? hash.slice(1) : hash);
      const token = params.get('token');

      if (!token) {
        if (active) setError('Authentication token missing from OAuth callback.');
        return;
      }

      try {
        await loginWithToken(token);
        if (active) {
          navigate('/app', { replace: true });
        }
      } catch (err) {
        if (active) setError(err.message || 'Failed to complete Google Sign-In.');
      }
    }
    completeOAuth();
    return () => {
      active = false;
    };
  }, [loginWithToken, navigate]);

  if (error) {
    return (
      <div className="flex min-h-[calc(100vh-8rem)] items-center justify-center bg-[#f8f9fb] px-4">
        <div className="card max-w-md p-8 text-center">
          <AlertCircle className="mx-auto h-8 w-8 text-rose-600" />
          <h1 className="mt-3 text-lg font-bold text-navy-900">Google Sign-In Failed</h1>
          <p className="mt-2 text-sm text-slate-600">{error}</p>
          <Link to="/login" className="btn-primary mt-5">
            Back to Sign In
          </Link>
        </div>
      </div>
    );
  }

  return <FullPageThemeLoader message="Completing Google Sign-In..." subtext="Preparing your LegalEase workspace" />;
}
