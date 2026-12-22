import LoginPage from "./pages/login.page";
import { Toaster } from 'react-hot-toast';
import { useAuth } from "./hooks/useAuth";
import SettingsPage from "./pages/settings.page";
import { Loading } from "./components/ui/loading";
import DashboardPage from "./pages/dashboard.page";
import AppLayout from "./components/layout/app.layout";
import { BrowserRouter, Navigate, Outlet, Route, Routes } from 'react-router-dom';

function ProtectedRoute() {
  const { is_loading, user } = useAuth();

  if (is_loading) return <Loading />;
  if (!user) return <Navigate to="/login" replace />;

  return <Outlet />;
}

function App() {
  return (
    <>
      <BrowserRouter>
        <Routes>
          {/* Public routes */}
          <Route path='/login' element={<LoginPage />} />

          <Route element={<ProtectedRoute />}>
            <Route element={<AppLayout />}>
              <Route index element={<Navigate to={'/dashboard'} replace />} />
              <Route path='/dashboard' element={<DashboardPage />} />
              <Route path='/settings' element={<SettingsPage />} />
            </Route>
          </Route>
        </Routes>
      </BrowserRouter>
      <Toaster
        position="bottom-right"
        reverseOrder={true}
        toastOptions={{
          style: {
            backgroundColor: "var(--color-card)",
            color: "var(--color-card-foreground)"
          }
        }}
      />
    </>
  )
}

export default App;