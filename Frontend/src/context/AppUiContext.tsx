import { useCallback, useMemo, useState, type ReactNode } from 'react';
import { AppUiContext, type AppUiContextValue } from './appUiContextValue';

interface AppUiProviderProps {
  children: ReactNode;
}

export function AppUiProvider({ children }: AppUiProviderProps) {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const openMobileMenu = useCallback(() => setIsMobileMenuOpen(true), []);
  const closeMobileMenu = useCallback(() => setIsMobileMenuOpen(false), []);
  const toggleMobileMenu = useCallback(
    () => setIsMobileMenuOpen((prev) => !prev),
    [],
  );

  const value = useMemo<AppUiContextValue>(
    () => ({
      isMobileMenuOpen,
      openMobileMenu,
      closeMobileMenu,
      toggleMobileMenu,
    }),
    [isMobileMenuOpen, openMobileMenu, closeMobileMenu, toggleMobileMenu],
  );

  return <AppUiContext.Provider value={value}>{children}</AppUiContext.Provider>;
}
