import { ethers } from "ethers";
import BountyManagerAbi from "./BountyManager.json"; // We'll copy ABI here
import contractAddress from "./contract-address.json";

const CONTRACT_ADDRESS = contractAddress.address;

declare global {
  interface Window {
    ethereum?: any;
  }
}

const HARDHAT_CHAIN_ID = "0x7a69"; // 31337 in hex
const HARDHAT_PARAMS = {
  chainId: HARDHAT_CHAIN_ID,
  chainName: "Hardhat Localhost",
  nativeCurrency: {
    name: "Ethereum",
    symbol: "ETH",
    decimals: 18,
  },
  rpcUrls: ["http://127.0.0.1:8545"],
};

export async function ensureHardhatNetwork() {
  const chainId = await window.ethereum.request({ method: "eth_chainId" });
  if (chainId !== HARDHAT_CHAIN_ID) {
    try {
      await window.ethereum.request({
        method: "wallet_switchEthereumChain",
        params: [{ chainId: HARDHAT_CHAIN_ID }],
      });
    } catch (switchError: any) {
      if (switchError.code === 4902) {
        await window.ethereum.request({
          method: "wallet_addEthereumChain",
          params: [HARDHAT_PARAMS],
        });
      } else {
        throw switchError;
      }
    }
  }
}

export function getProvider() {
  if (window.ethereum) {
    return new ethers.BrowserProvider(window.ethereum);
  } else {
    throw new Error("MetaMask not found");
  }
}

export async function getContract() {
  await ensureHardhatNetwork();
  const provider = getProvider();
  await provider.send("eth_requestAccounts", []);
  const signer = await provider.getSigner();
  const contract = new ethers.Contract(CONTRACT_ADDRESS, BountyManagerAbi.abi, signer);
  return contract;
}
