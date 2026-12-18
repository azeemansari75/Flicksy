import { createContext } from 'react';

export interface AppUiContextValue {
  isMobileMenuOpen: boolean;
  openMobileMenu: () => void;
  closeMobileMenu: () => void;
  toggleMobileMenu: () => void;
}

export const AppUiContext = createContext<AppUiContextValue | undefined>(undefined);
