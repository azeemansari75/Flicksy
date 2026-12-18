import { motion } from 'framer-motion';
import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { ROUTE_PATHS } from '../../routes/routePaths';
import { PageHeader } from './PageHeader';

interface PlaceholderFeatureItem {
  label: string;
  detail: string;
}

interface PlaceholderPageShellProps {
  eyebrow: string;
  title: string;
  description: string;
  icon: ReactNode;
  routeLabel: string;
  plannedFeatures: PlaceholderFeatureItem[];
  primaryAction?: { label: string; to: string };
}

export function PlaceholderPageShell({
  eyebrow,
  title,
  description,
  icon,
  routeLabel,
  plannedFeatures,
  primaryAction,
}: PlaceholderPageShellProps) {
  return (
    <section className="mx-auto w-full max-w-7xl px-4 py-10 sm:px-6 lg:px-8 lg:py-14">
      <PageHeader
        eyebrow={eyebrow}
        title={title}
        description={description}
        actions={
          <>
            {primaryAction ? (
              <Link
                to={primaryAction.to}
                className="inline-flex items-center justify-center rounded-md bg-[#E50914] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#F40612]"
              >
                {primaryAction.label}
              </Link>
            ) : null}
            <Link
              to={ROUTE_PATHS.HOME}
              className="inline-flex items-center justify-center rounded-md border border-[#2E2E2E] bg-[#1F1F1F] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#2A2A2A]"
            >
              Back to Home
            </Link>
          </>
        }
      />

      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.3, delay: 0.05, ease: 'easeOut' }}
        className="mt-8 grid gap-6 lg:grid-cols-3"
      >
        <div className="rounded-xl border border-[#2E2E2E] bg-[#1F1F1F] p-6 lg:col-span-1">
          <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-[#E50914]/15 text-[#E50914]">
            {icon}
          </div>
          <h2 className="mt-4 text-lg font-semibold text-white">Route Ready</h2>
          <p className="mt-1 text-sm text-[#B3B3B3]">
            Mounted cleanly at{' '}
            <code className="rounded bg-[#141414] px-2 py-0.5 text-xs text-white">
              {routeLabel}
            </code>{' '}
            inside the shared <code className="text-xs text-white">MainLayout</code> shell.
          </p>
        </div>

        <div className="rounded-xl border border-[#2E2E2E] bg-[#1F1F1F] p-6 lg:col-span-2">
          <h2 className="text-lg font-semibold text-white">Foundation Scope</h2>
          <ul className="mt-4 grid gap-3 sm:grid-cols-2">
            {plannedFeatures.map((item) => (
              <li
                key={item.label}
                className="rounded-lg border border-[#2E2E2E] bg-[#141414] p-4"
              >
                <p className="text-sm font-semibold text-white">{item.label}</p>
                <p className="mt-1 text-xs leading-relaxed text-[#B3B3B3]">{item.detail}</p>
              </li>
            ))}
          </ul>
        </div>
      </motion.div>
    </section>
  );
}
