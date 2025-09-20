import {BrowserProvider, Contract} from 'ethers'

//INTERNAL IMPORTS
import {GovernTokenABI ,GovTokenAddr} from '../Constant/index'

//Fetching smart contract 
const fetchGovernTokenContract =(signerOrProvider)=>
    new Contract(GovernTokenABI , GovTokenAddr , signerOrProvider)

export const mintTokens = async (to, amount) => {
    try {
      // Connect to MetaMask
      const provider = new BrowserProvider(window.ethereum);
      await provider.send("eth_requestAccounts", []); // prompt user wallet connect
      const signer = await provider.getSigner();
  
      // Get contract with signer
      const contract = fetchGovernTokenContract(signer);
  
      // Convert amount to wei (because ERC20 works in smallest unit)
      const decimals = await contract.decimals();
      const tokenAmount = BigInt(amount) * BigInt(10 ** decimals);
  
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
  
      // Get delegatee
      const delegatee = await contract.delegates(account);
      console.log(`➡️ Delegated to: ${delegatee}`);
  
      return { votes: votes.toString(), delegatee };
    } catch (err) {
      console.error("❌ Failed to fetch voting power:", err);
    }
  };
  