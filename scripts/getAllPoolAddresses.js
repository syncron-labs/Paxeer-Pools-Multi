import pkg from 'hardhat';
const { ethers } = pkg;

async function main() {
    console.log("📋 Retrieving All Deployed Direct AMM Pool Addresses...\n");
    
    const [signer] = await ethers.getSigners();
    console.log(`📝 Deployer: ${signer.address}`);
    
    // All deployed pools with their addresses
    const DEPLOYED_POOLS = [
        {
            name: "WPAX-USDC",
            address: "0xD0A9c6e6b5C37D5489F75C4a9f66bbe2927C6AfD",
            token0: { symbol: "WPAX", address: "0x17D6592A6B27564F3D0810D79405D366a4aC69e5", decimals: 18 },
            token1: { symbol: "USDC", address: "0x29E1f94F6b209B57eCdc1fE87448a6d085a78a5a", decimals: 6 },
            liquidityUSD: 50000,
            category: "Primary"
        },
        {
            name: "WPAX-WETH",
            address: "0xF658D307F9FdC2A289383a0f715a3aDAB1A68b2F",
            token0: { symbol: "WPAX", address: "0x17D6592A6B27564F3D0810D79405D366a4aC69e5", decimals: 18 },
            token1: { symbol: "WETH", address: "0xD0C1a714c46c364DBDd4E0F7b0B6bA5354460dA7", decimals: 18 },
            liquidityUSD: 35000,
            category: "Primary"
        },
        {
            name: "WPAX-WBTC",
            address: "0xa9d851579D6cF5D962277CB37DE90A41cad3311d",
            token0: { symbol: "WPAX", address: "0x17D6592A6B27564F3D0810D79405D366a4aC69e5", decimals: 18 },
            token1: { symbol: "WBTC", address: "0x96465d06640aff1A00888d4b9217C9EaE708C419", decimals: 8 },
            liquidityUSD: 30000,
            category: "Primary"
        },
        {
            name: "WPAX-xUSD",
            address: "0x348bdA1baA35Dcfe4F2011506B9Ab1D9Bb01C7C1",
            token0: { symbol: "WPAX", address: "0x17D6592A6B27564F3D0810D79405D366a4aC69e5", decimals: 18 },
            token1: { symbol: "xUSD", address: "0x446dD820bEb0240be9907F9d5FD4087EdCCBB7fb", decimals: 18 },
            liquidityUSD: 20000,
            category: "Stablecoin"
        },
        {
            name: "USDC-USDT",
            address: "0x55ce2478FB4f55802bb2059210894e4A5c243b09",
            token0: { symbol: "USDC", address: "0x29E1f94F6b209B57eCdc1fE87448a6d085a78a5a", decimals: 6 },
            token1: { symbol: "USDT", address: "0x2a401fE7616c4AbA69B147B4B725cE48ca7Ec660", decimals: 6 },
            liquidityUSD: 30000,
            category: "Stablecoin"
        },
        {
            name: "USDC-xUSD",
            address: "0x21c2fb41d8C210de54908D7C2b50274E7034349D",
            token0: { symbol: "USDC", address: "0x29E1f94F6b209B57eCdc1fE87448a6d085a78a5a", decimals: 6 },
            token1: { symbol: "xUSD", address: "0x446dD820bEb0240be9907F9d5FD4087EdCCBB7fb", decimals: 18 },
            liquidityUSD: 40000,
            category: "Stablecoin"
        },
        {
            name: "USDT-xUSD",
            address: "0xc94b7F9c954d3D3E71bbA6374CEf4A31C3544Ab5",
            token0: { symbol: "USDT", address: "0x2a401fE7616c4AbA69B147B4B725cE48ca7Ec660", decimals: 6 },
            token1: { symbol: "xUSD", address: "0x446dD820bEb0240be9907F9d5FD4087EdCCBB7fb", decimals: 18 },
            liquidityUSD: 20000,
            category: "Stablecoin"
        },
        {
            name: "WETH-USDC",
            address: "0xe43F526cD51899a3fB1EbaC87d6B622D4F9f6B89",
            token0: { symbol: "WETH", address: "0xD0C1a714c46c364DBDd4E0F7b0B6bA5354460dA7", decimals: 18 },
            token1: { symbol: "USDC", address: "0x29E1f94F6b209B57eCdc1fE87448a6d085a78a5a", decimals: 6 },
            liquidityUSD: 25000,
            category: "Secondary"
        },
        {
            name: "WETH-USDT",
            address: "0x1bC3e60994C5853a8E9226131031a51230cD8886",
            token0: { symbol: "WETH", address: "0xD0C1a714c46c364DBDd4E0F7b0B6bA5354460dA7", decimals: 18 },
            token1: { symbol: "USDT", address: "0x2a401fE7616c4AbA69B147B4B725cE48ca7Ec660", decimals: 6 },
            liquidityUSD: 25000,
            category: "Secondary"
        },
        {
            name: "WETH-WBTC",
            address: "0xA57D4baE4eC71F044e30d3BB6b0D46ea4c8a04e8",
            token0: { symbol: "WETH", address: "0xD0C1a714c46c364DBDd4E0F7b0B6bA5354460dA7", decimals: 18 },
            token1: { symbol: "WBTC", address: "0x96465d06640aff1A00888d4b9217C9EaE708C419", decimals: 8 },
            liquidityUSD: 20000,
            category: "Secondary"
        },
        {
            name: "WBTC-USDC",
            address: "0xfAaE9021B9F2cb805fAd38f066CD41e0C5353229",
            token0: { symbol: "WBTC", address: "0x96465d06640aff1A00888d4b9217C9EaE708C419", decimals: 8 },
            token1: { symbol: "USDC", address: "0x29E1f94F6b209B57eCdc1fE87448a6d085a78a5a", decimals: 6 },
            liquidityUSD: 20000,
            category: "Secondary"
        },
        {
            name: "WBTC-USDT",
            address: "0x54a42E8c3d5d88b2aBB1033d46078fe63E5ADccE",
            token0: { symbol: "WBTC", address: "0x96465d06640aff1A00888d4b9217C9EaE708C419", decimals: 8 },
            token1: { symbol: "USDT", address: "0x2a401fE7616c4AbA69B147B4B725cE48ca7Ec660", decimals: 6 },
            liquidityUSD: 20000,
            category: "Secondary"
        },
        {
            name: "BNB-USDC",
            address: "0xE0757BEE425760f08b2529023E168b41A2fF082F",
            token0: { symbol: "BNB", address: "0xb947Bcd6bccE03846ac716fC39A3133c4bF0108e", decimals: 18 },
            token1: { symbol: "USDC", address: "0x29E1f94F6b209B57eCdc1fE87448a6d085a78a5a", decimals: 6 },
            liquidityUSD: 15000,
            category: "Altcoin"
        },
        {
            name: "LINK-USDC",
            address: "0x04bF41b24122Ad00a539687ECc3DA6828dE9AaE4",
            token0: { symbol: "LINK", address: "0x7a6AC59351dc5fcE9c90E6568CB5CE25De19473C", decimals: 18 },
            token1: { symbol: "USDC", address: "0x29E1f94F6b209B57eCdc1fE87448a6d085a78a5a", decimals: 6 },
            liquidityUSD: 15000,
            category: "Altcoin"
        },
        {
            name: "UNI-USDC",
            address: "0x9040D41BE87E1e87877347B6885a669F48847Be3",
            token0: { symbol: "UNI", address: "0x90A271d104aEA929b68867B3050EfACbc1A28E84", decimals: 18 },
            token1: { symbol: "USDC", address: "0x29E1f94F6b209B57eCdc1fE87448a6d085a78a5a", decimals: 6 },
            liquidityUSD: 15000,
            category: "Altcoin"
        },
        {
            name: "BNB-WETH",
            address: "0x5Baad714E9880f9C42f7e6ca6d8b6c69cA2Be0cc",
            token0: { symbol: "BNB", address: "0xb947Bcd6bccE03846ac716fC39A3133c4bF0108e", decimals: 18 },
            token1: { symbol: "WETH", address: "0xD0C1a714c46c364DBDd4E0F7b0B6bA5354460dA7", decimals: 18 },
            liquidityUSD: 10000,
            category: "Altcoin"
        },
        {
            name: "LINK-WETH",
            address: "0x52a08910E352F6158A5A2D122b101be10dBC67e3",
            token0: { symbol: "LINK", address: "0x7a6AC59351dc5fcE9c90E6568CB5CE25De19473C", decimals: 18 },
            token1: { symbol: "WETH", address: "0xD0C1a714c46c364DBDd4E0F7b0B6bA5354460dA7", decimals: 18 },
            liquidityUSD: 10000,
            category: "Altcoin"
        },
        {
            name: "UNI-WETH",
            address: "0x5d434b3A8Ae5Ae468C6d5339B0A1e51cAccF5Ef2",
            token0: { symbol: "UNI", address: "0x90A271d104aEA929b68867B3050EfACbc1A28E84", decimals: 18 },
            token1: { symbol: "WETH", address: "0xD0C1a714c46c364DBDd4E0F7b0B6bA5354460dA7", decimals: 18 },
            liquidityUSD: 10000,
            category: "Altcoin"
        }
    ];
    
    console.log(`🏭 Direct AMM Pool Architecture:`);
    console.log(`   Each pool is a standalone AMM contract`);
    console.log(`   No factory or router - direct interaction with pairs`);
    console.log(`\n📊 Total Pools: ${DEPLOYED_POOLS.length}`);
    
    // Group by category
    const categories = ["Primary", "Stablecoin", "Secondary", "Altcoin"];
    
    for (const category of categories) {
        const pools = DEPLOYED_POOLS.filter(pool => pool.category === category);
        console.log(`\n🏷️  ${category} Pools (${pools.length}):`);
        
        for (const pool of pools) {
            console.log(`   ${pool.name}:`);
            console.log(`     Address: ${pool.address}`);
            console.log(`     ${pool.token0.symbol}: ${pool.token0.address} (${pool.token0.decimals} decimals)`);
            console.log(`     ${pool.token1.symbol}: ${pool.token1.address} (${pool.token1.decimals} decimals)`);
            console.log(`     Liquidity: $${pool.liquidityUSD.toLocaleString()}`);
            console.log("");
        }
    }
    
    // Output as JSON for easy parsing
    console.log(`\n📄 JSON Export:`);
    const exportData = {
        architecture: "Direct AMM Pools",
        description: "Each pool is a standalone AMM contract with direct interaction",
        pools: DEPLOYED_POOLS,
        network: {
            name: "Paxeer Network",
            chainId: 80000,
            rpc: "https://rpc-paxeer-network-djjz47ii4b.t.conduit.xyz",
            explorer: "https://paxscan.paxeer.app"
        }
    };
    
    console.log(JSON.stringify(exportData, null, 2));
}

main()
    .then(() => process.exit(0))
    .catch((error) => {
        console.error(error);
        process.exit(1);
    });
