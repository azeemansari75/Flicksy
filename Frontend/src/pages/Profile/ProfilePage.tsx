import { useQuery } from '@tanstack/react-query';
import {
  AlertCircle,
  Calendar,
  CheckCircle2,
  Edit3,
  Loader2,
  Lock,
  Mail,
  Save,
  User as UserIcon,
  X,
} from 'lucide-react';
import { useState, type FormEvent } from 'react';
import { ErrorState } from '../../components/common/ErrorState';
import { LoadingSpinner } from '../../components/common/LoadingSpinner';
import { useAuth } from '../../hooks/useAuth';
import { extractAuthError, updateProfile } from '../../services/auth';
import { cn } from '../../utils/cn';

const MAX_PERSON_NAME_LENGTH = 100;

function formatMemberSince(rawDate: string): string {
  if (!rawDate) {
    return 'Active member';
  }
  const parsed = new Date(rawDate);
  if (Number.isNaN(parsed.getTime())) {
    return 'Active member';
  }
  return parsed.toLocaleDateString(undefined, {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });
}

export function ProfilePage() {
  const { user, isAuthenticated, refreshUser, setAuthenticatedUser } = useAuth();

  const {
    isLoading,
    isFetching,
    error: fetchError,
    refetch,
  } = useQuery({
    queryKey: ['current-user-profile'],
    queryFn: () => refreshUser(),
    enabled: isAuthenticated,
    retry: false,
    staleTime: 0,
  });

  const [isEditing, setIsEditing] = useState(false);
  const [personNameInput, setPersonNameInput] = useState('');
  const [fieldError, setFieldError] = useState<string | null>(null);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [saveSuccess, setSaveSuccess] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);

  if (isLoading && !user) {
    return <LoadingSpinner fullScreen size="lg" label="Loading your profile..." />;
  }

  if (fetchError && !user) {
    const parsed = extractAuthError(
      fetchError,
      'Unable to load your profile right now.',
    );
    return (
      <section className="flex min-h-[calc(100vh-4rem)] items-center justify-center bg-black px-4 py-12">
        <ErrorState
          title="Could not load profile"
          message={parsed.message}
          onRetry={() => {
            void refetch();
          }}
        />
      </section>
    );
  }

  if (!user) {
    return null;
  }

  const displayName = user.personName?.trim() || null;
  const avatarInitial = (displayName || user.email).charAt(0).toUpperCase() || 'U';
  const fetchErrorMessage = fetchError
    ? extractAuthError(fetchError, 'Unable to refresh your profile details.').message
    : null;

  const handleStartEdit = (): void => {
    setPersonNameInput(user.personName ?? '');
    setFieldError(null);
    setSaveError(null);
    setSaveSuccess(null);
    setIsEditing(true);
  };

  const handleCancelEdit = (): void => {
    setPersonNameInput(user.personName ?? '');
    setFieldError(null);
    setSaveError(null);
    setIsEditing(false);
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>): Promise<void> => {
    event.preventDefault();
    if (isSaving) {
      return;
    }

    setFieldError(null);
    setSaveError(null);
    setSaveSuccess(null);

    const trimmed = personNameInput.trim();
    if (trimmed.length > MAX_PERSON_NAME_LENGTH) {
      setFieldError(
        `Person name cannot exceed ${MAX_PERSON_NAME_LENGTH} characters.`,
      );
      return;
    }

    setIsSaving(true);
    try {
      const updatedUser = await updateProfile({
        personName: trimmed ? trimmed : null,
      });
      setAuthenticatedUser(updatedUser);
      setIsEditing(false);
      setSaveSuccess('Profile updated successfully.');
    } catch (error) {
      const parsed = extractAuthError(
        error,
        'Unable to update your profile. Please try again.',
      );
      if (parsed.fieldErrors.personName) {
        setFieldError(parsed.fieldErrors.personName);
      }
      setSaveError(parsed.message);
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <section className="relative min-h-[calc(100vh-4rem)] overflow-hidden bg-black px-4 py-12 sm:px-6 lg:px-8">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-80 bg-[radial-gradient(ellipse_at_top,rgba(229,9,20,0.14),transparent_70%)]"
      />

      <div className="relative z-10 mx-auto max-w-2xl">
        <div className="rounded-2xl border border-white/10 bg-[#111111]/95 p-6 shadow-2xl sm:p-8">
          <div className="flex flex-col gap-5 border-b border-white/10 pb-6 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-4">
              <div
                aria-hidden="true"
                className="flex h-16 w-16 shrink-0 items-center justify-center rounded-full bg-[#E50914] text-2xl font-bold text-white shadow-[0_0_24px_rgba(229,9,20,0.35)]"
              >
                {avatarInitial}
              </div>
              <div className="min-w-0">
                <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#E50914]">
                  Account Profile
                </p>
                <h1 className="mt-1 truncate text-2xl font-bold tracking-tight text-white">
                  {displayName ?? 'No display name set'}
                </h1>
                <p className="mt-0.5 truncate text-sm text-[#B3B3B3]">
                  {user.email}
                </p>
              </div>
            </div>

            {!isEditing ? (
              <button
                type="button"
                onClick={handleStartEdit}
                className="inline-flex shrink-0 items-center justify-center gap-2 rounded-lg bg-[#E50914] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#F40612]"
              >
                <Edit3 className="h-4 w-4" aria-hidden="true" />
                <span>Edit Profile</span>
              </button>
            ) : null}
          </div>

          {fetchErrorMessage ? (
            <div
              role="alert"
              className="mt-5 flex flex-wrap items-center justify-between gap-3 rounded-lg border border-[#E50914]/40 bg-[#E50914]/10 px-4 py-3 text-sm text-red-200"
            >
              <div className="flex items-center gap-2">
                <AlertCircle className="h-4 w-4 shrink-0 text-[#E50914]" aria-hidden="true" />
                <span>{fetchErrorMessage}</span>
              </div>
              <button
                type="button"
                onClick={() => {
                  void refetch();
                }}
                className="rounded border border-white/20 bg-black/50 px-3 py-1 text-xs font-semibold text-white transition hover:bg-white/10"
              >
                Retry
              </button>
            </div>
          ) : null}

          {saveSuccess ? (
            <div
              role="status"
              className="mt-5 flex items-start gap-2.5 rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-4 py-3 text-sm text-emerald-200"
            >
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-400" aria-hidden="true" />
              <span>{saveSuccess}</span>
            </div>
          ) : null}

          {saveError ? (
            <div
              role="alert"
              className="mt-5 flex items-start gap-2.5 rounded-lg border border-[#E50914]/40 bg-[#E50914]/10 px-4 py-3 text-sm text-red-200"
            >
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-[#E50914]" aria-hidden="true" />
              <span>{saveError}</span>
            </div>
          ) : null}

          {isEditing ? (
            <form onSubmit={handleSubmit} noValidate className="mt-6 space-y-5">
              <div>
                <label
                  htmlFor="profile-person-name"
                  className="mb-1.5 block text-sm font-medium text-[#E5E5E5]"
                >
                  Display Name
                </label>
                <input
                  id="profile-person-name"
                  name="personName"
                  type="text"
                  autoComplete="name"
                  value={personNameInput}
                  onChange={(event) => {
                    setPersonNameInput(event.target.value);
                    if (fieldError) {
                      setFieldError(null);
                    }
                  }}
                  placeholder="Enter your display name"
                  aria-invalid={Boolean(fieldError)}
                  aria-describedby={
                    fieldError ? 'profile-person-name-error' : 'profile-person-name-hint'
                  }
                  className={cn(
                    'h-11 w-full rounded-lg border bg-[#1A1A1A] px-3.5 text-sm text-white placeholder-[#737373] transition-colors focus:bg-[#202020] focus:outline-none',
                    fieldError
                      ? 'border-[#E50914] focus:border-[#E50914]'
                      : 'border-white/15 focus:border-white/40',
                  )}
                />
                {fieldError ? (
                  <p
                    id="profile-person-name-error"
                    className="mt-1.5 text-xs text-[#F87171]"
                  >
                    {fieldError}
                  </p>
                ) : (
                  <p
                    id="profile-person-name-hint"
                    className="mt-1.5 text-xs text-[#737373]"
                  >
                    Maximum 100 characters. Leave blank to clear your display name.
                  </p>
                )}
              </div>

              <div>
                <label
                  htmlFor="profile-email-readonly"
                  className="mb-1.5 flex items-center gap-1.5 text-sm font-medium text-[#E5E5E5]"
                >
                  <span>Email Address</span>
                  <Lock className="h-3.5 w-3.5 text-[#737373]" aria-hidden="true" />
                </label>
                <input
                  id="profile-email-readonly"
                  type="email"
                  value={user.email}
                  readOnly
                  disabled
                  aria-readonly="true"
                  className="h-11 w-full cursor-not-allowed rounded-lg border border-white/10 bg-[#141414] px-3.5 text-sm text-[#8C8C8C]"
                />
                <p className="mt-1.5 text-xs text-[#737373]">
                  Email address is read-only and cannot be modified.
                </p>
              </div>

              <div className="flex flex-wrap items-center justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={handleCancelEdit}
                  disabled={isSaving}
                  className="inline-flex h-10 items-center justify-center gap-1.5 rounded-lg border border-white/15 bg-[#1A1A1A] px-4 text-sm font-semibold text-white transition hover:bg-white/10 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  <X className="h-4 w-4" aria-hidden="true" />
                  <span>Cancel</span>
                </button>
                <button
                  type="submit"
                  disabled={isSaving}
                  className="inline-flex h-10 items-center justify-center gap-2 rounded-lg bg-[#E50914] px-5 text-sm font-semibold text-white transition hover:bg-[#F40612] disabled:cursor-not-allowed disabled:opacity-65"
                >
                  {isSaving ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                      <span>Saving...</span>
                    </>
                  ) : (
                    <>
                      <Save className="h-4 w-4" aria-hidden="true" />
                      <span>Save Changes</span>
                    </>
                  )}
                </button>
              </div>
            </form>
          ) : (
            <dl className="mt-6 divide-y divide-white/10">
              <div className="flex flex-col gap-1 py-4 sm:flex-row sm:items-center sm:justify-between">
                <dt className="flex items-center gap-2 text-sm font-medium text-[#B3B3B3]">
                  <UserIcon className="h-4 w-4 text-[#737373]" aria-hidden="true" />
                  <span>Display Name</span>
                </dt>
                <dd className="text-sm font-semibold text-white">
                  {displayName ?? (
                    <span className="font-normal italic text-[#737373]">Not set</span>
                  )}
                </dd>
              </div>

              <div className="flex flex-col gap-1 py-4 sm:flex-row sm:items-center sm:justify-between sm:gap-4">
                <dt className="flex shrink-0 items-center gap-2 text-sm font-medium text-[#B3B3B3]">
                  <Mail className="h-4 w-4 text-[#737373]" aria-hidden="true" />
                  <span>Email Address</span>
                </dt>
                <dd className="min-w-0 break-all text-sm font-semibold text-white sm:text-right">
                  {user.email}
                </dd>
              </div>

              <div className="flex flex-col gap-1 py-4 sm:flex-row sm:items-center sm:justify-between">
                <dt className="flex items-center gap-2 text-sm font-medium text-[#B3B3B3]">
                  <Calendar className="h-4 w-4 text-[#737373]" aria-hidden="true" />
                  <span>Member Since</span>
                </dt>
                <dd className="text-sm font-semibold text-white">
                  {formatMemberSince(user.createdAt)}
                </dd>
              </div>
            </dl>
          )}

          {isFetching && !isLoading ? (
            <p className="mt-4 text-xs text-[#737373]">Syncing latest profile data...</p>
          ) : null}
        </div>
      </div>
    </section>
  );
}
