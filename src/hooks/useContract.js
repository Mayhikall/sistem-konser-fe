import { ethers } from "ethers";
import ConcertTicketABI from "../contracts/ConcertTicketABI.json";
import { CONTRACT_ADDRESS } from "../contracts/contractAddress";

/**
 * Custom hook untuk mendapatkan instance contract.
 * - getReadContract(): contract read-only (tanpa signer)
 * - getWriteContract(): contract dengan signer (untuk transaksi)
 */
export function useContract() {
  const getReadContract = async () => {
    if (!window.ethereum) {
      throw new Error("MetaMask tidak terdeteksi.");
    }
    const provider = new ethers.BrowserProvider(window.ethereum);
    return new ethers.Contract(CONTRACT_ADDRESS, ConcertTicketABI, provider);
  };

  const getWriteContract = async () => {
    if (!window.ethereum) {
      throw new Error("MetaMask tidak terdeteksi.");
    }
    const provider = new ethers.BrowserProvider(window.ethereum);
    const signer = await provider.getSigner();
    return new ethers.Contract(CONTRACT_ADDRESS, ConcertTicketABI, signer);
  };

  return { getReadContract, getWriteContract };
}
