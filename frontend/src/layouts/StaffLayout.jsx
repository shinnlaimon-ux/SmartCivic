import { useTheme } from '../context/useAppContexts';
import { PortalSwitcher } from '../components/navigation/PortalSwitcher';
import { StaffSidebar } from '../components/navigation/StaffSidebar';
import { StaffTopbar } from '../components/navigation/StaffTopbar';

export function StaffLayout({ children }) {
  const { isDark } = useTheme();

  return (
    <div className={`pg ${isDark ? 'dark' : ''}`}>
      <PortalSwitcher />
      <div className="sbw">
        <StaffSidebar />
        <div>
          <StaffTopbar />
          <main className="w">{children}</main>
        </div>
      </div>
    </div>
  );
}
