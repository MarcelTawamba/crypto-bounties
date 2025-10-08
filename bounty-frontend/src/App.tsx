import { ethers } from "ethers";
import { useEffect, useState } from "react";
import { getContract, getProvider } from "./ethereum";

interface Bounty {
  creator: string;
  assignee: string;
  reward: string;
  description: string;
  isFunded: boolean;
  isCompleted: boolean;
}

function App() {
  const [bounties, setBounties] = useState<Bounty[]>([]);
  const [newDescription, setNewDescription] = useState("");
  const [fundingAmount, setFundingAmount] = useState<{ [key: number]: string }>({});
  const [signerAddress, setSignerAddress] = useState<string>("");

  async function loadBounties() {
    const contract = await getContract();
    const count = await contract.bountyCount();
    const loaded: Bounty[] = [];
    for (let i = BigInt(0); i < count; i++) {
      const b = await contract.bounties(i);
      loaded.push({
        creator: b.creator,
        assignee: b.assignee,
        reward: ethers.formatEther(b.reward),
        description: b.description,
        isFunded: b.isFunded,
        isCompleted: b.isCompleted,
      });
    }
    setBounties(loaded);
  }

  async function createBounty() {
    const contract = await getContract();
    const tx = await contract.createBounty(newDescription);
    await tx.wait();
    await loadBounties();
    setNewDescription("");
  }

  async function fundBounty(bountyId: number, amount: string) {
    const contract = await getContract();
    const tx = await contract.fundBounty(bountyId, { value: ethers.parseEther(amount) });
    await tx.wait();
    await loadBounties();
  }

  async function submitWork(bountyId: number) {
    const contract = await getContract();
    const tx = await contract.submitWork(bountyId);
    await tx.wait();
    await loadBounties();
  }

  async function approveBounty(bountyId: number) {
    const contract = await getContract();
    const tx = await contract.approveBounty(bountyId);
    await tx.wait();
    await loadBounties();
  }

  useEffect(() => {
    async function setup() {
      const provider = getProvider();
      const signer = await provider.getSigner();
      setSignerAddress(await signer.getAddress());
      await loadBounties();
    }
    setup();
  }, []);

  return (
    <div style={{ padding: 20, maxWidth: 800, margin: "auto" }}>
      <h1>Bounties</h1>
      <div style={{ marginBottom: 20 }}>
        <input
          value={newDescription}
          onChange={(e) => setNewDescription(e.target.value)}
          placeholder="Bounty description"
          style={{ marginRight: 10, padding: 5 }}
        />
        <button onClick={createBounty}>Create Bounty</button>
      </div>

      <ul style={{ listStyle: "none", padding: 0 }}>
        {bounties.map((b, idx) => (
          <li key={idx} style={{ border: "1px solid #ccc", padding: 15, marginBottom: 15, borderRadius: 5 }}>
            <div><strong>Description:</strong> {b.description}</div>
            <div><strong>Creator:</strong> {b.creator}</div>
            <div><strong>Reward:</strong> {b.reward} ETH</div>
            <div><strong>Funded:</strong> {b.isFunded ? "Yes" : "No"}</div>
            <div><strong>Completed:</strong> {b.isCompleted ? "Yes" : "No"}</div>
            {b.assignee !== ethers.ZeroAddress && <div><strong>Assignee:</strong> {b.assignee}</div>}

            <div style={{ marginTop: 10 }}>
              {!b.isFunded && (
                <>
                  <input
                    type="text"
                    value={fundingAmount[idx] || ""}
                    onChange={(e) => setFundingAmount({ ...fundingAmount, [idx]: e.target.value })}
                    placeholder="Amount in ETH"
                    style={{ marginRight: 10, padding: 5 }}
                  />
                  <button onClick={() => fundBounty(idx, fundingAmount[idx])}>Fund Bounty</button>
                </>
              )}

              {b.isFunded && !b.isCompleted && b.assignee === ethers.ZeroAddress && (
                <button onClick={() => submitWork(idx)}>Submit Work</button>
              )}

              {b.isFunded && !b.isCompleted && b.assignee !== ethers.ZeroAddress && b.creator === signerAddress && (
                <button onClick={() => approveBounty(idx)}>Approve Bounty</button>
              )}
            </div>
          </li>
        ))}
      </ul>
    </div>
  );
}

export default App;
