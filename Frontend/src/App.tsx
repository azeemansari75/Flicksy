import { AppUiProvider } from './context/AppUiContext';
import { AppRouter } from './routes/AppRouter';

export function App() {
  return (
    <AppUiProvider>
      <AppRouter />
    </AppUiProvider>
  );
}

export default App;
