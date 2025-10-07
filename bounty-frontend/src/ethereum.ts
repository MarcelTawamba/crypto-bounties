import { ethers } from "ethers";
import BountyManagerAbi from "./BountyManager.json"; // We'll copy ABI here

const CONTRACT_ADDRESS = "0x5FbDB2315678afecb367f032d93F642f64180aa3";

export function getProvider() {
  if (window.ethereum) {
    return new ethers.BrowserProvider(window.ethereum);
  } else {
    throw new Error("MetaMask not found");
  }
}

export async function getContract() {
  const provider = getProvider();
  await provider.send("eth_requestAccounts", []);
  const signer = await provider.getSigner();
  const contract = new ethers.Contract(CONTRACT_ADDRESS, BountyManagerAbi, signer);
  return contract;
}
