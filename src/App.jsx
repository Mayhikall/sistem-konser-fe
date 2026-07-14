import { BrowserRouter, Routes, Route, Navigate, useNavigate } from "react-router-dom";
import { useEffect } from "react";
import { useWallet } from "./hooks/useWallet";
import Navbar from "./components/Navbar";
import LandingPage from "./pages/LandingPage";
import AdminDashboard from "./pages/admin/AdminDashboard";
import CreateEvent from "./pages/admin/CreateEvent";
import EventList from "./pages/user/EventList";
import EventDetail from "./pages/user/EventDetail";
import MyTickets from "./pages/user/MyTickets";
import GateDashboard from "./pages/gate/GateDashboard";

/**
 * Komponen inner yang mengatur routing dan redirect.
 * Dipisah dari App agar bisa menggunakan useNavigate()
 * (useNavigate hanya bisa dipakai di dalam BrowserRouter).
 */
function AppContent() {
  const { account, role, connectWallet, disconnectWallet } = useWallet();
  const navigate = useNavigate();

  // Redirect otomatis ke halaman role setelah wallet terhubung
  useEffect(() => {
    if (account && role) {
      if (role === "admin") navigate("/admin", { replace: true });
      else if (role === "gate") navigate("/gate/validate", { replace: true });
      else navigate("/events", { replace: true });
    }
  }, [account, role]);

  // Tentukan halaman default berdasarkan role
  const getDefaultPath = () => {
    if (role === "admin") return "/admin";
    if (role === "gate") return "/gate/validate";
    return "/events";
  };

  return (
    <>
      {/* Navbar hanya ditampilkan setelah wallet terhubung */}
      {account && (
        <Navbar account={account} role={role} onDisconnect={disconnectWallet} />
      )}

      <Routes>
        {/* Landing Page - hanya jika belum connect */}
        <Route
          path="/"
          element={
            account
              ? <Navigate to={getDefaultPath()} replace />
              : <LandingPage onConnect={connectWallet} />
          }
        />

        {/* Halaman Admin */}
        <Route
          path="/admin"
          element={
            !account
              ? <Navigate to="/" replace />
              : <AdminDashboard account={account} role={role} />
          }
        />
        <Route
          path="/admin/create-event"
          element={
            !account
              ? <Navigate to="/" replace />
              : <CreateEvent account={account} role={role} />
          }
        />

        {/* Halaman User */}
        <Route
          path="/events"
          element={!account ? <Navigate to="/" replace /> : <EventList />}
        />
        <Route
          path="/events/:eventId"
          element={!account ? <Navigate to="/" replace /> : <EventDetail account={account} />}
        />
        <Route
          path="/my-tickets"
          element={!account ? <Navigate to="/" replace /> : <MyTickets account={account} />}
        />

        {/* Halaman Gate Staff */}
        <Route
          path="/gate/validate"
          element={
            !account
              ? <Navigate to="/" replace />
              : <GateDashboard account={account} role={role} />
          }
        />

        {/* Fallback */}
        <Route
          path="*"
          element={account ? <Navigate to={getDefaultPath()} replace /> : <Navigate to="/" replace />}
        />
      </Routes>
    </>
  );
}

/**
 * Komponen utama - satu BrowserRouter untuk seluruh aplikasi.
 */
export default function App() {
  return (
    <BrowserRouter>
      <AppContent />
    </BrowserRouter>
  );
}
