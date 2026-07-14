import { useState, useEffect } from "react";
import { useContract } from "../../hooks/useContract";
import EventCard from "../../components/EventCard";

/**
 * Halaman Daftar Konser untuk User.
 */
export default function EventList() {
  const { getReadContract } = useContract();
  const [events, setEvents] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchEvents = async () => {
      try {
        const contract = await getReadContract();
        const allEvents = await contract.getAllEvents();
        setEvents(allEvents);
      } catch (err) {
        console.error("Gagal mengambil data event:", err);
      }
      setLoading(false);
    };
    fetchEvents();
  }, []);

  return (
    <div className="min-h-screen bg-blue-50">
      <div className="max-w-6xl mx-auto px-4 py-8">
        <h1 className="text-2xl font-bold text-slate-800 mb-6">Daftar Konser</h1>
        {loading ? (
          <div className="text-center py-12 text-slate-500">Memuat data konser...</div>
        ) : events.length === 0 ? (
          <div className="text-center py-12 text-slate-500">Belum ada konser yang tersedia.</div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {events.map((event, index) => (
              <EventCard key={index} event={event} showActions={false} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
