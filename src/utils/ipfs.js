/**
 * Penggunaan JWT Pinata pada frontend hanya untuk kebutuhan prototipe skripsi.
 * Pada production, upload IPFS sebaiknya dilakukan melalui backend agar JWT tidak terekspos.
 */

const PINATA_JWT = import.meta.env.VITE_PINATA_JWT;
const PINATA_API_URL = "https://api.pinata.cloud";

/**
 * Upload file (gambar) ke Pinata/IPFS.
 * Mengembalikan CID file yang berhasil diupload.
 */
export async function uploadFileToPinata(file) {
  const formData = new FormData();
  formData.append("file", file);

  const response = await fetch(`${PINATA_API_URL}/pinning/pinFileToIPFS`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${PINATA_JWT}`,
    },
    body: formData,
  });

  if (!response.ok) {
    throw new Error("Gagal mengupload file ke IPFS.");
  }

  const data = await response.json();
  return data.IpfsHash;
}

/**
 * Upload JSON metadata ke Pinata/IPFS.
 * Mengembalikan CID JSON yang berhasil diupload.
 */
export async function uploadJSONToPinata(jsonData) {
  const response = await fetch(`${PINATA_API_URL}/pinning/pinJSONToIPFS`, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${PINATA_JWT}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      pinataContent: jsonData,
    }),
  });

  if (!response.ok) {
    throw new Error("Gagal mengupload metadata ke IPFS.");
  }

  const data = await response.json();
  return data.IpfsHash;
}

/**
 * Mengubah URI IPFS menjadi URL HTTP Pinata Gateway.
 * Contoh: ipfs://CID -> https://gateway.pinata.cloud/ipfs/CID
 */
export function ipfsToHttp(uri) {
  if (!uri) return "";
  if (uri.startsWith("ipfs://")) {
    return uri.replace("ipfs://", "https://gateway.pinata.cloud/ipfs/");
  }
  return uri;
}
