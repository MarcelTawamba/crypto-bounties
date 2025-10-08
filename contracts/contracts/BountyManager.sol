// SPDX-License-Identifier: MIT
pragma solidity ^0.8.20;

/// @title Bounty Manager
/// @notice Allows users to create bounties, fund them, submit work, and release rewards.
contract BountyManager {
    
    struct Bounty {
        address creator;
        string description;
        uint256 reward;
        bool isFunded;
        bool isCompleted;
        address assignee;
    }

    uint256 public bountyCount;
    mapping(uint256 => Bounty) public bounties;

    /// Events
    event BountyCreated(uint256 indexed bountyId, address indexed creator, uint256 reward, string description);
    event BountyFunded(uint256 indexed bountyId, uint256 reward);
    event WorkSubmitted(uint256 indexed bountyId, address indexed assignee);
    event BountyApproved(uint256 indexed bountyId, address indexed assignee, uint256 reward);
    event BountyCancelled(uint256 indexed bountyId);

    /// @notice Create a bounty with a description
    /// @param _description Description of the task
    function createBounty(string memory _description) external returns (uint256) {
        uint256 bountyId = bountyCount;
        bounties[bountyId] = Bounty({
            creator: msg.sender,
            description: _description,
            reward: 0,
            isFunded: false,
            isCompleted: false,
            assignee: address(0)
        });
        bountyCount++;

        emit BountyCreated(bountyId, msg.sender, 0, _description);
        return bountyId;
    }

    /// @notice Fund a bounty by sending ETH
    /// @param _bountyId The bounty to fund
    function fundBounty(uint256 _bountyId) external payable {
        Bounty storage bounty = bounties[_bountyId];
        require(bounty.creator != address(0), "Bounty does not exist");
        require(!bounty.isFunded, "Bounty already funded");
        require(msg.value > 0, "Must send ETH to fund bounty");

        bounty.reward = msg.value;
        bounty.isFunded = true;

        emit BountyFunded(_bountyId, msg.value);
    }

    /// @notice Submit work for a funded bounty
    /// @param _bountyId The bounty being submitted
    function submitWork(uint256 _bountyId) external {
        Bounty storage bounty = bounties[_bountyId];
        require(bounty.isFunded, "Bounty not funded yet");
        require(!bounty.isCompleted, "Bounty already completed");
        require(bounty.assignee == address(0), "Bounty already claimed");

        bounty.assignee = msg.sender;

        emit WorkSubmitted(_bountyId, msg.sender);
    }

    /// @notice Approve a bounty and release reward to the assignee
    /// @param _bountyId The bounty to approve
    function approveBounty(uint256 _bountyId) external {
        Bounty storage bounty = bounties[_bountyId];
        require(msg.sender == bounty.creator, "Only creator can approve");
        require(bounty.isFunded, "Bounty not funded");
        require(!bounty.isCompleted, "Bounty already completed");
        require(bounty.assignee != address(0), "No submission yet");

        bounty.isCompleted = true;
        uint256 reward = bounty.reward;

        // Reset reward before sending to prevent reentrancy
        bounty.reward = 0;
        (bool sent, ) = bounty.assignee.call{value: reward}("");
        require(sent, "Failed to send reward");

        emit BountyApproved(_bountyId, bounty.assignee, reward);
    }

    /// @notice Cancel a bounty and refund the creator (if funded)
    /// @param _bountyId The bounty to cancel
    function cancelBounty(uint256 _bountyId) external {
        Bounty storage bounty = bounties[_bountyId];
        require(msg.sender == bounty.creator, "Only creator can cancel");
        require(!bounty.isCompleted, "Cannot cancel completed bounty");

        uint256 reward = bounty.reward;

        bounty.isFunded = false;
        bounty.reward = 0;
        bounty.assignee = address(0);

        if (reward > 0) {
            (bool sent, ) = bounty.creator.call{value: reward}("");
            require(sent, "Failed to refund creator");
        }

        emit BountyCancelled(_bountyId);
    }
}
