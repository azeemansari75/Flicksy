import { AlertCircle, Eye, EyeOff, Loader2, UserPlus } from 'lucide-react';
import { useState, type FormEvent } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { LoadingSpinner } from '../../components/common/LoadingSpinner';
import { useAuth } from '../../hooks/useAuth';
import { ROUTE_PATHS } from '../../routes/routePaths';
import { extractAuthError } from '../../services/auth';
import { cn } from '../../utils/cn';

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

interface RegisterLocationState {
  from?: string;
}

export function RegisterPage() {
  const { isAuthenticated, isHydrating, register } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const locationState = (location.state as RegisterLocationState | null) ?? null;

  const [personName, setPersonName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [fieldErrors, setFieldErrors] = useState<{
    personName?: string;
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
    return <Navigate to={ROUTE_PATHS.HOME} replace />;
  }

  const validate = (): boolean => {
    const errors: {
      personName?: string;
      email?: string;
      password?: string;
    } = {};

    const trimmedEmail = email.trim();
    const trimmedName = personName.trim();

    if (trimmedName.length > 100) {
      errors.personName = 'Person name cannot exceed 100 characters.';
    }

    if (!trimmedEmail) {
      errors.email = 'Email is required.';
    } else if (trimmedEmail.length > 256) {
      errors.email = 'Email cannot exceed 256 characters.';
    } else if (!EMAIL_PATTERN.test(trimmedEmail)) {
      errors.email = 'A valid email address is required.';
    }

    if (!password) {
      errors.password = 'Password is required.';
    } else if (password.length < 8) {
      errors.password = 'Password must be at least 8 characters long.';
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

    const trimmedEmail = email.trim();
    const trimmedName = personName.trim();

    setIsSubmitting(true);
    try {
      await register({
        email: trimmedEmail,
        password,
        personName: trimmedName ? trimmedName : null,
      });

      navigate(ROUTE_PATHS.LOGIN, {
        replace: true,
        state: {
          from: locationState?.from,
          registeredEmail: trimmedEmail,
          registrationSuccess: true,
        },
      });
    } catch (error) {
      const parsed = extractAuthError(
        error,
        'Unable to create account. Please check your details and try again.',
      );

      setFieldErrors((prev) => ({
        ...prev,
        personName: parsed.fieldErrors.personName,
        email:
          parsed.fieldErrors.email ??
          (parsed.status === 409 ? parsed.message : undefined),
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
            Get Started
          </p>
          <h1 className="mt-2 text-2xl font-bold tracking-tight text-white sm:text-3xl">
            Create a Flicksy Account
          </h1>
          <p className="mt-1.5 text-sm text-[#B3B3B3]">
            Save movies to your Watchlist and keep track of trailers you watch.
          </p>
        </div>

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
              htmlFor="register-person-name"
              className="mb-1.5 block text-sm font-medium text-[#E5E5E5]"
            >
              Name <span className="text-xs text-[#737373]">(optional)</span>
            </label>
            <input
              id="register-person-name"
              name="personName"
              type="text"
              autoComplete="name"
              value={personName}
              onChange={(event) => {
                setPersonName(event.target.value);
                if (fieldErrors.personName) {
                  setFieldErrors((prev) => ({ ...prev, personName: undefined }));
                }
              }}
              placeholder="Azeem Ansari"
              aria-invalid={Boolean(fieldErrors.personName)}
              aria-describedby={
                fieldErrors.personName ? 'register-person-name-error' : undefined
              }
              className={cn(
                'h-11 w-full rounded-lg border bg-[#1A1A1A] px-3.5 text-sm text-white placeholder-[#737373] transition-colors focus:bg-[#202020] focus:outline-none',
                fieldErrors.personName
                  ? 'border-[#E50914] focus:border-[#E50914]'
                  : 'border-white/15 focus:border-white/40',
              )}
            />
            {fieldErrors.personName ? (
              <p
                id="register-person-name-error"
                className="mt-1.5 text-xs text-[#F87171]"
              >
                {fieldErrors.personName}
              </p>
            ) : null}
          </div>

          <div>
            <label
              htmlFor="register-email"
              className="mb-1.5 block text-sm font-medium text-[#E5E5E5]"
            >
              Email
            </label>
            <input
              id="register-email"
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
              aria-describedby={
                fieldErrors.email ? 'register-email-error' : undefined
              }
              className={cn(
                'h-11 w-full rounded-lg border bg-[#1A1A1A] px-3.5 text-sm text-white placeholder-[#737373] transition-colors focus:bg-[#202020] focus:outline-none',
                fieldErrors.email
                  ? 'border-[#E50914] focus:border-[#E50914]'
                  : 'border-white/15 focus:border-white/40',
              )}
            />
            {fieldErrors.email ? (
              <p id="register-email-error" className="mt-1.5 text-xs text-[#F87171]">
                {fieldErrors.email}
              </p>
            ) : null}
          </div>

          <div>
            <label
              htmlFor="register-password"
              className="mb-1.5 block text-sm font-medium text-[#E5E5E5]"
            >
              Password
            </label>
            <div className="relative">
              <input
                id="register-password"
                name="password"
                type={showPassword ? 'text' : 'password'}
                autoComplete="new-password"
                value={password}
                onChange={(event) => {
                  setPassword(event.target.value);
                  if (fieldErrors.password) {
                    setFieldErrors((prev) => ({ ...prev, password: undefined }));
                  }
                }}
                placeholder="At least 8 characters"
                aria-invalid={Boolean(fieldErrors.password)}
                aria-describedby={
                  fieldErrors.password ? 'register-password-error' : undefined
                }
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
              <p
                id="register-password-error"
                className="mt-1.5 text-xs text-[#F87171]"
              >
                {fieldErrors.password}
              </p>
            ) : (
              <p className="mt-1.5 text-xs text-[#737373]">
                Must be at least 8 characters.
              </p>
            )}
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            className="mt-2 inline-flex h-11 w-full items-center justify-center gap-2 rounded-lg bg-[#E50914] px-4 text-sm font-semibold text-white transition hover:bg-[#F40612] disabled:cursor-not-allowed disabled:opacity-65"
          >
            {isSubmitting ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                <span>Creating Account...</span>
              </>
            ) : (
              <>
                <UserPlus className="h-4 w-4" aria-hidden="true" />
                <span>Create Account</span>
              </>
            )}
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-[#B3B3B3]">
          Already have an account?{' '}
          <Link
            to={ROUTE_PATHS.LOGIN}
            className="font-semibold text-white transition-colors hover:text-[#E50914]"
          >
            Sign in
          </Link>
        </p>
      </div>
    </section>
  );
}
