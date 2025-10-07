import { ethers } from "hardhat";
import { BountyManager__factory } from "../typechain-types";

async function main() {
  const [creator, worker] = await ethers.getSigners();

  console.log("Creator address:", creator.address);
  console.log("Worker address:", worker.address);

  // Replace with the NEW address from a fresh deploy
  const deployedAddress = "0x5FbDB2315678afecb367f032d93F642f64180aa3";

  // Connect creator to the contract
  const bountyManager = BountyManager__factory.connect(deployedAddress, creator);

  console.log("\n--- Creating a bounty ---");
  const createTx = await bountyManager.createBounty("Build a new feature");
  await createTx.wait();
  console.log("Bounty created.");

  // Fetch the current bounty count to get the last ID
  const bountyCount = await bountyManager.bountyCount();
  const bountyId = bountyCount - 1n; // Solidity IDs start at 0
  console.log("Bounty ID:", bountyId.toString());

  console.log("\n--- Funding the bounty ---");
  const fundTx = await bountyManager.fundBounty(bountyId, { value: ethers.parseEther("1") });
  await fundTx.wait();
  console.log("Bounty funded with 1 ETH.");

  console.log("\n--- Worker submitting work ---");
  const bountyManagerForWorker = BountyManager__factory.connect(deployedAddress, worker);
  const submitTx = await bountyManagerForWorker.submitWork(bountyId);
  await submitTx.wait();
  console.log(`Worker ${worker.address} submitted work.`);

  console.log("\n--- Approving the bounty ---");
  const approveTx = await bountyManager.approveBounty(bountyId);
  await approveTx.wait();
  console.log(`Bounty approved. Reward sent to ${worker.address}.`);

  console.log("\n--- Fetching final bounty state ---");
  const bounty = await bountyManager.bounties(bountyId);
  console.log({
    creator: bounty.creator,
    assignee: bounty.assignee,
    reward: bounty.reward.toString(),
    isFunded: bounty.isFunded,
    isCompleted: bounty.isCompleted,
  });
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
