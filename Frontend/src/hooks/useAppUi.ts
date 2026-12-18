import { useContext } from 'react';
import { AppUiContext, type AppUiContextValue } from '../context/appUiContextValue';

export function useAppUi(): AppUiContextValue {
  const context = useContext(AppUiContext);
  if (!context) {
    throw new Error('useAppUi must be used within an AppUiProvider.');
  }
  return context;
}
