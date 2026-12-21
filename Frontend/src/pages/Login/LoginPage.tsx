import {
  AlertCircle,
  CheckCircle2,
  Eye,
  EyeOff,
  Loader2,
  LogIn,
} from 'lucide-react';
import { useState, type FormEvent } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { LoadingSpinner } from '../../components/common/LoadingSpinner';
import { useAuth } from '../../hooks/useAuth';
import { ROUTE_PATHS } from '../../routes/routePaths';
import { extractAuthError } from '../../services/auth';
import { cn } from '../../utils/cn';

interface LoginLocationState {
  from?: string;
  registeredEmail?: string;
  registrationSuccess?: boolean;
}

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function resolveRedirectTarget(rawFrom: unknown): string {
  if (
    typeof rawFrom === 'string' &&
    rawFrom.startsWith('/') &&
    !rawFrom.startsWith('//') &&
    rawFrom !== ROUTE_PATHS.LOGIN &&
    rawFrom !== ROUTE_PATHS.REGISTER
  ) {
    return rawFrom;
  }

  return ROUTE_PATHS.HOME;
}

export function LoginPage() {
  const { isAuthenticated, isHydrating, login } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  const locationState = (location.state as LoginLocationState | null) ?? null;
  const redirectTarget = resolveRedirectTarget(locationState?.from);

  const [email, setEmail] = useState(locationState?.registeredEmail ?? '');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<{
    email?: string;
    password?: string;
  }>({});

  if (isHydrating) {
    return (
      <div className="flex min-h-[calc(100vh-4rem)] items-center justify-center bg-black px-4">
        <LoadingSpinner size="lg" label="Checking session..." />
      </div>
    );
  }

  if (isAuthenticated) {
    return <Navigate to={redirectTarget} replace />;
  }

  const validate = (): boolean => {
    const errors: { email?: string; password?: string } = {};
    const trimmedEmail = email.trim();

    if (!trimmedEmail) {
      errors.email = 'Email is required.';
    } else if (trimmedEmail.length > 256) {
      errors.email = 'Email cannot exceed 256 characters.';
    } else if (!EMAIL_PATTERN.test(trimmedEmail)) {
      errors.email = 'A valid email address is required.';
    }

    if (!password) {
      errors.password = 'Password is required.';
    } else if (password.length > 500) {
      errors.password = 'Password cannot exceed 500 characters.';
    }

    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>): Promise<void> => {
    event.preventDefault();
    setFormError(null);

    if (!validate()) {
      return;
    }

    setIsSubmitting(true);
    try {
      await login({
        email: email.trim(),
        password,
      });
      navigate(redirectTarget, { replace: true });
    } catch (error) {
      const parsed = extractAuthError(
        error,
        'Unable to sign in. Please verify your credentials and try again.',
      );
      setFieldErrors((prev) => ({
        ...prev,
        email: parsed.fieldErrors.email,
        password: parsed.fieldErrors.password,
      }));
      setFormError(parsed.message);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <section className="relative flex min-h-[calc(100vh-4rem)] items-center justify-center overflow-hidden bg-black px-4 py-12 sm:px-6">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-80 bg-[radial-gradient(ellipse_at_top,rgba(229,9,20,0.16),transparent_70%)]"
      />

      <div className="relative z-10 w-full max-w-md rounded-2xl border border-white/10 bg-[#111111]/95 p-6 shadow-2xl sm:p-8">
        <div className="mb-6">
          <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#E50914]">
            Welcome Back
          </p>
          <h1 className="mt-2 text-2xl font-bold tracking-tight text-white sm:text-3xl">
            Sign In to Flicksy
          </h1>
          <p className="mt-1.5 text-sm text-[#B3B3B3]">
            Access your personal Watchlist, Watch History, and profile settings.
          </p>
        </div>

        {locationState?.registrationSuccess ? (
          <div
            role="status"
            className="mb-5 flex items-start gap-2.5 rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-3.5 py-3 text-sm text-emerald-200"
          >
            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" aria-hidden="true" />
            <span>Account created successfully. Sign in with your credentials.</span>
          </div>
        ) : null}

        {formError ? (
          <div
            role="alert"
            className="mb-5 flex items-start gap-2.5 rounded-lg border border-[#E50914]/40 bg-[#E50914]/10 px-3.5 py-3 text-sm text-red-200"
          >
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-[#E50914]" aria-hidden="true" />
            <span>{formError}</span>
          </div>
        ) : null}

        <form onSubmit={handleSubmit} noValidate className="space-y-4">
          <div>
            <label
              htmlFor="login-email"
              className="mb-1.5 block text-sm font-medium text-[#E5E5E5]"
            >
              Email
            </label>
            <input
              id="login-email"
              name="email"
              type="email"
              autoComplete="email"
              value={email}
              onChange={(event) => {
                setEmail(event.target.value);
                if (fieldErrors.email) {
                  setFieldErrors((prev) => ({ ...prev, email: undefined }));
                }
              }}
              placeholder="you@example.com"
              aria-invalid={Boolean(fieldErrors.email)}
              aria-describedby={fieldErrors.email ? 'login-email-error' : undefined}
              className={cn(
                'h-11 w-full rounded-lg border bg-[#1A1A1A] px-3.5 text-sm text-white placeholder-[#737373] transition-colors focus:bg-[#202020] focus:outline-none',
                fieldErrors.email
                  ? 'border-[#E50914] focus:border-[#E50914]'
                  : 'border-white/15 focus:border-white/40',
              )}
            />
            {fieldErrors.email ? (
              <p id="login-email-error" className="mt-1.5 text-xs text-[#F87171]">
                {fieldErrors.email}
              </p>
            ) : null}
          </div>

          <div>
            <label
              htmlFor="login-password"
              className="mb-1.5 block text-sm font-medium text-[#E5E5E5]"
            >
              Password
            </label>
            <div className="relative">
              <input
                id="login-password"
                name="password"
                type={showPassword ? 'text' : 'password'}
                autoComplete="current-password"
                value={password}
                onChange={(event) => {
                  setPassword(event.target.value);
                  if (fieldErrors.password) {
                    setFieldErrors((prev) => ({ ...prev, password: undefined }));
                  }
                }}
                placeholder="Enter your password"
                aria-invalid={Boolean(fieldErrors.password)}
                aria-describedby={fieldErrors.password ? 'login-password-error' : undefined}
                className={cn(
                  'h-11 w-full rounded-lg border bg-[#1A1A1A] pl-3.5 pr-11 text-sm text-white placeholder-[#737373] transition-colors focus:bg-[#202020] focus:outline-none',
                  fieldErrors.password
                    ? 'border-[#E50914] focus:border-[#E50914]'
                    : 'border-white/15 focus:border-white/40',
                )}
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded p-1.5 text-[#8C8C8C] transition-colors hover:text-white"
              >
                {showPassword ? (
                  <EyeOff className="h-4 w-4" aria-hidden="true" />
                ) : (
                  <Eye className="h-4 w-4" aria-hidden="true" />
                )}
              </button>
            </div>
            {fieldErrors.password ? (
              <p id="login-password-error" className="mt-1.5 text-xs text-[#F87171]">
                {fieldErrors.password}
              </p>
            ) : null}
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            className="mt-2 inline-flex h-11 w-full items-center justify-center gap-2 rounded-lg bg-[#E50914] px-4 text-sm font-semibold text-white transition hover:bg-[#F40612] disabled:cursor-not-allowed disabled:opacity-65"
          >
            {isSubmitting ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                <span>Signing In...</span>
              </>
            ) : (
              <>
                <LogIn className="h-4 w-4" aria-hidden="true" />
                <span>Sign In</span>
              </>
            )}
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-[#B3B3B3]">
          New to Flicksy?{' '}
          <Link
            to={ROUTE_PATHS.REGISTER}
            className="font-semibold text-white transition-colors hover:text-[#E50914]"
          >
            Create an account
          </Link>
        </p>
      </div>
    </section>
  );
}
