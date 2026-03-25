import React, { useState, useEffect } from "react";
import { Box, Chip } from "@mui/material";
import CheckCircleIcon from "@mui/icons-material/CheckCircle";
import ErrorIcon from "@mui/icons-material/Error";

const NetworkStatus = () => {
  const [network, setNetwork] = useState(null);
  const [isCorrect, setIsCorrect] = useState(false);
  const [chainId, setChainId] = useState(null);

  useEffect(() => {
    const checkNetwork = async () => {
      if (window.ethereum) {
        try {
          // Force fresh network check
          const currentChainId = await window.ethereum.request({ 
            method: 'eth_chainId' 
          });
          
          console.log("NetworkStatus - Raw chainId:", currentChainId);
          setChainId(currentChainId);
          
          const chainIdDecimal = parseInt(currentChainId, 16);
          console.log("NetworkStatus - Decimal chainId:", chainIdDecimal);
          
          // Sepolia is 11155111 (0xaa36a7)
          const isSepolia = chainIdDecimal === 11155111;
          console.log("NetworkStatus - Is Sepolia?", isSepolia);
          
          setIsCorrect(isSepolia);
          
          const networkNames = {
            1: 'Ethereum Mainnet',
            11155111: 'Sepolia Testnet',
            5: 'Goerli Testnet',
            137: 'Polygon',
            1337: 'Ganache Local'
          };
          
          const networkName = networkNames[chainIdDecimal] || `Unknown (${chainIdDecimal})`;
          console.log("NetworkStatus - Network name:", networkName);
          
          setNetwork(networkName);
        } catch (error) {
          console.error("NetworkStatus - Error checking network:", error);
        }
      } else {
        console.log("NetworkStatus - window.ethereum not found");
      }
    };

    // Check immediately
    checkNetwork();
    
    // Check every 2 seconds to catch changes
    const interval = setInterval(checkNetwork, 2000);

    // Listen for network changes
    if (window.ethereum) {
      const handleChainChanged = (newChainId) => {
        console.log("NetworkStatus - Network changed to:", newChainId);
        checkNetwork();
      };
      
      window.ethereum.on('chainChanged', handleChainChanged);
      
      return () => {
        clearInterval(interval);
        if (window.ethereum.removeListener) {
          window.ethereum.removeListener('chainChanged', handleChainChanged);
        }
      };
    }
    
    return () => clearInterval(interval);
  }, []);

  if (!network) {
    return (
      <Box
        sx={{
          position: "fixed",
          top: 16,
          right: 16,
          zIndex: 9999
        }}
      >
        <Chip
          label="Checking network..."
          sx={{
            fontWeight: 600,
            fontSize: "0.85rem",
            boxShadow: "0 4px 12px rgba(0,0,0,0.15)"
          }}
        />
      </Box>
    );
  }

  return (
    <Box
      sx={{
        position: "fixed",
        top: 16,
        right: 16,
        zIndex: 9999
      }}
    >
      <Chip
        icon={isCorrect ? <CheckCircleIcon /> : <ErrorIcon />}
        label={`${network} ${chainId ? `(${chainId})` : ''}`}
        color={isCorrect ? "success" : "error"}
        sx={{
          fontWeight: 600,
          fontSize: "0.85rem",
          boxShadow: "0 4px 12px rgba(0,0,0,0.15)"
        }}
        onClick={() => {
          console.log("Current chainId:", chainId);
          console.log("Is Sepolia?", isCorrect);
          if (!isCorrect) {
            alert(`Current Network: ${network}\nChain ID: ${chainId}\n\nRequired: Sepolia Testnet\nChain ID: 0xaa36a7\n\nPlease switch to Sepolia in MetaMask.`);
          }
        }}
      />
    </Box>
  );
};

export default NetworkStatus;
