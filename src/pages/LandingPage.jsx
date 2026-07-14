import { useState } from "react";
import LoadingButton from "../components/LoadingButton";

/**
 * Halaman Landing Page.
 * Ditampilkan sebelum wallet terhubung.
 * Redirect ditangani oleh App.jsx via useEffect setelah wallet connect berhasil.
 */
export default function LandingPage({ onConnect }) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [result, setResult] = useState(null);

  const handleConnect = async () => {
    setLoading(true);
    setError(null);
    setResult(null);

    const res = await onConnect();

    if (res) {
      setResult(res);
      // Redirect ditangani oleh useEffect di App.jsx
    } else {
      setError("Gagal menghubungkan wallet. Pastikan MetaMask terpasang dan coba lagi.");
    }

    setLoading(false);
  };

  return (
    <div className="min-h-screen bg-blue-50 flex items-center justify-center px-4">
      <div className="max-w-xl w-full bg-white border border-blue-100 rounded-lg shadow-sm p-8">
        {/* Judul */}
        <h1 className="text-3xl font-bold text-slate-800 text-center mb-2">
          Concert Ticket
        </h1>
        <p className="text-slate-500 text-center mb-6">
          SISTEM TIKET KONSER MENGGUNAKAN SMART CONTRACT DAN NON-FUNGIBLE TOKEN BERBASIS BLOCKCHAIN LAYER-2 BASE
        </p>

        {/* Tombol Connect Wallet */}
        <LoadingButton
          onClick={handleConnect}
          loading={loading}
          loadingText="Menghubungkan..."
          className="w-full"
        >
          Connect Wallet
        </LoadingButton>

        {/* Pesan Error */}
        {error && (
          <div className="mt-4 p-3 bg-red-50 border border-red-200 rounded-lg text-sm text-red-600">
            {error}
          </div>
        )}

        {/* Info Setelah Connect */}
        {result && (
          <div className="mt-4 p-3 bg-green-50 border border-green-200 rounded-lg text-sm text-green-700">
            <p><span className="font-medium">Wallet:</span> {result.address}</p>
            <p>
              <span className="font-medium">Role:</span>{" "}
              {result.role === "admin" && "Admin"}
              {result.role === "user" && "User"}
              {result.role === "gate" && "Gate Staff"}
            </p>
            <p className="text-xs mt-1 text-green-600">Mengalihkan ke halaman...</p>
          </div>
        )}
      </div>
    </div>
  );
}
