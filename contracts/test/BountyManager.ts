import { expect } from "chai";
import { ethers } from "hardhat";
import { BountyManager, BountyManager__factory } from "../typechain-types";

describe("BountyManager", function () {
  let bountyManager: BountyManager;
  let creator: Awaited<ReturnType<typeof ethers.getSigners>>[0];
  let worker: Awaited<ReturnType<typeof ethers.getSigners>>[0];

  beforeEach(async function () {
    [creator, worker] = await ethers.getSigners();

    const factory = new BountyManager__factory(creator);
    bountyManager = await factory.deploy();
    await bountyManager.waitForDeployment();
  });

  it("should create and fund a bounty", async function () {
    // Create bounty
    const createTx = await bountyManager.createBounty("Test Task");
    await createTx.wait();

    const bountyId = 1;

    // Fund bounty
    const fundTx = await bountyManager.fundBounty(bountyId, { value: ethers.parseEther("1") });
    await fundTx.wait();

    const bounty = await bountyManager.bounties(bountyId);
    expect(bounty.isFunded).to.equal(true);
    expect(bounty.reward).to.equal(ethers.parseEther("1"));
  });

  it("should allow a worker to submit work and be approved", async function () {
    // Create bounty
    const createTx = await bountyManager.createBounty("Task 2");
    await createTx.wait();
    const bountyId = 1;

    // Fund bounty
    const fundTx = await bountyManager.fundBounty(bountyId, { value: ethers.parseEther("1") });
    await fundTx.wait();

    // Worker submits work
    const submitTx = await bountyManager.connect(worker).submitWork(bountyId);
    await submitTx.wait();

    const bountyAfterSubmit = await bountyManager.bounties(bountyId);
    expect(bountyAfterSubmit.assignee).to.equal(worker.address);

    // Approve bounty
    const approveTx = await bountyManager.approveBounty(bountyId);
    await approveTx.wait();

    const bountyAfterApprove = await bountyManager.bounties(bountyId);
    expect(bountyAfterApprove.isCompleted).to.equal(true);
  });

  it("should allow the creator to cancel a bounty", async function () {
    const createTx = await bountyManager.createBounty("Task 3");
    await createTx.wait();
    const bountyId = 1;

    // Fund bounty
    const fundTx = await bountyManager.fundBounty(bountyId, { value: ethers.parseEther("1") });
    await fundTx.wait();

    // Cancel bounty
    const cancelTx = await bountyManager.cancelBounty(bountyId);
    await cancelTx.wait();

    const bountyAfterCancel = await bountyManager.bounties(bountyId);
    expect(bountyAfterCancel.isFunded).to.equal(false);
    expect(bountyAfterCancel.reward).to.equal(0n);
  });
});
