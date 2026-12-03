import { AuthProvider } from './context/AuthContext';
import { DataProvider } from './context/DataContext';
import { LanguageProvider } from './context/LanguageContext';
import { ThemeProvider } from './context/ThemeContext';
import { AppRouter } from './routes/AppRouter';
import { RouterProvider } from './routes/router';

export default function App() {
  return (
    <ThemeProvider>
      <LanguageProvider>
        <DataProvider>
          <AuthProvider>
            <RouterProvider>
              <AppRouter />
            </RouterProvider>
          </AuthProvider>
        </DataProvider>
      </LanguageProvider>
    </ThemeProvider>
  );
}
