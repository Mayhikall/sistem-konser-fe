import { useState, useEffect } from "react";
import { useContract } from "../../hooks/useContract";
import EventCard from "../../components/EventCard";

/**
 * Halaman Dashboard Admin.
 * Menampilkan ringkasan statistik dan daftar event yang dibuat.
 * Hanya dapat diakses oleh wallet Admin.
 */
export default function AdminDashboard({ account, role }) {
  const { getReadContract, getWriteContract } = useContract();
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(false);
  const [message, setMessage] = useState(null);

  // Cek akses role
  if (role !== "admin") {
    return (
      <div className="min-h-screen bg-blue-50 flex items-center justify-center">
        <div className="bg-white border border-blue-100 rounded-lg shadow-sm p-8 max-w-md text-center">
          <p className="text-slate-600">Halaman ini hanya dapat diakses oleh Admin.</p>
        </div>
      </div>
    );
  }

  const fetchEvents = async () => {
    setLoading(true);
    try {
      const contract = await getReadContract();
      const allEvents = await contract.getAllEvents();
      setEvents(allEvents);
    } catch (err) {
      console.error("Gagal mengambil data event:", err);
    }
    setLoading(false);
  };

  useEffect(() => {
    fetchEvents();
  }, []);

  // Hitung statistik
  const totalEvents = events.length;
  const totalTickets = events.reduce((sum, e) => sum + Number(e.maxSupply), 0);
  const totalSold = events.reduce((sum, e) => sum + Number(e.ticketsSold), 0);

  const handleActivate = async (eventId) => {
    setActionLoading(true);
    setMessage(null);
    try {
      const contract = await getWriteContract();
      const tx = await contract.setEventStatus(eventId, true);
      await tx.wait();
      setMessage({ type: "success", text: "Event berhasil diaktifkan." });
      await fetchEvents();
    } catch (err) {
      setMessage({ type: "error", text: "Gagal mengaktifkan event." });
    }
    setActionLoading(false);
  };

  const handleDeactivate = async (eventId) => {
    setActionLoading(true);
    setMessage(null);
    try {
      const contract = await getWriteContract();
      const tx = await contract.setEventStatus(eventId, false);
      await tx.wait();
      setMessage({ type: "success", text: "Event berhasil dinonaktifkan." });
      await fetchEvents();
    } catch (err) {
      setMessage({ type: "error", text: "Gagal menonaktifkan event." });
    }
    setActionLoading(false);
  };

  return (
    <div className="min-h-screen bg-blue-50">
      <div className="max-w-6xl mx-auto px-4 py-8">
        <h1 className="text-2xl font-bold text-slate-800 mb-6">Dashboard Admin</h1>

        {/* Ringkasan Statistik */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
          <div className="bg-white border border-blue-100 rounded-lg shadow-sm p-5">
            <p className="text-sm text-slate-500">Total Event</p>
            <p className="text-2xl font-bold text-slate-800">{totalEvents}</p>
          </div>
          <div className="bg-white border border-blue-100 rounded-lg shadow-sm p-5">
            <p className="text-sm text-slate-500">Total Tiket</p>
            <p className="text-2xl font-bold text-slate-800">{totalTickets}</p>
          </div>
          <div className="bg-white border border-blue-100 rounded-lg shadow-sm p-5">
            <p className="text-sm text-slate-500">Total Tiket Terjual</p>
            <p className="text-2xl font-bold text-slate-800">{totalSold}</p>
          </div>
        </div>

        {/* Pesan */}
        {message && (
          <div
            className={`mb-4 p-3 rounded-lg text-sm ${
              message.type === "success"
                ? "bg-green-50 border border-green-200 text-green-700"
                : "bg-red-50 border border-red-200 text-red-600"
            }`}
          >
            {message.text}
          </div>
        )}

        {/* Daftar Event */}
        <h2 className="text-lg font-semibold text-slate-800 mb-4">Daftar Event</h2>

        {loading ? (
          <div className="text-center py-12 text-slate-500">Memuat data event...</div>
        ) : events.length === 0 ? (
          <div className="text-center py-12 text-slate-500">Belum ada event yang dibuat.</div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {events.map((event, index) => (
              <EventCard
                key={index}
                event={event}
                showActions={true}
                onActivate={handleActivate}
                onDeactivate={handleDeactivate}
                actionLoading={actionLoading}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
