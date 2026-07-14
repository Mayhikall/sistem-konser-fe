import { Link } from "react-router-dom";
import { formatEth, formatDate } from "../utils/format";
import { ipfsToHttp } from "../utils/ipfs";

/**
 * Komponen card untuk menampilkan ringkasan event konser.
 * Digunakan di halaman Daftar Konser dan Dashboard Admin.
 */
export default function EventCard({ event, showActions, onActivate, onDeactivate, actionLoading }) {
  const remaining = Number(event.maxSupply) - Number(event.ticketsSold);

  return (
    <div className="bg-white border border-blue-100 rounded-lg shadow-sm overflow-hidden">
      {/* Gambar Event */}
      <div className="w-full h-48 bg-slate-100">
        {event.eventImageUri ? (
          <img
            src={ipfsToHttp(event.eventImageUri)}
            alt={event.eventName}
            className="w-full h-full object-cover"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center text-slate-400">
            Tidak ada gambar
          </div>
        )}
      </div>

      {/* Konten Card */}
      <div className="p-4">
        <div className="flex items-center justify-between mb-2">
          <h3 className="text-lg font-semibold text-slate-800 truncate">{event.eventName}</h3>
          <span
            className={`text-xs font-medium px-2 py-1 rounded-full ${
              event.isActive
                ? "bg-blue-100 text-blue-700"
                : "bg-red-100 text-red-700"
            }`}
          >
            {event.isActive ? "Active" : "Inactive"}
          </span>
        </div>

        <p className="text-sm text-slate-500 mb-3 line-clamp-2">{event.description}</p>

        <div className="space-y-1.5 text-sm text-slate-600">
          <div className="flex items-center gap-2">
            <span className="font-medium">Tanggal:</span>
            <span>{formatDate(event.eventDate)}</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="font-medium">Lokasi:</span>
            <span>{event.location}</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="font-medium">Harga:</span>
            <span>{formatEth(event.ticketPrice)} ETH</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="font-medium">Sisa Tiket:</span>
            <span>{remaining} / {Number(event.maxSupply)}</span>
          </div>
        </div>

        {/* Aksi untuk Admin */}
        {showActions && (
          <div className="mt-4 flex gap-2">
            {event.isActive ? (
              <button
                onClick={() => onDeactivate(Number(event.eventId))}
                disabled={actionLoading}
                className="flex-1 px-3 py-2 text-sm border border-red-400 text-red-600 rounded-lg hover:bg-red-50 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Nonaktifkan
              </button>
            ) : (
              <button
                onClick={() => onActivate(Number(event.eventId))}
                disabled={actionLoading}
                className="flex-1 px-3 py-2 text-sm bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Aktifkan
              </button>
            )}
          </div>
        )}

        {/* Link ke Detail (untuk User) */}
        {!showActions && (
          <div className="mt-4">
            <Link
              to={`/events/${Number(event.eventId)}`}
              className="block text-center px-4 py-2 text-sm border border-blue-600 text-blue-700 rounded-lg hover:bg-blue-50"
            >
              Lihat Detail
            </Link>
          </div>
        )}
      </div>
    </div>
  );
}
