import { BrowserProvider, Contract } from "ethers";
import { AgroContractAddr, AgroContractABI } from "../Constant/index";

const fetchAgroContract = (signerOrProvider) =>
  new Contract(AgroContractAddr, AgroContractABI, signerOrProvider);

export const createAgroProposal = async (id, plant, fish, fishCount, expense, proposer, date) => {
  try {
    if (!window.ethereum) throw new Error("MetaMask not found");

    const provider = new BrowserProvider(window.ethereum);
    await provider.send("eth_requestAccounts", []);
    const signer = await provider.getSigner();

    const contract = fetchAgroContract(signer);

    const tx = await contract.registerAgro(
        
      id,
      plant,
      fish,
      fishCount.toString(),
      expense,
      proposer,
      date
    );

    console.log("📤 Transaction sent:", tx.hash);
    await tx.wait();
    console.log("✅ Agro Proposal stored on-chain:", tx.hash);

    return tx.hash;
  } catch (err) {
    console.error("❌ Failed to create agro proposal:", err);
    throw err;
  }
};
