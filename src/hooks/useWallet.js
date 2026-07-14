import { useState, useCallback } from "react";
import { ethers } from "ethers";
import ConcertTicketABI from "../contracts/ConcertTicketABI.json";
import { CONTRACT_ADDRESS } from "../contracts/contractAddress";

// Chain ID Base Sepolia = 84532
const REQUIRED_CHAIN_ID = 84532;

/**
 * Custom hook untuk mengelola koneksi wallet MetaMask
 * dan mendeteksi role pengguna (Admin, Gate Staff, User).
 */
export function useWallet() {
  const [account, setAccount] = useState(null);
  const [role, setRole] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const connectWallet = useCallback(async () => {
    setLoading(true);
    setError(null);

    try {
      if (!window.ethereum) {
        throw new Error("MetaMask tidak terdeteksi. Silakan install MetaMask.");
      }

      // Minta akses akun
      const accounts = await window.ethereum.request({
        method: "eth_requestAccounts",
      });
      const address = accounts[0];

      // Cek chain ID - pastikan terhubung ke Base Sepolia
      const chainIdHex = await window.ethereum.request({ method: "eth_chainId" });
      const chainId = parseInt(chainIdHex, 16);

      if (chainId !== REQUIRED_CHAIN_ID) {
        // Coba switch ke Base Sepolia
        try {
          await window.ethereum.request({
            method: "wallet_switchEthereumChain",
            params: [{ chainId: "0x14A34" }], // 84532 dalam hex
          });
        } catch (switchError) {
          // Jika jaringan belum ada di MetaMask, tambahkan dulu
          if (switchError.code === 4902) {
            await window.ethereum.request({
              method: "wallet_addEthereumChain",
              params: [
                {
                  chainId: "0x14A34",
                  chainName: "Base Sepolia",
                  nativeCurrency: { name: "ETH", symbol: "ETH", decimals: 18 },
                  rpcUrls: ["https://sepolia.base.org"],
                  blockExplorerUrls: ["https://base-sepolia.blockscout.com"],
                },
              ],
            });
          } else {
            throw new Error("Gagal berpindah ke jaringan Base Sepolia.");
          }
        }
      }

      // Buat provider dan contract instance untuk mendeteksi role
      const provider = new ethers.BrowserProvider(window.ethereum);
      const contract = new ethers.Contract(CONTRACT_ADDRESS, ConcertTicketABI, provider);

      // Cek apakah wallet adalah Admin
      const adminAddress = await contract.admin();

      let detectedRole;
      if (address.toLowerCase() === adminAddress.toLowerCase()) {
        detectedRole = "admin";
      } else {
        // Cek apakah wallet adalah Gate Staff pada salah satu event
        const events = await contract.getAllEvents();
        let isGateStaff = false;

        for (let i = 0; i < events.length; i++) {
          const eventId = events[i].eventId;
          const isStaff = await contract.isGateStaffForEvent(eventId, address);
          if (isStaff) {
            isGateStaff = true;
            break;
          }
        }

        detectedRole = isGateStaff ? "gate" : "user";
      }

      // Hanya set account & role setelah semua berhasil
      setAccount(address);
      setRole(detectedRole);
      setLoading(false);
      return { address, role: detectedRole };

    } catch (err) {
      console.error("connectWallet error:", err);
      setError(err.message || "Gagal menghubungkan wallet.");
      setLoading(false);
      return null;
    }
  }, []);

  const disconnectWallet = useCallback(() => {
    setAccount(null);
    setRole(null);
    setError(null);
  }, []);

  return {
    account,
    role,
    loading,
    error,
    connectWallet,
    disconnectWallet,
  };
}
