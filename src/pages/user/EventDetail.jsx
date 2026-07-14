import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useContract } from "../../hooks/useContract";
import { formatEth, formatDate } from "../../utils/format";
import { ipfsToHttp } from "../../utils/ipfs";
import LoadingButton from "../../components/LoadingButton";

/**
 * Halaman Detail Konser.
 * Menampilkan detail event dan tombol Beli Tiket.
 */
export default function EventDetail({ account }) {
  const { eventId } = useParams();
  const navigate = useNavigate();
  const { getReadContract, getWriteContract } = useContract();

  const [event, setEvent] = useState(null);
  const [loading, setLoading] = useState(true);
  const [hasBought, setHasBought] = useState(false);
  const [buying, setBuying] = useState(false);
  const [message, setMessage] = useState(null);
  const [fetchError, setFetchError] = useState(null);

  useEffect(() => {
    const fetchEvent = async () => {
      setFetchError(null);
      try {
        const id = parseInt(eventId, 10);
        if (isNaN(id) || id < 1) {
          setFetchError("Event ID tidak valid.");
          setLoading(false);
          return;
        }

        const contract = await getReadContract();

        // Gunakan getAllEvents + filter untuk menghindari bug decode tuple
        // pada ethers.js v6 + Vite saat memanggil getEvent() secara langsung
        const allEvents = await contract.getAllEvents();
        const ev = allEvents.find((e) => Number(e.eventId) === id);

        if (!ev) {
          setFetchError("Event tidak ditemukan.");
          setLoading(false);
          return;
        }

        setEvent(ev);

        if (account) {
          const bought = await contract.hasUserBoughtTicket(id, account);
          setHasBought(bought);
        }
      } catch (err) {
        console.error("[EventDetail] ERROR:", err);
        setFetchError(
          "Gagal memuat detail event: " +
            (err.reason || err.message || "Error tidak diketahui")
        );
      }
      setLoading(false);
    };
    fetchEvent();
  }, [eventId, account]);



  const handleBuy = async () => {
    setBuying(true);
    setMessage(null);
    try {
      const id = parseInt(eventId, 10);
      const contract = await getWriteContract();
      const tx = await contract.buyTicket(id, {
        value: event.ticketPrice,
      });
      await tx.wait();
      setMessage({ type: "success", text: "Tiket berhasil dibeli dan telah masuk ke wallet Anda." });
      setTimeout(() => navigate("/my-tickets"), 2000);
    } catch (err) {
      console.error("Gagal membeli tiket:", err);
      setMessage({ type: "error", text: "Gagal membeli tiket. Silakan coba lagi." });
    }
    setBuying(false);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-blue-50 flex items-center justify-center">
        <p className="text-slate-500">Memuat detail konser...</p>
      </div>
    );
  }

  if (fetchError || !event) {
    return (
      <div className="min-h-screen bg-blue-50 flex items-center justify-center">
        <div className="bg-white border border-red-100 rounded-lg shadow-sm p-6 max-w-md text-center">
          <p className="text-red-600 text-sm">
            {fetchError || "Event tidak ditemukan."}
          </p>
        </div>
      </div>
    );
  }

  const remaining = Number(event.maxSupply) - Number(event.ticketsSold);
  const isDisabled = !event.isActive || remaining <= 0 || hasBought;

  return (
    <div className="min-h-screen bg-blue-50">
      <div className="max-w-3xl mx-auto px-4 py-8">
        <div className="bg-white border border-blue-100 rounded-lg shadow-sm overflow-hidden">
          {/* Gambar Event */}
          <div className="w-full h-64 bg-slate-100">
            {event.eventImageUri ? (
              <img src={ipfsToHttp(event.eventImageUri)} alt={event.eventName} className="w-full h-full object-cover" />
            ) : (
              <div className="w-full h-full flex items-center justify-center text-slate-400">Tidak ada gambar</div>
            )}
          </div>

          <div className="p-6">
            {/* Header */}
            <div className="flex items-center justify-between mb-4">
              <h1 className="text-2xl font-bold text-slate-800">{event.eventName}</h1>
              <span className={`text-xs font-medium px-3 py-1 rounded-full ${event.isActive ? "bg-blue-100 text-blue-700" : "bg-red-100 text-red-700"}`}>
                {event.isActive ? "Active" : "Inactive"}
              </span>
            </div>

            <p className="text-slate-600 mb-6">{event.description}</p>

            {/* Detail */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-6">
              <div className="bg-blue-50 p-3 rounded-lg">
                <p className="text-xs text-slate-500">Tanggal</p>
                <p className="text-sm font-medium text-slate-800">{formatDate(event.eventDate)}</p>
              </div>
              <div className="bg-blue-50 p-3 rounded-lg">
                <p className="text-xs text-slate-500">Lokasi</p>
                <p className="text-sm font-medium text-slate-800">{event.location}</p>
              </div>
              <div className="bg-blue-50 p-3 rounded-lg">
                <p className="text-xs text-slate-500">Harga Tiket</p>
                <p className="text-sm font-medium text-slate-800">{formatEth(event.ticketPrice)} ETH</p>
              </div>
              <div className="bg-blue-50 p-3 rounded-lg">
                <p className="text-xs text-slate-500">Jumlah Tiket</p>
                <p className="text-sm font-medium text-slate-800">{Number(event.maxSupply)}</p>
              </div>
              <div className="bg-blue-50 p-3 rounded-lg">
                <p className="text-xs text-slate-500">Tiket Terjual</p>
                <p className="text-sm font-medium text-slate-800">{Number(event.ticketsSold)}</p>
              </div>
              <div className="bg-blue-50 p-3 rounded-lg">
                <p className="text-xs text-slate-500">Sisa Tiket</p>
                <p className="text-sm font-medium text-slate-800">{remaining}</p>
              </div>
            </div>

            {/* Status pembelian */}
            {hasBought && (
              <div className="mb-4 p-3 bg-blue-50 border border-blue-200 rounded-lg text-sm text-blue-700">
                Anda sudah membeli tiket untuk event ini.
              </div>
            )}

            {/* Pesan */}
            {message && (
              <div className={`mb-4 p-3 rounded-lg text-sm ${message.type === "success" ? "bg-green-50 border border-green-200 text-green-700" : "bg-red-50 border border-red-200 text-red-600"}`}>
                {message.text}
              </div>
            )}

            {/* Tombol Beli */}
            <LoadingButton onClick={handleBuy} loading={buying} disabled={isDisabled} loadingText="Memproses pembelian..." className="w-full">
              {hasBought ? "Sudah Dibeli" : remaining <= 0 ? "Tiket Habis" : !event.isActive ? "Event Tidak Aktif" : "Beli Tiket"}
            </LoadingButton>
          </div>
        </div>
      </div>
    </div>
  );
}
