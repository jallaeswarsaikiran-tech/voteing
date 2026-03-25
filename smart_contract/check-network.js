require('dotenv').config();
const { ethers } = require('ethers');

async function checkNetwork() {
    console.log('🔍 Checking Network Configuration...\n');

    // Check environment variables
    console.log('📋 Environment Variables:');
    console.log('MNEMONIC:', process.env.MNEMONIC ? '✅ Set' : '❌ Not set');
    console.log('INFURA_PROJECT_ID:', process.env.INFURA_PROJECT_ID ? '✅ Set' : '❌ Not set');
    console.log('');

    if (!process.env.MNEMONIC || !process.env.INFURA_PROJECT_ID) {
        console.log('❌ Missing environment variables!');
        return;
    }

    try {
        // Connect to Sepolia (ethers v6 syntax)
        console.log('🌐 Connecting to Sepolia...');
        const provider = new ethers.JsonRpcProvider(
            `https://sepolia.infura.io/v3/${process.env.INFURA_PROJECT_ID}`
        );

        // Get network info
        const network = await provider.getNetwork();
        console.log('✅ Connected to:', network.name);
        console.log('Chain ID:', network.chainId.toString());
        console.log('');

        // Get wallet from mnemonic (ethers v6 syntax)
        console.log('👛 Checking Wallet...');
        const wallet = ethers.Wallet.fromPhrase(process.env.MNEMONIC);
        console.log('Address:', wallet.address);
        console.log('');

        // Check balance
        console.log('💰 Checking Balance...');
        const balance = await provider.getBalance(wallet.address);
        const ethBalance = ethers.formatEther(balance);
        console.log('Balance:', ethBalance, 'ETH');
        console.log('');

        // Check if sufficient for deployment
        if (parseFloat(ethBalance) < 0.01) {
            console.log('⚠️  WARNING: Low balance!');
            console.log('You need at least 0.01 ETH for deployment.');
            console.log('');
            console.log('🚰 Get test ETH from:');
            console.log('1. https://sepoliafaucet.com/ (Alchemy - requires login)');
            console.log('2. https://www.infura.io/faucet/sepolia');
            console.log('3. https://sepolia-faucet.pk910.de/ (PoW faucet)');
            console.log('');
            console.log('Your address:', wallet.address);
        } else {
            console.log('✅ Sufficient balance for deployment!');
        }

        // Check latest block
        const blockNumber = await provider.getBlockNumber();
        console.log('📦 Latest Block:', blockNumber);
        console.log('');

        // Test transaction gas price
        const feeData = await provider.getFeeData();
        const gasPrice = feeData.gasPrice;
        console.log('⛽ Current Gas Price:', ethers.formatUnits(gasPrice, 'gwei'), 'Gwei');
        console.log('');

        console.log('✅ Network check complete!');
        console.log('');
        console.log('📝 Summary:');
        console.log('- Network: Sepolia Testnet');
        console.log('- Wallet:', wallet.address);
        console.log('- Balance:', ethBalance, 'ETH');
        console.log('- Status:', parseFloat(ethBalance) >= 0.01 ? '✅ Ready to deploy' : '❌ Need more ETH');

    } catch (error) {
        console.error('❌ Error:', error.message);
        
        if (error.message.includes('invalid mnemonic') || error.message.includes('invalid phrase')) {
            console.log('\n💡 Fix: Check your MNEMONIC in .env file');
            console.log('It should be 12 words separated by spaces');
        } else if (error.message.includes('network')) {
            console.log('\n💡 Fix: Check your internet connection');
            console.log('Verify INFURA_PROJECT_ID is correct');
        }
    }
}

checkNetwork();
