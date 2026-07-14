import { useState } from "react";
import { useContract } from "../../hooks/useContract";
import { formatDate, shortenAddress } from "../../utils/format";
import LoadingButton from "../../components/LoadingButton";

/**
 * Halaman Validasi Tiket untuk Gate Staff.
 * Gate Staff memasukkan Token ID, sistem menampilkan detail tiket,
 * dan Gate Staff dapat memvalidasi tiket jika memiliki akses.
 */
export default function GateDashboard({ account, role }) {
  const { getReadContract, getWriteContract } = useContract();

  const [tokenIdInput, setTokenIdInput] = useState("");
  const [ticketData, setTicketData] = useState(null);
  const [eventData, setEventData] = useState(null);
  const [isStaffForEvent, setIsStaffForEvent] = useState(false);
  const [checking, setChecking] = useState(false);
  const [validating, setValidating] = useState(false);
  const [message, setMessage] = useState(null);

  if (role !== "gate") {
    return (
      <div className="min-h-screen bg-blue-50 flex items-center justify-center">
        <div className="bg-white border border-blue-100 rounded-lg shadow-sm p-8 max-w-md text-center">
          <p className="text-slate-600">Halaman ini hanya dapat diakses oleh Gate Staff.</p>
        </div>
      </div>
    );
  }

  const handleCheck = async () => {
    setChecking(true);
    setMessage(null);
    setTicketData(null);
    setEventData(null);
    setIsStaffForEvent(false);

    try {
      const tokenId = parseInt(tokenIdInput);
      const contract = await getReadContract();

      // getTicketDetail mengembalikan tuple - gunakan field mapping individual
      // untuk menghindari bug decode tuple ethers.js v6 + Vite
      const eventId = await contract.ticketToEvent(tokenId);
      const owner = await contract.ownerOf(tokenId);
      const used = await contract.isUsed(tokenId);
      const uri = await contract.tokenURI(tokenId);
      const isLocked = await contract.locked(tokenId);

      const evId = Number(eventId);

      // Gunakan getAllEvents + filter untuk menghindari bug decode tuple getEvent()
      const allEvents = await contract.getAllEvents();
      const ev = allEvents.find((e) => Number(e.eventId) === evId);

      if (!ev) {
        setMessage({ type: "error", text: "Event untuk tiket ini tidak ditemukan." });
        setChecking(false);
        return;
      }

      const staffCheck = await contract.isGateStaffForEvent(evId, account);

      setTicketData({
        tokenId,
        eventId: evId,
        owner,
        used,
        isLocked,
        uri,
      });
      setEventData(ev);
      setIsStaffForEvent(staffCheck);
    } catch (err) {
      console.error("Gagal mengecek tiket:", err);
      setMessage({
        type: "error",
        text: "Gagal mengecek tiket: " + (err.reason || err.message || "Pastikan Token ID valid."),
      });
    }
    setChecking(false);
  };

  const handleValidate = async () => {
    setValidating(true);
    setMessage(null);
    try {
      const contract = await getWriteContract();
      const tx = await contract.validateTicket(ticketData.tokenId);
      await tx.wait();
      setMessage({ type: "success", text: "Tiket berhasil divalidasi." });
      // Refresh status used tiket
      const readContract = await getReadContract();
      const used = await readContract.isUsed(ticketData.tokenId);
      setTicketData((prev) => ({ ...prev, used }));
    } catch (err) {
      console.error("Gagal memvalidasi tiket:", err);
      setMessage({ type: "error", text: "Gagal memvalidasi tiket." });
    }
    setValidating(false);
  };


  return (
    <div className="min-h-screen bg-blue-50">
      <div className="max-w-2xl mx-auto px-4 py-8">
        <h1 className="text-2xl font-bold text-slate-800 mb-6">Validasi Tiket</h1>

        {/* Input Token ID */}
        <div className="bg-white border border-blue-100 rounded-lg shadow-sm p-6 mb-6">
          <label className="block text-sm font-medium text-slate-700 mb-2">Token ID</label>
          <div className="flex gap-3">
            <input
              type="number"
              min="0"
              value={tokenIdInput}
              onChange={(e) => setTokenIdInput(e.target.value)}
              className="flex-1 px-3 py-2 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              placeholder="Masukkan Token ID"
            />
            <LoadingButton onClick={handleCheck} loading={checking} loadingText="Mengecek..." disabled={!tokenIdInput}>
              Cek Tiket
            </LoadingButton>
          </div>
        </div>

        {/* Pesan */}
        {message && (
          <div className={`mb-6 p-3 rounded-lg text-sm ${message.type === "success" ? "bg-green-50 border border-green-200 text-green-700" : "bg-red-50 border border-red-200 text-red-600"}`}>
            {message.text}
          </div>
        )}

        {/* Detail Tiket */}
        {ticketData && eventData && (
          <div className="bg-white border border-blue-100 rounded-lg shadow-sm p-6">
            <h2 className="text-lg font-semibold text-slate-800 mb-4">Detail Tiket</h2>

            <div className="space-y-3 text-sm">
              <div className="flex justify-between py-2 border-b border-slate-100">
                <span className="text-slate-500">Token ID</span>
                <span className="font-semibold text-slate-800">#{ticketData.tokenId}</span>
              </div>
              <div className="flex justify-between py-2 border-b border-slate-100">
                <span className="text-slate-500">Nama Event</span>
                <span className="font-medium text-slate-800">{eventData.eventName}</span>
              </div>
              <div className="flex justify-between py-2 border-b border-slate-100">
                <span className="text-slate-500">Tanggal Event</span>
                <span className="text-slate-800">{formatDate(eventData.eventDate)}</span>
              </div>
              <div className="flex justify-between py-2 border-b border-slate-100">
                <span className="text-slate-500">Lokasi</span>
                <span className="text-slate-800">{eventData.location}</span>
              </div>
              <div className="flex justify-between py-2 border-b border-slate-100">
                <span className="text-slate-500">Pemilik Tiket</span>
                <span className="font-mono text-xs text-slate-800">{shortenAddress(ticketData.owner)}</span>
              </div>
              <div className="flex justify-between py-2 border-b border-slate-100">
                <span className="text-slate-500">Status Tiket</span>
                <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${ticketData.used ? "bg-red-100 text-red-700" : "bg-green-100 text-green-700"}`}>
                  {ticketData.used ? "Used" : "Unused"}
                </span>
              </div>
              <div className="flex justify-between py-2 border-b border-slate-100">
                <span className="text-slate-500">Soulbound</span>
                <span className="px-2 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-700">
                  {ticketData.isLocked ? "Locked" : "Unlocked"}
                </span>
              </div>
              <div className="flex justify-between py-2 border-b border-slate-100">
                <span className="text-slate-500">Akses Gate Staff</span>
                <span className={`text-xs ${isStaffForEvent ? "text-green-600" : "text-red-600"}`}>
                  {isStaffForEvent
                    ? "Wallet ini terdaftar sebagai Gate Staff untuk event ini"
                    : "Wallet ini tidak memiliki akses validasi untuk event ini"}
                </span>
              </div>
            </div>

            {/* Tombol Validasi */}
            <div className="mt-6">
              {ticketData.used ? (
                <div className="p-3 bg-red-50 border border-red-200 rounded-lg text-sm text-red-600 text-center">
                  Tiket sudah digunakan.
                </div>
              ) : !isStaffForEvent ? (
                <div className="p-3 bg-red-50 border border-red-200 rounded-lg text-sm text-red-600 text-center">
                  Wallet ini tidak memiliki akses validasi untuk event ini.
                </div>
              ) : (
                <LoadingButton
                  onClick={handleValidate}
                  loading={validating}
                  loadingText="Memvalidasi..."
                  className="w-full"
                >
                  Validasi Tiket
                </LoadingButton>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
