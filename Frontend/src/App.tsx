import { AppUiProvider } from './context/AppUiContext';
import { AuthProvider } from './context/AuthContext';
import { AppRouter } from './routes/AppRouter';

export function App() {
  return (
    <AuthProvider>
      <AppUiProvider>
        <AppRouter />
      </AppUiProvider>
    </AuthProvider>
  );
}

export default App;
