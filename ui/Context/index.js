import { BrowserProvider, Contract, ethers } from "ethers";
import axios from "axios";

//INTERNAL IMPORTS
import {
  GovernTokenABI,
  GovTokenAddr,
  AgroContractAddr,
  AgroContractABI,
  GovernContractAddr,
  GovernContractABI,
  GovernorDeployBlock,
  YieldTokenABI,
  YieldTokenAddr,
  MarketplaceABI,
  MarketplaceAddr,
} from "../Constant/index";

//Fetching smart contract
const fetchGovernTokenContract = (signerOrProvider) =>
  new Contract(GovTokenAddr, GovernTokenABI, signerOrProvider);

const fetchAgroContract = (signerOrProvider) =>
  new Contract(AgroContractAddr, AgroContractABI, signerOrProvider);

const fetchGovernContract = (signerOrProvider) =>
  new Contract(GovernContractAddr, GovernContractABI, signerOrProvider);

const fetchYieldTokenContract = (signerOrProvider) =>
  new Contract(YieldTokenAddr, YieldTokenABI, signerOrProvider);

const fetchMarketplaceContract = (signerOrProvider) =>
  new Contract(MarketplaceAddr, MarketplaceABI, signerOrProvider);

export const getUnitOnChainData = async (unitId) => {
  try {
    const provider = new BrowserProvider(window.ethereum);
    const contract = fetchMarketplaceContract(provider);
    const unit = await contract.units(unitId);

    return {
      totalShares: Number(unit.totalShares),
      pricePerShare: Number(unit.pricePerShare),
      soldShares: Number(unit.soldShares),
      active: unit.active,
    };
  } catch (err) {
    console.error(`Could not fetch on-chain data for unit ${unitId}:`, err);
    return null;
  }
};

export const getMySharesAcrossUnits = async (account) => {
  try {
    const res = await axios.get("http://localhost:8000/marketplace");
    const allUnits = res.data;

    const provider = new BrowserProvider(window.ethereum);
    const contract = fetchMarketplaceContract(provider);

    const owned = await Promise.all(
      allUnits.map(async (u) => {
        try {
          const balance = await contract.balanceOf(account, u.unitId);
          return {
            unitId: u.unitId,
            title: u.title,
            pricePerShare: u.pricePerShare,
            balance: Number(balance),
          };
        } catch (err) {
          console.error(`Could not check balance for unit ${u.unitId}:`, err);
          return null;
        }
      })
    );

    // Only keep units where this wallet actually holds shares
    return owned.filter((u) => u && u.balance > 0);
  } catch (err) {
    console.error("❌ Failed to fetch owned shares:", err);
    return [];
  }
};

export const mintTokens = async (to, amount) => {
  try {
    const provider = new BrowserProvider(window.ethereum);
    await provider.send("eth_requestAccounts", []);
    const signer = await provider.getSigner();

    const contract = fetchGovernTokenContract(signer);

    const decimals = await contract.decimals();
    const tokenAmount = BigInt(amount) * 10n ** BigInt(decimals);

    const tx = await contract.mint(to, tokenAmount);
    console.log("Transaction sent:", tx.hash);

    await tx.wait();
    console.log(`✅ Minted ${amount} tokens to ${to}`);
  } catch (err) {
    console.error("❌ Mint failed:", err);
    throw err; // ✅ now propagates so callers know it failed
  }
};

export const delegateTokens = async (delegatee) => {
  try {
    const provider = new BrowserProvider(window.ethereum);
    await provider.send("eth_requestAccounts", []);
    const signer = await provider.getSigner();

    const contract = fetchGovernTokenContract(signer);

    const tx = await contract.delegate(delegatee);
    console.log("Delegating to:", delegatee, "tx:", tx.hash);

    await tx.wait();
    console.log(`✅ Delegated votes to ${delegatee}`);
  } catch (err) {
    console.error("❌ Delegate failed:", err);
    throw err; // ✅ now propagates so callers know it failed
  }
};

export const checkVotingPower = async (account) => {
  try {
    const provider = new BrowserProvider(window.ethereum);
    const contract = fetchGovernTokenContract(provider);

    const votes = await contract.getVotes(account);
    console.log(`🗳 Voting power of ${account}:`, votes.toString());

    return { votes: votes.toString() };
  } catch (err) {
    console.error("❌ Failed to fetch voting power:", err);
    return { votes: "0" };
  }
};

export const createProposal = async (
  plant,
  fishType,
  noOfFish,
  amount,
  walletAddress,
  title
) => {
  try {
    if (!window.ethereum) throw new Error("MetaMask not found");

    const provider = new BrowserProvider(window.ethereum);
    await provider.send("eth_requestAccounts", []);
    const signer = await provider.getSigner();

    const agroContract = fetchAgroContract(signer);
    const governContract = fetchGovernContract(signer);

    const transCallData = agroContract.interface.encodeFunctionData(
      "registerAgro",
      [
        0,
        plant,
        fishType,
        noOfFish.toString(),
        amount,
        walletAddress,
        new Date().toISOString(),
      ]
    );

    const proposeTx = await governContract.propose(
      [agroContract.target],
      [0],
      [transCallData],
      title
    );

    const receipt = await proposeTx.wait();

    const logs = receipt.logs
      .map((log) => {
        try {
          return governContract.interface.parseLog(log);
        } catch {
          return null;
        }
      })
      .filter((log) => log && log.name === "ProposalCreated");

    if (logs.length === 0) throw new Error("ProposalCreated event not found");

    const proposalId = logs[0].args.proposalId;
    console.log("✅ Proposal ID:", proposalId.toString());

    let pState = await governContract.state(proposalId);
    console.log(`State of contract: ${pState}`);

    return {
      proposalId: proposalId.toString(),
      targets: [agroContract.target],
      values: ["0"],
      calldatas: [transCallData],
    };

  } catch (err) {
    console.error("❌ Failed to create proposal:", err);
    throw err;
  }
};

export const castVote = async (proposalId, support, reason) => {
  try {
    if (!window.ethereum) throw new Error("MetaMask not found");

    const provider = new BrowserProvider(window.ethereum);
    await provider.send("eth_requestAccounts", []);
    const signer = await provider.getSigner();

    const governContract = fetchGovernContract(signer);

    console.log(support);

    const tx = await governContract.castVoteWithReason(
      proposalId,
      support,
      reason
    );
    await tx.wait(1);

    console.log(
      `✅ Voted ${support === 1 ? "for" : "against"} proposal ${proposalId}`
    );
    return true;
  } catch (error) {
    console.error("❌ Voting error:", error);
    return false;
  }
};

export const fetchProposals = async () => {
  try {
    if (!window.ethereum) throw new Error("MetaMask not found");

    const provider = new BrowserProvider(window.ethereum);
    const governContract = new Contract(
      GovernContractAddr,
      GovernContractABI,
      provider
    );

    const filter = governContract.filters.ProposalCreated();

    const latestBlock = await provider.getBlockNumber();
    const CHUNK_SIZE = 10; // Alchemy free tier's eth_getLogs limit

    let allEvents = [];
    for (
      let start = GovernorDeployBlock;
      start <= latestBlock;
      start += CHUNK_SIZE
    ) {
      const end = Math.min(start + CHUNK_SIZE - 1, latestBlock);
      const chunkEvents = await governContract.queryFilter(filter, start, end);
      allEvents = allEvents.concat(chunkEvents);
    }

    const proposals = await Promise.all(
      allEvents.map(async (e) => {
        const {
          proposalId,
          description,
          proposer,
          targets,
          values,
          calldatas,
        } = e.args;
        const state = await governContract.state(proposalId);

        const toPlainArray = (field) => {
          if (!field) return [];
          try {
            return Array.from(field).map((x) => x.toString());
          } catch {
            return [field.toString()];
          }
        };

        return {
          id: proposalId.toString(),
          title: description,
          proposer,
          targets: toPlainArray(targets),
          values: toPlainArray(values),
          calldatas: toPlainArray(calldatas),
          status: Number(state),
        };
      })
    );

    return proposals;
  } catch (err) {
    console.error("❌ Failed to fetch proposals:", err);
    return [];
  }
};
export const fetchProposalsFromDB = async () => {
  try {
    const res = await axios.get("http://localhost:8000/proposals");
    const dbProposals = res.data;

    if (!window.ethereum) throw new Error("MetaMask not found");
    const provider = new BrowserProvider(window.ethereum);
    const governContract = new Contract(
      GovernContractAddr,
      GovernContractABI,
      provider
    );

    const proposals = await Promise.all(
      dbProposals.map(async (p) => {
        let status = 0;
        let votesFor = 0;
        let votesAgainst = 0;

        try {
          status = await governContract.state(p.id);
        } catch (err) {
          console.error(`Could not fetch state for proposal ${p.id}:`, err);
        }

        try {
          const [againstVotes, forVotes] = await governContract.proposalVotes(p.id);
          votesFor = Number(ethers.formatUnits(forVotes, 18));
          votesAgainst = Number(ethers.formatUnits(againstVotes, 18));
        } catch (err) {
          console.error(`Could not fetch votes for proposal ${p.id}:`, err);
        }

      let quorum = 0;
try {
  const snapshotBlock = await governContract.proposalSnapshot(p.id);
  const quorumRaw = await governContract.quorum(snapshotBlock);
  quorum = Number(ethers.formatUnits(quorumRaw, 18));
} catch (err) {
  console.error(`Could not fetch quorum for proposal ${p.id}:`, err);
}

let timeLeft = "N/A";
let hasVoted = false;
try {
  const deadlineBlock = await governContract.proposalDeadline(p.id);
  const currentBlock = await provider.getBlockNumber();
  const blocksLeft = Number(deadlineBlock) - currentBlock;

  if (blocksLeft <= 0) {
    timeLeft = "Voting closed";
  } else {
    const secondsLeft = blocksLeft * 12; // Hoodi ~12 sec/block
    const minutes = Math.floor(secondsLeft / 60);
    timeLeft = minutes > 0 ? `${minutes} min` : `${secondsLeft} sec`;
  }
} catch (err) {
  console.error(`Could not fetch deadline for proposal ${p.id}:`, err);
}

try {
  const account = await window.ethereum.request({ method: "eth_accounts" });
  if (account && account[0]) {
    hasVoted = await governContract.hasVoted(p.id, account[0]);
  }
} catch (err) {
  console.error(`Could not check hasVoted for proposal ${p.id}:`, err);
}

return {
  id: p.id,
  title: p.title,
  proposer: p.proposer,
  targets: p.targets || [],
  values: p.values || [],
  calldatas: p.calldatas || [],
  status: Number(status),
  votesFor,
  votesAgainst,
  totalVotes: votesFor + votesAgainst,
  quorum,
  timeLeft,
  hasVoted,
  proposedChanges: {
    Plant: p.plant,
    "Fish Type": p.fishType,
    "Number of Fish": p.noOfFish,
    "Amount (INR)": p.amount,
  },
};
      })
    );

    return proposals;
  } catch (err) {
    console.error("❌ Failed to fetch proposals from backend:", err);
    return [];
  }
};
export const queueProposal = async (
  targets,
  values,
  calldatas,
  description
) => {
  try {
    const provider = new BrowserProvider(window.ethereum);
    await provider.send("eth_requestAccounts", []);
    const signer = await provider.getSigner();

    const governor = fetchGovernContract(signer);
    console.log("🧩 Raw values received in queueProposal:", values);

    const cleanValues = Array.isArray(values)
      ? values.map((v) => BigInt(v || 0))
      : [BigInt(values || 0)];

    console.log("values after mapping ", cleanValues);

    const descriptionHash = ethers.id(
      description || "Default Proposal Description"
    );
    console.log("📦 Queueing proposal...");

    const tx = await governor.queue(targets, [0], calldatas, descriptionHash);
    await tx.wait();

    console.log("✅ Proposal queued successfully!");
    return tx.hash;
  } catch (err) {
    console.error("❌ Error queueing proposal:", err);
    throw err;
  }
};

export const executeProposal = async (
  targets,
  values,
  calldatas,
  description
) => {
  try {
    const provider = new BrowserProvider(window.ethereum);
    await provider.send("eth_requestAccounts", []);
    const signer = await provider.getSigner();

    const governor = fetchGovernContract(signer);

    console.log("🚀 Executing proposal...");
    const tx = await governor.execute(
      targets,
      [0],
      calldatas,
      ethers.id(description)
    );
    await tx.wait();

    console.log("✅ Proposal executed successfully!");
    return tx.hash;
  } catch (err) {
    console.error("❌ Error executing proposal:", err);
    throw err;
  }
};

export const getAgroData = async (id) => {
  try {
    if (!window.ethereum) throw new Error("MetaMask not found");

    const provider = new ethers.BrowserProvider(window.ethereum);
    const contract = new ethers.Contract(
      AgroContractAddr,
      AgroContractABI,
      provider
    );

    const agroData = await contract.Agro(id);

    const formattedData = {
      plant: agroData.plant,
      fish: agroData.fish,
      fishcount: agroData.fishcount,
      expense: agroData.expense.toString(),
      proposer: agroData.proposer,
      date: agroData.date,
    };

    return formattedData;
  } catch (err) {
    console.error("❌ Failed to fetch Agro data:", err);
    return false;
  }
};

// Admin-only: mint YieldToken to a wallet (needed before anyone can buy marketplace shares)
export const mintYieldToken = async (to, amount) => {
  try {
    const provider = new BrowserProvider(window.ethereum);
    await provider.send("eth_requestAccounts", []);
    const signer = await provider.getSigner();
    const contract = fetchYieldTokenContract(signer);

    const decimals = await contract.decimals(); // YieldToken uses 2 decimals, not 18
    const tokenAmount = BigInt(amount) * 10n ** BigInt(decimals);

    const tx = await contract.mint(to, tokenAmount);
    await tx.wait();
    console.log(`✅ Minted ${amount} YieldToken to ${to}`);
  } catch (err) {
    console.error("❌ YieldToken mint failed:", err);
    throw err;
  }
};

// Admin-only: create a new marketplace unit for an executed proposal
export const createMarketplaceUnit = async (totalShares, pricePerShare, farmerAddress) => {
  try {
    const provider = new BrowserProvider(window.ethereum);
    await provider.send("eth_requestAccounts", []);
    const signer = await provider.getSigner();
    const contract = fetchMarketplaceContract(signer);

    const tx = await contract.createUnit(totalShares, pricePerShare, farmerAddress);
    const receipt = await tx.wait();

    const logs = receipt.logs
      .map((log) => {
        try {
          return contract.interface.parseLog(log);
        } catch {
          return null;
        }
      })
      .filter((log) => log && log.name === "UnitCreated");

    if (logs.length === 0) throw new Error("UnitCreated event not found");

    const unitId = logs[0].args.unitId;
    console.log("✅ Marketplace unit created, unitId:", unitId.toString());

    return unitId.toString();
  } catch (err) {
    console.error("❌ Failed to create marketplace unit:", err);
    throw err;
  }
};

// Buying shares is a two-step process: approve, then buy
export const buyMarketplaceShares = async (unitId, shareAmount, pricePerShare) => {
  try {
    const provider = new BrowserProvider(window.ethereum);
    await provider.send("eth_requestAccounts", []);
    const signer = await provider.getSigner();

    const yieldToken = fetchYieldTokenContract(signer);
    const marketplace = fetchMarketplaceContract(signer);

    const cost = BigInt(shareAmount) * BigInt(pricePerShare);

    // Step 1: approve the marketplace to pull the cost from the buyer's YieldToken balance
    const approveTx = await yieldToken.approve(MarketplaceAddr, cost);
    await approveTx.wait();
    console.log("✅ Approved marketplace to spend YieldToken");

    // Step 2: actually buy the shares
    const buyTx = await marketplace.buyShares(unitId, shareAmount);
    const receipt = await buyTx.wait();
    console.log("✅ Shares purchased, tx:", receipt.hash);
    return receipt.hash;
  } catch (err) {
    console.error("❌ Failed to buy shares:", err);
    throw err;
  }
};

// Farmer-only: withdraw collected funds for their unit
export const withdrawMarketplaceFunds = async (unitId) => {
  try {
    const provider = new BrowserProvider(window.ethereum);
    await provider.send("eth_requestAccounts", []);
    const signer = await provider.getSigner();
    const contract = fetchMarketplaceContract(signer);

    const tx = await contract.withdrawFunds(unitId);
    const receipt = await tx.wait();
    console.log("✅ Funds withdrawn, tx:", receipt.hash);
    return receipt.hash;
  } catch (err) {
    console.error("❌ Failed to withdraw funds:", err);
    throw err;
  }
};