import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { ethers } from "ethers";
import { useContract } from "../../hooks/useContract";
import { uploadFileToPinata, uploadJSONToPinata } from "../../utils/ipfs";
import LoadingButton from "../../components/LoadingButton";

/**
 * Halaman Buat Event.
 * Admin membuat event konser dan tiket sekaligus.
 * Flow: upload gambar ke IPFS -> buat metadata -> upload metadata -> kirim ke smart contract.
 */
export default function CreateEvent({ account, role }) {
  const navigate = useNavigate();
  const { getWriteContract } = useContract();

  // State form: Informasi Event
  const [eventName, setEventName] = useState("");
  const [eventDescription, setEventDescription] = useState("");
  const [eventDate, setEventDate] = useState("");
  const [eventLocation, setEventLocation] = useState("");
  const [eventImage, setEventImage] = useState(null);

  // State form: Informasi Tiket
  const [ticketName, setTicketName] = useState("");
  const [ticketDescription, setTicketDescription] = useState("");
  const [ticketImage, setTicketImage] = useState(null);
  const [ticketPrice, setTicketPrice] = useState("");
  const [ticketSupply, setTicketSupply] = useState("");

  // State form: Gate Staff
  const [gateStaffAddress, setGateStaffAddress] = useState("");

  // State loading & pesan
  const [loadingStep, setLoadingStep] = useState("");
  const [loading, setLoading] = useState(false);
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

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage(null);

    try {
      // 1. Upload gambar event ke IPFS
      setLoadingStep("Mengupload gambar event ke IPFS...");
      const eventImageCID = await uploadFileToPinata(eventImage);
      const eventImageUri = `ipfs://${eventImageCID}`;

      // 2. Upload gambar tiket ke IPFS
      setLoadingStep("Mengupload gambar tiket ke IPFS...");
      const ticketImageCID = await uploadFileToPinata(ticketImage);
      const ticketImageIpfs = `ipfs://${ticketImageCID}`;

      // 3. Buat metadata JSON tiket
      const ticketMetadata = {
        name: ticketName,
        description: ticketDescription,
        image: ticketImageIpfs,
      };

      // 4. Upload metadata JSON tiket ke IPFS
      setLoadingStep("Mengupload metadata tiket ke IPFS...");
      const metadataCID = await uploadJSONToPinata(ticketMetadata);
      const ticketMetadataUri = `ipfs://${metadataCID}`;

      // 5. Konversi tanggal ke Unix timestamp (detik)
      const dateTimestamp = Math.floor(new Date(eventDate).getTime() / 1000);

      // 6. Konversi harga ETH ke wei
      const priceInWei = ethers.parseEther(ticketPrice);

      // 7. Kirim transaksi ke smart contract
      setLoadingStep("Mengirim transaksi ke blockchain...");
      const contract = await getWriteContract();
      const tx = await contract.createEvent(
        eventName,
        eventDescription,
        dateTimestamp,
        eventLocation,
        priceInWei,
        parseInt(ticketSupply),
        eventImageUri,
        ticketMetadataUri,
        gateStaffAddress
      );
      await tx.wait();

      setMessage({ type: "success", text: "Event berhasil dibuat!" });
      setLoadingStep("");

      // Redirect ke Dashboard Admin setelah 2 detik
      setTimeout(() => {
        navigate("/admin");
      }, 2000);
    } catch (err) {
      console.error("Gagal membuat event:", err);
      setMessage({ type: "error", text: "Gagal membuat event. Silakan coba lagi." });
      setLoadingStep("");
    }
    setLoading(false);
  };

  return (
    <div className="min-h-screen bg-blue-50">
      <div className="max-w-2xl mx-auto px-4 py-8">
        <h1 className="text-2xl font-bold text-slate-800 mb-6">Buat Event</h1>

        <form onSubmit={handleSubmit} className="space-y-8">
          {/* A. Informasi Event */}
          <div className="bg-white border border-blue-100 rounded-lg shadow-sm p-6">
            <h2 className="text-lg font-semibold text-slate-800 mb-4">A. Informasi Event</h2>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Nama Event</label>
                <input
                  type="text"
                  value={eventName}
                  onChange={(e) => setEventName(e.target.value)}
                  required
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  placeholder="Masukkan nama event"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Deskripsi Event</label>
                <textarea
                  value={eventDescription}
                  onChange={(e) => setEventDescription(e.target.value)}
                  required
                  rows={3}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  placeholder="Masukkan deskripsi event"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Tanggal dan Waktu Event</label>
                <input
                  type="datetime-local"
                  value={eventDate}
                  onChange={(e) => setEventDate(e.target.value)}
                  required
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Lokasi Event</label>
                <input
                  type="text"
                  value={eventLocation}
                  onChange={(e) => setEventLocation(e.target.value)}
                  required
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  placeholder="Masukkan lokasi event"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Upload Gambar Event</label>
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) => setEventImage(e.target.files[0])}
                  required
                  className="w-full text-sm text-slate-500 file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-sm file:font-medium file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100"
                />
              </div>
            </div>
          </div>

          {/* B. Informasi Tiket */}
          <div className="bg-white border border-blue-100 rounded-lg shadow-sm p-6">
            <h2 className="text-lg font-semibold text-slate-800 mb-4">B. Informasi Tiket</h2>
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Nama Tiket</label>
                <input
                  type="text"
                  value={ticketName}
                  onChange={(e) => setTicketName(e.target.value)}
                  required
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  placeholder="Masukkan nama tiket"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Deskripsi Tiket</label>
                <textarea
                  value={ticketDescription}
                  onChange={(e) => setTicketDescription(e.target.value)}
                  required
                  rows={3}
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  placeholder="Masukkan deskripsi tiket"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Upload Gambar Tiket</label>
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) => setTicketImage(e.target.files[0])}
                  required
                  className="w-full text-sm text-slate-500 file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:text-sm file:font-medium file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Harga Tiket (ETH)</label>
                <input
                  type="number"
                  step="0.0001"
                  min="0"
                  value={ticketPrice}
                  onChange={(e) => setTicketPrice(e.target.value)}
                  required
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  placeholder="0.01"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-700 mb-1">Jumlah Tiket</label>
                <input
                  type="number"
                  min="1"
                  value={ticketSupply}
                  onChange={(e) => setTicketSupply(e.target.value)}
                  required
                  className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  placeholder="100"
                />
              </div>
            </div>
          </div>

          {/* C. Gate Staff */}
          <div className="bg-white border border-blue-100 rounded-lg shadow-sm p-6">
            <h2 className="text-lg font-semibold text-slate-800 mb-4">C. Gate Staff</h2>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Wallet Address Gate Staff</label>
              <input
                type="text"
                value={gateStaffAddress}
                onChange={(e) => setGateStaffAddress(e.target.value)}
                required
                className="w-full px-3 py-2 border border-slate-300 rounded-lg text-sm font-mono focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                placeholder="0x..."
              />
            </div>
          </div>

          {/* Loading Step */}
          {loadingStep && (
            <div className="p-3 bg-blue-50 border border-blue-200 rounded-lg text-sm text-blue-700">
              {loadingStep}
            </div>
          )}

          {/* Pesan */}
          {message && (
            <div
              className={`p-3 rounded-lg text-sm ${
                message.type === "success"
                  ? "bg-green-50 border border-green-200 text-green-700"
                  : "bg-red-50 border border-red-200 text-red-600"
              }`}
            >
              {message.text}
            </div>
          )}

          {/* Tombol Submit */}
          <LoadingButton
            type="submit"
            loading={loading}
            loadingText="Memproses..."
            className="w-full"
          >
            Buat Event
          </LoadingButton>
        </form>
      </div>
    </div>
  );
}
