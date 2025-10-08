import { ethers } from "hardhat";
import { BountyManager__factory } from "../typechain-types";
import fs from "fs";
import path from "path";

async function main() {
  console.log("Deploying BountyManager...");

  const [deployer] = await ethers.getSigners();

  // Use the TypeChain factory
  const factory = new BountyManager__factory(deployer);
  const bountyManager = await factory.deploy();

  // Wait for deployment to be mined
  await bountyManager.waitForDeployment();

  const contractAddress = await bountyManager.getAddress();
  console.log("BountyManager deployed to:", contractAddress);

  // Save the contract's address to the frontend directory
  const contractsDir = path.join(__dirname, "..", "..", "bounty-frontend", "src");
  if (!fs.existsSync(contractsDir)) {
    fs.mkdirSync(contractsDir, { recursive: true });
  }
  fs.writeFileSync(
    path.join(contractsDir, "contract-address.json"),
    JSON.stringify({ address: contractAddress }, undefined, 2)
  );
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
