require('dotenv').config();
const { ethers } = require('ethers');
const fs = require('fs');
const path = require('path');

async function deploy() {
  try {
    console.log('🚀 Starting deployment to Sepolia...\n');

    // Load contract
    const contractPath = path.join(__dirname, 'build/contracts/Transaction.json');
    const contractJson = JSON.parse(fs.readFileSync(contractPath, 'utf8'));
    const abi = contractJson.abi;
    const bytecode = contractJson.bytecode;

    // Setup provider and wallet
    const provider = new ethers.JsonRpcProvider(
      `https://sepolia.infura.io/v3/${process.env.INFURA_PROJECT_ID}`,
      { name: 'sepolia', chainId: 11155111 }
    );

    const wallet = ethers.Wallet.fromPhrase(process.env.MNEMONIC).connect(provider);
    
    console.log('📍 Deploying from address:', wallet.address);
    
    // Check balance
    const balance = await provider.getBalance(wallet.address);
    console.log('💰 Balance:', ethers.formatEther(balance), 'ETH\n');

    if (balance === 0n) {
      console.error('❌ Error: Insufficient balance. Get test ETH from https://sepoliafaucet.com/');
      process.exit(1);
    }

    // Deploy contract
    console.log('📝 Deploying contract...');
    const factory = new ethers.ContractFactory(abi, bytecode, wallet);
    const contract = await factory.deploy();
    
    console.log('⏳ Waiting for deployment transaction...');
    await contract.waitForDeployment();
    
    const contractAddress = await contract.getAddress();
    
    console.log('\n✅ Contract deployed successfully!');
    console.log('📍 Contract Address:', contractAddress);
    console.log('🔗 View on Etherscan: https://sepolia.etherscan.io/address/' + contractAddress);
    
    // Update Constant.js
    const constantPath = path.join(__dirname, '../client/src/utils/Constant.js');
    let constantContent = fs.readFileSync(constantPath, 'utf8');
    constantContent = constantContent.replace(
      /export const contractAddress = "0x[a-fA-F0-9]{40}";/,
      `export const contractAddress = "${contractAddress}";`
    );
    fs.writeFileSync(constantPath, constantContent);
    
    console.log('\n✅ Updated client/src/utils/Constant.js with new contract address');
    console.log('\n🎉 Deployment complete! You can now start your application.');
    
  } catch (error) {
    console.error('\n❌ Deployment failed:', error.message);
    if (error.code === 'ETIMEDOUT') {
      console.error('\n💡 Network timeout. Try:');
      console.error('   1. Check your internet connection');
      console.error('   2. Try again in a few minutes');
      console.error('   3. Use a VPN if Infura is blocked in your region');
    }
    process.exit(1);
  }
}

deploy();
