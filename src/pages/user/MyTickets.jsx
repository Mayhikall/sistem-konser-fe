import { useState, useEffect } from "react";
import { useContract } from "../../hooks/useContract";
import { ipfsToHttp } from "../../utils/ipfs";
import TicketCard from "../../components/TicketCard";

/**
 * Halaman Tiket Saya.
 * Menampilkan semua tiket NFT milik wallet user.
 */
export default function MyTickets({ account }) {
  const { getReadContract } = useContract();
  const [tickets, setTickets] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchTickets = async () => {
      if (!account) return;
      try {
        const contract = await getReadContract();
        const tokenIds = await contract.getMyTickets(account);

        if (tokenIds.length === 0) {
          setLoading(false);
          return;
        }

        // Ambil semua event sekaligus untuk efisiensi
        // (getAllEvents bekerja, sementara getEvent(id) kena bug tuple decode)
        const allEvents = await contract.getAllEvents();

        const ticketList = [];
        for (const tokenId of tokenIds) {
          // Hindari getTicketDetail (return tuple) - ambil field satu per satu
          const eventId   = await contract.ticketToEvent(tokenId);
          const owner     = await contract.ownerOf(tokenId);
          const used      = await contract.isUsed(tokenId);
          const uri       = await contract.tokenURI(tokenId);
          const isLocked  = await contract.locked(tokenId);

          // Cari event yang sesuai dari cache allEvents
          const evId = Number(eventId);
          const eventData = allEvents.find((e) => Number(e.eventId) === evId);

          // Ambil metadata tiket dari IPFS untuk gambar
          let ticketImage = "";
          try {
            const metadataUrl = ipfsToHttp(uri);
            const res = await fetch(metadataUrl);
            const metadata = await res.json();
            ticketImage = metadata.image || "";
          } catch {
            // Jika gagal fetch metadata, biarkan kosong
          }

          ticketList.push({
            tokenId: Number(tokenId),
            eventName: eventData?.eventName || "-",
            eventDate: eventData?.eventDate || 0,
            location: eventData?.location || "-",
            owner,
            used,
            isLocked,
            tokenURI: uri,
            ticketImage,
          });
        }

        setTickets(ticketList);
      } catch (err) {
        console.error("Gagal mengambil data tiket:", err);
      }
      setLoading(false);
    };
    fetchTickets();
  }, [account]);


  return (
    <div className="min-h-screen bg-blue-50">
      <div className="max-w-6xl mx-auto px-4 py-8">
        <h1 className="text-2xl font-bold text-slate-800 mb-6">Tiket Saya</h1>
        {loading ? (
          <div className="text-center py-12 text-slate-500">Memuat tiket...</div>
        ) : tickets.length === 0 ? (
          <div className="text-center py-12 text-slate-500">Anda belum memiliki tiket.</div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {tickets.map((ticket) => (
              <TicketCard key={ticket.tokenId} ticket={ticket} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
