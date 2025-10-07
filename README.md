A decentralized platform where users can post bounties such as:
- tasks
- bug fixes
- open-source issues
- creative challenges 

and fund them in crypto. Once a solution is verified, the reward is released automatically via smart contract.

BountyManager.sol:

1. BountyCreated Event
      ┌───────────────────────┐
      │       User Wallet      │
      │  (EOA or Contract)    │
      └─────────┬─────────────┘
                │ Calls createBounty("Build feature X")
                │
                ▼
      ┌───────────────────────┐
      │ BountyManager Contract │
      │   function createBounty │
      │                       │
      │   msg.sender --------─┐
      │   (creator address)  │
      └─────────┬────────────┘
                │
                ▼
      ┌───────────────────────┐
      │  State Update          │
      │  bounty.creator = msg.sender
      │  bounty.description = "Build feature X"
      │  bounty.reward = 0
      │  bounty.isFunded = false
      └─────────┬─────────────┘
                │
                ▼
      ┌───────────────────────┐
      │ Event Emitted          │
      │ BountyCreated(bountyId, creator, 0, description)
      └───────────────────────┘

2. BountyFunded Event
      ┌───────────────────────┐
      │       User Wallet      │
      │  (EOA or Contract)    │
      └─────────┬─────────────┘
                │ Calls fundBounty(bountyId) with 2 ETH
                │
                ▼
      ┌───────────────────────┐
      │ BountyManager Contract │
      │   function fundBounty │
      │                       │
      │   msg.sender --------─┐
      │   (funder address)   │
      │   msg.value ----------> 2 ETH
      └─────────┬────────────┘
                │
                ▼
      ┌───────────────────────┐
      │  State Update          │
      │  bounty.reward = 2 ETH
      │  bounty.isFunded = true
      └─────────┬─────────────┘
                │
                ▼
      ┌───────────────────────┐
      │ Event Emitted          │
      │ BountyFunded(bountyId, 2 ETH)
      └───────────────────────┘

3. WorkSubmitted Event
      ┌───────────────────────┐
      │      Worker Wallet     │
      └─────────┬─────────────┘
                │ Calls submitWork(bountyId)
                │
                ▼
      ┌───────────────────────┐
      │ BountyManager Contract │
      │   function submitWork │
      │                       │
      │   msg.sender --------─┐
      │   (worker address)   │
      └─────────┬────────────┘
                │
                ▼
      ┌───────────────────────┐
      │  State Update          │
      │  bounty.assignee = msg.sender
      └─────────┬─────────────┘
                │
                ▼
      ┌───────────────────────┐
      │ Event Emitted          │
      │ WorkSubmitted(bountyId, worker)
      └───────────────────────┘

4. BountyApproved Event
      ┌───────────────────────┐
      │    Creator Wallet      │
      └─────────┬─────────────┘
                │ Calls approveBounty(bountyId)
                │
                ▼
      ┌───────────────────────┐
      │ BountyManager Contract │
      │   function approveBounty │
      │                       │
      │   msg.sender --------─┐
      │   (creator address)  │
      └─────────┬────────────┘
                │
                ▼
      ┌───────────────────────┐
      │  State Update          │
      │  bounty.isCompleted = true
      │  bounty.reward sent to assignee
      └─────────┬─────────────┘
                │
                ▼
      ┌───────────────────────┐
      │ Event Emitted          │
      │ BountyApproved(bountyId, assignee, reward)
      └───────────────────────┘

5. BountyCancelled Event
      ┌───────────────────────┐
      │    Creator Wallet      │
      └─────────┬─────────────┘
                │ Calls cancelBounty(bountyId)
                │
                ▼
      ┌───────────────────────┐
      │ BountyManager Contract │
      │   function cancelBounty │
      │                       │
      │   msg.sender --------─┐
      │   (creator address)  │
      └─────────┬────────────┘
                │
                ▼
      ┌───────────────────────┐
      │  State Update          │
      │  bounty.reward = 0
      │  bounty.isFunded = false
      │  bounty.assignee = 0x0
      └─────────┬─────────────┘
                │
                ▼
      ┌───────────────────────┐
      │ Event Emitted          │
      │ BountyCancelled(bountyId)
      └───────────────────────┘

Bounty Lifecycle Sequence (up to Approval)

Key Points

1. BountyCreated → marks the bounty in the contract.

2. BountyFunded → funds the bounty with ETH.

3. WorkSubmitted → assigns the bounty to a worker.

4. BountyApproved → final step: creator approves, reward is sent, bounty marked complete.

This diagram shows how BountyApproved fits into the overall lifecycle — the reward only flows to the worker after all prior steps have been completed.