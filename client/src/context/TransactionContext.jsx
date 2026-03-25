
import React, { useState, useEffect } from "react";
import { ethers } from 'ethers';
import { contractABI, contractAddress } from "../utils/Constant";

export const TransactionContext = React.createContext();

const { ethereum } = window;

export const TransactionProvider = ({ children }) => {
  const [currentAccount, setCurrentAccount] = useState("");
  const [transactionCount, setTransactionCount] = useState(localStorage.getItem("transactionCount"));
  const [transactions, setTransactions] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isConnecting, setIsConnecting] = useState(false); // Prevent multiple connection attempts

  // Check if MetaMask is installed
  const checkIfWalletIsConnected = async () => {
    try {
      if (!ethereum) {
        console.log("MetaMask not detected");
        return;
      }

      const accounts = await ethereum.request({ method: "eth_accounts" });

      if (accounts.length) {
        setCurrentAccount(accounts[0]);
        console.log("Wallet already connected:", accounts[0]);
      } else {
        console.log("No authorized account found");
      }
    } catch (error) {
      console.error("Error checking wallet connection:", error);
    }
  };

  // Check network
  const checkNetwork = async () => {
    try {
      if (!ethereum) return { valid: false, message: "MetaMask not installed" };

      const chainId = await ethereum.request({ method: 'eth_chainId' });
      console.log("Current network chainId:", chainId);

      // Sepolia testnet is 0xaa36a7 (11155111)
      const SEPOLIA_CHAIN_ID = '0xaa36a7';
      
      if (chainId !== SEPOLIA_CHAIN_ID) {
        console.log(`Wrong network detected. Current: ${chainId}, Required: ${SEPOLIA_CHAIN_ID}`);
        
        // Show user-friendly alert
        const currentNetworkName = {
          '0x1': 'Ethereum Mainnet',
          '0x5': 'Goerli Testnet',
          '0x89': 'Polygon',
          '0x539': 'Ganache Local'
        }[chainId] || `Unknown Network (${chainId})`;
        
        alert(`⚠️ Wrong Network Detected!\n\nCurrent: ${currentNetworkName}\nRequired: Sepolia Test Network\n\nMetaMask will now prompt you to switch networks.\nClick "Switch network" in the popup.`);
        
        // Try to switch to Sepolia
        try {
          await ethereum.request({
            method: 'wallet_switchEthereumChain',
            params: [{ chainId: SEPOLIA_CHAIN_ID }],
          });
          console.log("Successfully switched to Sepolia network");
          alert("✅ Switched to Sepolia Test Network!\n\nYou can now proceed with voting.");
          return { valid: true };
        } catch (switchError) {
          console.error("Switch network error:", switchError);
          
          // This error code indicates that the chain has not been added to MetaMask
          if (switchError.code === 4902) {
            alert("Sepolia network not found in MetaMask.\n\nAdding Sepolia network now...");
            
            try {
              await ethereum.request({
                method: 'wallet_addEthereumChain',
                params: [
                  {
                    chainId: SEPOLIA_CHAIN_ID,
                    chainName: 'Sepolia Test Network',
                    nativeCurrency: {
                      name: 'Sepolia ETH',
                      symbol: 'ETH',
                      decimals: 18,
                    },
                    rpcUrls: ['https://sepolia.infura.io/v3/9b2f3c146a3b4c3fa7294d37c44fa36c'],
                    blockExplorerUrls: ['https://sepolia.etherscan.io/'],
                  },
                ],
              });
              console.log("Added and switched to Sepolia network");
              alert("✅ Sepolia network added!\n\nYou can now proceed with voting.");
              return { valid: true };
            } catch (addError) {
              console.error("Add network error:", addError);
              return {
                valid: false,
                message: "❌ Failed to add Sepolia network.\n\nPlease add it manually:\n1. Open MetaMask\n2. Settings → Networks → Add Network\n3. Use Chain ID: 11155111"
              };
            }
          }
          
          // User rejected the switch
          if (switchError.code === 4001) {
            return {
              valid: false,
              message: "❌ Network switch rejected.\n\nYou must switch to Sepolia Test Network to vote.\n\n1. Open MetaMask\n2. Click network dropdown at top\n3. Select 'Sepolia test network'"
            };
          }
          
          return {
            valid: false,
            message: `❌ Please switch to Sepolia Test Network manually.\n\nCurrent: ${currentNetworkName}\nRequired: Sepolia Test Network\n\nSteps:\n1. Open MetaMask\n2. Click network dropdown\n3. Select 'Sepolia test network'`
          };
        }
      }

      console.log("✅ Already on Sepolia network");
      return { valid: true };
    } catch (error) {
      console.error("Network check error:", error);
      return { valid: false, message: error.message };
    }
  };

  const createEthereumContract = async () => {
    try {
      if (!ethereum) throw new Error("MetaMask not installed");
      
      // Force provider to refresh network info
      const provider = new ethers.providers.Web3Provider(ethereum, "any");
      
      // Explicitly detect network
      await provider.detectNetwork();
      const network = await provider.getNetwork();
      console.log("Provider network:", network);
      console.log("Contract address:", contractAddress);
      
      // Verify we're on Sepolia
      if (network.chainId !== 11155111) {
        throw new Error(`Wrong network! Expected Sepolia (11155111) but got ${network.chainId}. Please switch to Sepolia in MetaMask.`);
      }
      
      const signer = provider.getSigner();
      const signerAddress = await signer.getAddress();
      console.log("Signer address:", signerAddress);
      
      const transactionContract = new ethers.Contract(contractAddress, contractABI, signer);

      return transactionContract;
    } catch (error) {
      console.error("Error creating contract:", error);
      throw error;
    }
  };

  const connectWallet = async () => {
    try {
      if (!ethereum) {
        alert("Please install MetaMask!\n\n1. Visit https://metamask.io\n2. Install the extension\n3. Create or import a wallet\n4. Refresh this page");
        return { valid: false, message: "MetaMask not installed" };
      }

      // Prevent multiple simultaneous connection attempts
      if (isConnecting) {
        console.log("Connection already in progress, skipping...");
        return { valid: false, message: "Connection already in progress" };
      }

      // If already connected, just verify network
      if (currentAccount) {
        console.log("Wallet already connected:", currentAccount);
        const networkCheck = await checkNetwork();
        return networkCheck.valid 
          ? { valid: true, account: currentAccount }
          : { valid: false, message: networkCheck.message };
      }

      setIsConnecting(true);

      // Check and switch network BEFORE connecting wallet
      console.log("Checking network before wallet connection...");
      const networkCheck = await checkNetwork();
      if (!networkCheck.valid) {
        setIsConnecting(false);
        alert(networkCheck.message);
        return { valid: false, message: networkCheck.message };
      }

      setIsLoading(true);

      const accounts = await ethereum.request({
        method: "eth_requestAccounts",
      });

      setCurrentAccount(accounts[0]);
      console.log("Wallet connected:", accounts[0]);

      setIsLoading(false);
      setIsConnecting(false);
      return { valid: true, account: accounts[0] };
    } catch (error) {
      setIsLoading(false);
      setIsConnecting(false);
      console.error("Wallet connection error:", error);
      
      if (error.code === 4001) {
        alert("Connection rejected. Please approve the connection in MetaMask.");
        return { valid: false, message: "User rejected connection" };
      }
      
      if (error.code === -32002) {
        alert("A connection request is already pending.\n\nPlease:\n1. Check MetaMask for any open popups\n2. Approve or reject the pending request\n3. Try again");
        return { valid: false, message: "Request already pending" };
      }
      
      alert("Failed to connect wallet: " + error.message);
      return { valid: false, message: error.message };
    }
  };

  const sendTransaction = async (election_id, candidate_id, user_id) => {
    try {
      if (!ethereum) {
        return { valid: false, mess: "MetaMask not installed. Please install MetaMask extension." };
      }

      // Validate parameters first
      if (!election_id || !candidate_id || !user_id) {
        console.error("Missing transaction parameters:", { election_id, candidate_id, user_id });
        return { 
          valid: false, 
          mess: `Missing required parameters:\n- Election ID: ${election_id || 'MISSING'}\n- Candidate ID: ${candidate_id || 'MISSING'}\n- User ID: ${user_id || 'MISSING'}` 
        };
      }

      // Ensure parameters are strings
      const validElectionId = String(election_id);
      const validCandidateId = String(candidate_id);
      const validUserId = String(user_id);

      console.log("Validated transaction parameters:", {
        election_id: validElectionId,
        candidate_id: validCandidateId,
        user_id: validUserId
      });

      // Check network FIRST before anything else
      console.log("Checking network before transaction...");
      const networkCheck = await checkNetwork();
      if (!networkCheck.valid) {
        return { valid: false, mess: networkCheck.message };
      }

      // Ensure wallet is connected
      if (!currentAccount) {
        const connection = await connectWallet();
        if (!connection.valid) {
          return { valid: false, mess: "Please connect your wallet first" };
        }
      }

      setIsLoading(true);

      const transactionsContract = await createEthereumContract();

      console.log("Sending transaction with params:", {
        receiver: currentAccount,
        user_id: validUserId,
        election_id: validElectionId,
        candidate_id: validCandidateId
      });

      // Send transaction with validated parameters
      const transactionHash = await transactionsContract.addToBlockchain(
        currentAccount, // receiver address
        validUserId,
        validElectionId,
        validCandidateId
      );

      console.log(`Transaction submitted: ${transactionHash.hash}`);
      console.log("Waiting for confirmation...");

      // Wait for transaction to be mined
      const receipt = await transactionHash.wait();
      
      console.log(`Transaction confirmed in block ${receipt.blockNumber}`);
      console.log(`Gas used: ${receipt.gasUsed.toString()}`);

      // Update transaction count
      const transactionsCount = await transactionsContract.getTransactionCount();
      setTransactionCount(transactionsCount.toNumber());
      localStorage.setItem("transactionCount", transactionsCount.toNumber());

      setIsLoading(false);
      return { 
        valid: true, 
        mess: "Transaction Successful",
        hash: transactionHash.hash,
        blockNumber: receipt.blockNumber
      };

    } catch (error) {
      setIsLoading(false);
      console.error("Transaction error:", error);
      
      // Handle specific error types
      if (error.code === "ACTION_REJECTED" || error.code === 4001) {
        return { valid: false, mess: "Transaction rejected by user" };
      } 
      
      if (error.code === "INSUFFICIENT_FUNDS" || error.message?.includes("insufficient funds")) {
        return { 
          valid: false, 
          mess: "Insufficient funds for gas. Please add ETH to your wallet.\n\nFor Ganache: Use one of the pre-funded accounts\nFor Sepolia: Get test ETH from https://sepoliafaucet.com/" 
        };
      }
      
      if (error.message?.includes("nonce")) {
        return { 
          valid: false, 
          mess: "Nonce error. Please reset your MetaMask account:\n\nSettings → Advanced → Reset Account" 
        };
      }
      
      if (error.message?.includes("network")) {
        return { 
          valid: false, 
          mess: "Network error. Please check:\n1. MetaMask is connected\n2. You're on the correct network\n3. Your internet connection" 
        };
      }

      if (error.message?.includes("execution reverted")) {
        return {
          valid: false,
          mess: "Smart contract error. The transaction was reverted.\n\nPossible reasons:\n- Contract not deployed\n- Invalid parameters\n- Contract logic error"
        };
      }
      
      return { 
        valid: false, 
        mess: `Transaction failed: ${error.message || "Unknown error"}\n\nPlease check console for details.` 
      };
    }
  };

  const getAllTransactions = async () => {
    try {
      if (!ethereum) {
        console.log("MetaMask not available");
        return [];
      }

      const transactionsContract = await createEthereumContract();
      const availableTransactions = await transactionsContract.getAllTransaction();

      const structuredTransactions = availableTransactions.map((transaction) => ({
        addressFrom: transaction.from,
        addressTo: transaction.receiver,
        timestamp: new Date(transaction.timestamp.toNumber() * 1000).toLocaleString(),
        election_id: transaction.election_id,
        candidate_id: transaction.candidate_id,
        user_id: transaction.user_id,
      }));

      setTransactions(structuredTransactions);
      return structuredTransactions;
    } catch (error) {
      console.error("Error fetching transactions:", error);
      return [];
    }
  };

  // Listen for account changes
  useEffect(() => {
    if (ethereum) {
      ethereum.on('accountsChanged', (accounts) => {
        if (accounts.length > 0) {
          setCurrentAccount(accounts[0]);
          console.log("Account changed to:", accounts[0]);
        } else {
          setCurrentAccount("");
          console.log("Wallet disconnected");
        }
      });

      ethereum.on('chainChanged', () => {
        console.log("Network changed, reloading...");
        window.location.reload();
      });

      checkIfWalletIsConnected();
    }

    return () => {
      if (ethereum) {
        ethereum.removeAllListeners('accountsChanged');
        ethereum.removeAllListeners('chainChanged');
      }
    };
  }, []);

  return (
    <TransactionContext.Provider
      value={{
        connectWallet,
        currentAccount,
        sendTransaction,
        getAllTransactions,
        transactions,
        isLoading,
        checkNetwork,
      }}
    >
      {children}
    </TransactionContext.Provider>
  );
};
