import { ethers } from "ethers";

/**
 * Mempersingkat alamat wallet untuk ditampilkan di UI.
 * Contoh: 0x1234...abcd
 */
export function shortenAddress(address) {
  if (!address) return "";
  return `${address.slice(0, 6)}...${address.slice(-4)}`;
}

/**
 * Mengubah nilai wei menjadi ETH string.
 */
export function formatEth(value) {
  if (!value) return "0";
  return ethers.formatEther(value);
}

/**
 * Mengubah Unix timestamp (detik) menjadi format tanggal Indonesia (WIB).
 */
export function formatDate(timestamp) {
  if (!timestamp) return "-";
  const ts = typeof timestamp === "bigint" ? Number(timestamp) : Number(timestamp);
  const date = new Date(ts * 1000);
  return date.toLocaleString("id-ID", {
    timeZone: "Asia/Jakarta",
    day: "numeric",
    month: "long",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }) + " WIB";
}
