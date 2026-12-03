import { useTheme } from '../context/useAppContexts';
import { CitizenNavbar } from '../components/navigation/CitizenNavbar';
import { MobileBottomNav } from '../components/navigation/MobileBottomNav';

export function CitizenLayout({ children }) {
  const { isDark } = useTheme();

  return (
    <div className={`pg ${isDark ? 'dark' : ''}`}>
      <CitizenNavbar />
      <main className="w" style={{ flex: 1 }}>
        {children}
      </main>
      <MobileBottomNav />
    </div>
  );
}
