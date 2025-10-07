import { useEffect, useState } from "react";
import { getContract } from "./ethereum";

interface Bounty {
  creator: string;
  assignee: string;
  reward: string;
  isFunded: boolean;
  isCompleted: boolean;
}

function App() {
  const [bounties, setBounties] = useState<Bounty[]>([]);
  const [newDescription, setNewDescription] = useState("");

  async function loadBounties() {
    const contract = await getContract();
    const count = await contract.bountyCount();
    const loaded: Bounty[] = [];
    for (let i = BigInt(0); i < count; i++) {
      const b = await contract.bounties(i);
      loaded.push({
        creator: b.creator,
        assignee: b.assignee,
        reward: b.reward.toString(),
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

  useEffect(() => {
    loadBounties();
  }, []);

  return (
    <div style={{ padding: 20 }}>
      <h1>Bounties</h1>
      <input
        value={newDescription}
        onChange={(e) => setNewDescription(e.target.value)}
        placeholder="Bounty description"
      />
      <button onClick={createBounty}>Create Bounty</button>

      <ul>
        {bounties.map((b, idx) => (
          <li key={idx}>
            Creator: {b.creator}, Reward: {b.reward}, Funded: {b.isFunded ? "Yes" : "No"}, Completed: {b.isCompleted ? "Yes" : "No"}
          </li>
        ))}
      </ul>
    </div>
  );
}

export default App;
