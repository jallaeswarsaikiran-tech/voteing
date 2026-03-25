require('dotenv').config();
const { ethers } = require('ethers');

const contractAddress = "0x7DE9980A72062d845C08B04783A471E469E592ac";
const infuraUrl = `https://sepolia.infura.io/v3/${process.env.INFURA_PROJECT_ID}`;

async function checkContract() {
  console.log('🔍 Checking Contract on Sepolia...\n');
  
  try {
    const provider = new ethers.JsonRpcProvider(infuraUrl);
    
    // Check network
    const network = await provider.getNetwork();
    console.log(`📡 Network: ${network.name} (Chain ID: ${network.chainId})`);
    console.log(`📍 Contract Address: ${contractAddress}\n`);
    
    // Check if contract exists
    const code = await provider.getCode(contractAddress);
    
    if (code === '0x') {
      console.log('❌ CONTRACT NOT FOUND ON SEPOLIA!');
      console.log('\nThis contract address does not exist on Sepolia testnet.');
      console.log('\n📝 Possible reasons:');
      console.log('1. Contract was deployed on a different network (Ganache, Mainnet, etc.)');
      console.log('2. Contract has not been deployed yet');
      console.log('3. Wrong contract address');
      console.log('\n✅ Solution:');
      console.log('Deploy the contract to Sepolia using: node deploy.js');
      console.log('Then update the contract address in client/src/utils/Constant.js');
    } else {
      console.log('✅ CONTRACT FOUND ON SEPOLIA!');
      console.log(`\n📦 Contract bytecode length: ${code.length} characters`);
      console.log(`\n🔗 View on Etherscan:`);
      console.log(`https://sepolia.etherscan.io/address/${contractAddress}`);
      
      // Try to get transaction count
      const txCount = await provider.getTransactionCount(contractAddress);
      console.log(`\n📊 Transaction count: ${txCount}`);
    }
    
  } catch (error) {
    console.error('❌ Error:', error.message);
  }
}

checkContract();
