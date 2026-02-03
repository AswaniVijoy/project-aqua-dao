import { BrowserProvider, Contract, ethers } from "ethers";

//INTERNAL IMPORTS
import {
  GovernTokenABI,
  GovTokenAddr,
  AgroContractAddr,
  AgroContractABI,
  GovernContractAddr,
  GovernContractABI,
} from "../Constant/index";

//Fetching smart contract
const fetchGovernTokenContract = (signerOrProvider) =>
  new Contract(GovTokenAddr, GovernTokenABI, signerOrProvider);

const fetchAgroContract = (signerOrProvider) =>
  new Contract(AgroContractAddr, AgroContractABI, signerOrProvider);

const fetchGovernContract = (signerOrProvider) =>
  new Contract(GovernContractAddr, GovernContractABI, signerOrProvider);

export const mintTokens = async (to, amount) => {
  try {
    // Connect to MetaMask
    const provider = new BrowserProvider(window.ethereum);
    await provider.send("eth_requestAccounts", []); // prompt user wallet connect
    const signer = await provider.getSigner();

    const contract = fetchGovernTokenContract(signer);

    // Convert amount to wei (because ERC20 works in smallest unit)
    const decimals = await contract.decimals();
    const tokenAmount = BigInt(amount) * 10n ** BigInt(decimals);

    // Call mint function
    const tx = await contract.mint(to, tokenAmount);
    console.log("Transaction sent:", tx.hash);

    // Wait for confirmation
    await tx.wait();
    console.log(`✅ Minted ${amount} tokens to ${to}`);
  } catch (err) {
    console.error("❌ Mint failed:", err);
  }
};

export const delegateTokens = async (delegatee) => {
  try {
    const provider = new BrowserProvider(window.ethereum);
    await provider.send("eth_requestAccounts", []); // prompt wallet
    const signer = await provider.getSigner();

    const contract = fetchGovernTokenContract(signer);

    // Call delegate function (delegate to self or another address)
    const tx = await contract.delegate(delegatee);
    console.log("Delegating to:", delegatee, "tx:", tx.hash);

    await tx.wait();
    console.log(`✅ Delegated votes to ${delegatee}`);
  } catch (err) {
    console.error("❌ Delegate failed:", err);
  }
};

export const checkVotingPower = async (account) => {
  try {
    const provider = new BrowserProvider(window.ethereum);
    const contract = fetchGovernTokenContract(provider);

    // Get votes
    const votes = await contract.getVotes(account);
    console.log(`🗳 Voting power of ${account}:`, votes.toString());

    return { votes: votes.toString() };
  } catch (err) {
    console.error("❌ Failed to fetch voting power:", err);
  }
};

//Create proposal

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

    // Prepare transaction data for Agro contract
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

    // Create proposal
    const proposeTx = await governContract.propose(
      [agroContract.target], // target contract
      [0], // value
      [transCallData], // calldata
      title
    );

    // Wait for transaction confirmation
    const receipt = await proposeTx.wait();

    // Parse logs manually to get ProposalCreated event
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

    return proposalId.toString();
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

    // ✅ now call the function on the instance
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

// fetching the proposals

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
    const events = await governContract.queryFilter(filter, 0, "latest");

    const proposals = await Promise.all(
      events.map(async (e) => {
        const {
          proposalId,
          description,
          proposer,
          targets,
          values,
          calldatas,
        } = e.args;
        const state = await governContract.state(proposalId);
        // console.log(state);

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

    // console.log("📜 All proposals fetched from events:", proposals);
    return proposals;
  } catch (err) {
    console.error("❌ Failed to fetch proposals:", err);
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
