import { Link, useLocation } from "react-router-dom";
import { shortenAddress } from "../utils/format";

/**
 * Komponen Navbar yang menampilkan menu berdasarkan role pengguna.
 * - Admin: Dashboard Admin, Buat Event
 * - User: Daftar Konser, Tiket Saya
 * - Gate Staff: Validasi Tiket
 */
export default function Navbar({ account, role, onDisconnect }) {
  const location = useLocation();

  // Tentukan menu berdasarkan role
  const getMenuItems = () => {
    switch (role) {
      case "admin":
        return [
          { label: "Dashboard Admin", path: "/admin" },
          { label: "Buat Event", path: "/admin/create-event" },
        ];
      case "user":
        return [
          { label: "Daftar Konser", path: "/events" },
          { label: "Tiket Saya", path: "/my-tickets" },
        ];
      case "gate":
        return [
          { label: "Validasi Tiket", path: "/gate/validate" },
        ];
      default:
        return [];
    }
  };

  const menuItems = getMenuItems();

  return (
    <nav className="bg-blue-700 text-white shadow-md">
      <div className="max-w-6xl mx-auto px-4 py-3 flex items-center justify-between">
        {/* Logo / Nama Aplikasi */}
        <div className="font-bold text-lg">Concert Ticket</div>

        {/* Menu Navigasi */}
        <div className="flex items-center gap-4">
          {menuItems.map((item) => (
            <Link
              key={item.path}
              to={item.path}
              className={`text-sm hover:text-blue-200 transition-colors ${
                location.pathname === item.path ? "font-semibold underline underline-offset-4" : ""
              }`}
            >
              {item.label}
            </Link>
          ))}

          {/* Wallet Address & Disconnect */}
          {account && (
            <div className="flex items-center gap-3 ml-4 pl-4 border-l border-blue-500">
              <span className="text-sm font-mono bg-blue-800 px-3 py-1 rounded">
                {shortenAddress(account)}
              </span>
              <button
                onClick={onDisconnect}
                className="text-xs bg-blue-800 hover:bg-blue-900 px-3 py-1 rounded transition-colors"
              >
                Disconnect
              </button>
            </div>
          )}
        </div>
      </div>
    </nav>
  );
}
