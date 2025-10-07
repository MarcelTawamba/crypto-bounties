import { ethers } from "hardhat";
import { BountyManager__factory } from "../typechain-types";

async function main() {
  console.log("Deploying BountyManager...");

  const [deployer] = await ethers.getSigners();

  // Use the TypeChain factory
  const factory = new BountyManager__factory(deployer);
  const bountyManager = await factory.deploy();

  // Wait for deployment to be mined
  await bountyManager.waitForDeployment();

  console.log("BountyManager deployed to:", await bountyManager.getAddress());
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
