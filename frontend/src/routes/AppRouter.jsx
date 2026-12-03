import { Card } from '../components/common/Card';
import { useAuth, useData, useTheme } from '../context/useAppContexts';
import { useTranslation } from '../hooks/useTranslation';
import { CitizenLayout } from '../layouts/CitizenLayout';
import { StaffLayout } from '../layouts/StaffLayout';
import { LoginPage } from '../pages/LoginPage';
import { PublicHomePage } from '../pages/PublicHomePage';
import { RegisterAccountPage } from '../pages/RegisterAccountPage';
import { AnnouncementsPage } from '../pages/citizen/AnnouncementsPage';
import { CitizenHomePage } from '../pages/citizen/CitizenHomePage';
import { CitizenProfilePage } from '../pages/citizen/CitizenProfilePage';
import { FaqPage } from '../pages/citizen/FaqPage';
import { MyComplaintsPage } from '../pages/citizen/MyComplaintsPage';
import { RegisterComplaintPage } from '../pages/citizen/RegisterComplaintPage';
import { RequestDetailsPage } from '../pages/citizen/RequestDetailsPage';
import { StaffAnnouncementsPage } from '../pages/staff/StaffAnnouncementsPage';
import { StaffComplaintsPage } from '../pages/staff/StaffComplaintsPage';
import { StaffDashboardPage } from '../pages/staff/StaffDashboardPage';
import { StaffProfilePage } from '../pages/staff/StaffProfilePage';
import { matchPath, useLocation } from './routerHooks';

export function AppRouter() {
  const { pathname } = useLocation();
  const { loading, error } = useData();
  const { authLoading, isAuthenticated, role } = useAuth();
  const { isDark } = useTheme();
  const { t } = useTranslation();

  if (loading || authLoading) {
    return (
      <div className={`pg ${isDark ? 'dark' : ''}`}>
        <main className="w">
          <Card>
            <p>{t('common.loading')}</p>
          </Card>
        </main>
      </div>
    );
  }

  if (error) {
    return (
      <div className={`pg ${isDark ? 'dark' : ''}`}>
        <main className="w">
          <Card>
            <h2>Backend Connection Error</h2>
            <p className="err">{error}</p>
            <p>
              Make sure the FastAPI server is running on{' '}
              <code>http://127.0.0.1:8000</code>.
            </p>
          </Card>
        </main>
      </div>
    );
  }

  // Public Auth Routes
  if (matchPath('/login', pathname)) {
    return <LoginPage />;
  }

  if (matchPath('/signup', pathname) || matchPath('/register-account', pathname)) {
    return <RegisterAccountPage />;
  }

  // Public Info Routes (accessible both signed-out and signed-in)
  if (matchPath('/faq', pathname) || matchPath('/citizen/faq', pathname)) {
    if (role === 'staff') {
      return (
        <StaffLayout>
          <StaffDashboardPage />
        </StaffLayout>
      );
    }
    return (
      <CitizenLayout>
        <FaqPage />
      </CitizenLayout>
    );
  }

  if (
    matchPath('/announcements', pathname) ||
    matchPath('/citizen/announcements', pathname)
  ) {
    if (role === 'staff') {
      return (
        <StaffLayout>
          <StaffAnnouncementsPage />
        </StaffLayout>
      );
    }
    return (
      <CitizenLayout>
        <AnnouncementsPage />
      </CitizenLayout>
    );
  }

  // Default Home Route
  if (matchPath('/', pathname) || matchPath('/citizen', pathname)) {
    if (!isAuthenticated) {
      return (
        <CitizenLayout>
          <PublicHomePage />
        </CitizenLayout>
      );
    }
    if (role === 'staff') {
      return (
        <StaffLayout>
          <StaffDashboardPage />
        </StaffLayout>
      );
    }
    return (
      <CitizenLayout>
        <CitizenHomePage />
      </CitizenLayout>
    );
  }

  // Staff Protected Routes
  if (pathname.startsWith('/staff')) {
    if (!isAuthenticated || role !== 'staff') {
      return <LoginPage />;
    }
    if (matchPath('/staff/complaints', pathname)) {
      return (
        <StaffLayout>
          <StaffComplaintsPage />
        </StaffLayout>
      );
    }
    if (matchPath('/staff/announcements', pathname)) {
      return (
        <StaffLayout>
          <StaffAnnouncementsPage />
        </StaffLayout>
      );
    }
    if (matchPath('/staff/profile', pathname)) {
      return (
        <StaffLayout>
          <StaffProfilePage />
        </StaffLayout>
      );
    }
    return (
      <StaffLayout>
        <StaffDashboardPage />
      </StaffLayout>
    );
  }

  // Citizen Protected Routes
  if (!isAuthenticated || role !== 'citizen') {
    if (isAuthenticated && role === 'staff') {
      return (
        <StaffLayout>
          <StaffDashboardPage />
        </StaffLayout>
      );
    }
    return <LoginPage />;
  }

  const detailMatch =
    matchPath('/complaints/:id', pathname) ||
    matchPath('/citizen/complaints/:id', pathname);
  if (detailMatch) {
    return (
      <CitizenLayout>
        <RequestDetailsPage id={detailMatch.id} />
      </CitizenLayout>
    );
  }

  if (matchPath('/register', pathname) || matchPath('/citizen/register', pathname)) {
    return (
      <CitizenLayout>
        <RegisterComplaintPage />
      </CitizenLayout>
    );
  }

  if (
    matchPath('/complaints', pathname) ||
    matchPath('/citizen/complaints', pathname)
  ) {
    return (
      <CitizenLayout>
        <MyComplaintsPage />
      </CitizenLayout>
    );
  }

  if (matchPath('/profile', pathname) || matchPath('/citizen/profile', pathname)) {
    return (
      <CitizenLayout>
        <CitizenProfilePage />
      </CitizenLayout>
    );
  }

  return (
    <CitizenLayout>
      <CitizenHomePage />
    </CitizenLayout>
  );
}
