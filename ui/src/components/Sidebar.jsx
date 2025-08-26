const [currentAccount, setCurrentAccount] = useState("");

const connectWallet = async () => {
  if (!window.ethereum) {
    alert("Please install MetaMask!");
    return;
  }
  try {
    const accounts = await window.ethereum.request({
      method: "eth_requestAccounts",
    });
    setCurrentAccount(accounts[0]);
  } catch (error) {
    console.log("Error connecting wallet:", error);
  }
};

const checkIfWalletConnected = async () => {
  if (!window.ethereum) return;
  try {
    const accounts = await window.ethereum.request({
      method: "eth_accounts",
    });
    if (accounts.length) {
      setCurrentAccount(accounts[0]);
    }
  } catch (error) {
    console.log("Error checking wallet connection:", error);
  }
};

useEffect(() => {
  checkIfWalletConnected();

  // Listen for account changes)}
  window.ethereum?.on("accountsChanged", (accounts) => {
    setCurrentAccount(accounts[0] || "");
  });

  // Listen for network changes
  window.ethereum?.on("chainChanged", () => {
    window.location.reload();
  });
}, []);