import { ipfsToHttp } from "../utils/ipfs";
import { formatDate, shortenAddress } from "../utils/format";

/**
 * Komponen card untuk menampilkan tiket milik user.
 * Menampilkan gambar tiket, token ID, detail event, status, dan info Soulbound.
 */
export default function TicketCard({ ticket }) {
  const { tokenId, eventName, eventDate, location, owner, used, isLocked, tokenURI, ticketImage } = ticket;

  return (
    <div className="bg-white border border-blue-100 rounded-lg shadow-sm overflow-hidden">
      {/* Gambar Tiket */}
      <div className="w-full h-48 bg-slate-100">
        {ticketImage ? (
          <img
            src={ipfsToHttp(ticketImage)}
            alt={`Tiket #${tokenId}`}
            className="w-full h-full object-cover"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-slate-400">
            Tidak ada gambar
          </div>
        )}
      </div>

      {/* Konten */}
      <div className="p-4">
        {/* Token ID - ditampilkan besar dan jelas */}
        <div className="text-center mb-3 p-3 bg-blue-50 rounded-lg">
          <p className="text-xs text-slate-500 mb-1">Token ID</p>
          <p className="text-3xl font-bold text-blue-700">#{String(tokenId)}</p>
        </div>

        <h3 className="text-lg font-semibold text-slate-800 mb-2">{eventName}</h3>

        <div className="space-y-1.5 text-sm text-slate-600">
          <div>
            <span className="font-medium">Tanggal: </span>
            <span>{formatDate(eventDate)}</span>
          </div>
          <div>
            <span className="font-medium">Lokasi: </span>
            <span>{location}</span>
          </div>
          <div>
            <span className="font-medium">Owner: </span>
            <span className="font-mono text-xs">{shortenAddress(owner)}</span>
          </div>
        </div>

        {/* Status Badges */}
        <div className="mt-3 flex flex-wrap gap-2">
          <span
            className={`text-xs font-medium px-2 py-1 rounded-full ${
              used
                ? "bg-red-100 text-red-700"
                : "bg-green-100 text-green-700"
            }`}
          >
            {used ? "Used" : "Unused"}
          </span>
          <span className="text-xs font-medium px-2 py-1 rounded-full bg-blue-100 text-blue-700">
            {isLocked ? "Soulbound (Locked)" : "Unlocked"}
          </span>
        </div>

        {/* Label Soulbound */}
        <div className="mt-3 p-2 bg-slate-50 rounded text-xs text-slate-500 text-center">
          Soulbound Ticket - Tidak dapat ditransfer
        </div>

        {/* Token URI */}
        <div className="mt-2">
          <p className="text-xs text-slate-400 break-all">
            <span className="font-medium">Token URI: </span>
            {tokenURI}
          </p>
        </div>
      </div>
    </div>
  );
}
