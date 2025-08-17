import hre from "hardhat";
const { ethers } = hre;

// Live CoinGecko prices (fetched on 2025-08-17)
const LIVE_PRICES = {
  WPAX: 0.25,     // PAX = $0.25 (fixed)
  WETH: 4464.83,  // ETH = $4464.83
  WBTC: 117790,   // WBTC = $117,790
  BNB: 846.26,    // BNB = $846.26
  LINK: 23.51,    // LINK = $23.51
  UNI: 11.12,     // UNI = $11.12
  USDC: 0.999874, // USDC ≈ $1.00
  USDT: 1.001,    // USDT ≈ $1.00
  xUSD: 1.0       // xUSD = $1.00 (assumed)
};

// Deployed pair addresses and configurations
const POOL_CONFIGS = [
  {
    name: "WPAX-USDC",
    address: "0xD0A9c6e6b5C37D5489F75C4a9f66bbe2927C6AfD",
    token0: { symbol: "WPAX", address: "0x17D6592A6B27564F3D0810D79405D366a4aC69e5", decimals: 18 },
    token1: { symbol: "USDC", address: "0x29E1f94F6b209B57eCdc1fE87448a6d085a78a5a", decimals: 6 },
    liquidityUSD: 50000 // Base pair gets more liquidity
  },
  {
    name: "WPAX-WETH", 
    address: "0xF658D307F9FdC2A289383a0f715a3aDAB1A68b2F",
    token0: { symbol: "WPAX", address: "0x17D6592A6B27564F3D0810D79405D366a4aC69e5", decimals: 18 },
    token1: { symbol: "WETH", address: "0xD0C1a714c46c364DBDd4E0F7b0B6bA5354460dA7", decimals: 18 },
    liquidityUSD: 25000
  },
  {
    name: "WPAX-WBTC",
    address: "0xa9d851579D6cF5D962277CB37DE90A41cad3311d", 
    token0: { symbol: "WPAX", address: "0x17D6592A6B27564F3D0810D79405D366a4aC69e5", decimals: 18 },
    token1: { symbol: "WBTC", address: "0x96465d06640aff1A00888d4b9217C9EaE708C419", decimals: 8 },
    liquidityUSD: 25000
  },
  {
    name: "WPAX-xUSD",
    address: "0x348bdA1baA35Dcfe4F2011506B9Ab1D9Bb01C7C1",
    token0: { symbol: "WPAX", address: "0x17D6592A6B27564F3D0810D79405D366a4aC69e5", decimals: 18 },
    token1: { symbol: "xUSD", address: "0x446dD820bEb0240be9907F9d5FD4087EdCCBB7fb", decimals: 18 },
    liquidityUSD: 20000
  },
  {
    name: "USDC-USDT",
    address: "0x55ce2478FB4f55802bb2059210894e4A5c243b09",
    token0: { symbol: "USDC", address: "0x29E1f94F6b209B57eCdc1fE87448a6d085a78a5a", decimals: 6 },
    token1: { symbol: "USDT", address: "0x2a401fE7616c4AbA69B147B4B725cE48ca7Ec660", decimals: 6 },
    liquidityUSD: 30000 // Stablecoin pair gets good liquidity
  },
  {
    name: "USDC-xUSD",
    address: "0x21c2fb41d8C210de54908D7C2b50274E7034349D",
    token0: { symbol: "USDC", address: "0x29E1f94F6b209B57eCdc1fE87448a6d085a78a5a", decimals: 6 },
    token1: { symbol: "xUSD", address: "0x446dD820bEb0240be9907F9d5FD4087EdCCBB7fb", decimals: 18 },
    liquidityUSD: 25000
  },
  {
    name: "USDT-xUSD",
    address: "0xc94b7F9c954d3D3E71bbA6374CEf4A31C3544Ab5",
    token0: { symbol: "USDT", address: "0x2a401fE7616c4AbA69B147B4B725cE48ca7Ec660", decimals: 6 },
    token1: { symbol: "xUSD", address: "0x446dD820bEb0240be9907F9d5FD4087EdCCBB7fb", decimals: 18 },
    liquidityUSD: 20000
  },
  {
    name: "WETH-USDC",
    address: "0xe43F526cD51899a3fB1EbaC87d6B622D4F9f6B89",
    token0: { symbol: "WETH", address: "0xD0C1a714c46c364DBDd4E0F7b0B6bA5354460dA7", decimals: 18 },
    token1: { symbol: "USDC", address: "0x29E1f94F6b209B57eCdc1fE87448a6d085a78a5a", decimals: 6 },
    liquidityUSD: 30000 // Major pair
  },
  {
    name: "WETH-USDT",
    address: "0x1bC3e60994C5853a8E9226131031a51230cD8886",
    token0: { symbol: "WETH", address: "0xD0C1a714c46c364DBDd4E0F7b0B6bA5354460dA7", decimals: 18 },
    token1: { symbol: "USDT", address: "0x2a401fE7616c4AbA69B147B4B725cE48ca7Ec660", decimals: 6 },
    liquidityUSD: 25000
  },
  {
    name: "WETH-WBTC",
    address: "0xA57D4baE4eC71F044e30d3BB6b0D46ea4c8a04e8",
    token0: { symbol: "WETH", address: "0xD0C1a714c46c364DBDd4E0F7b0B6bA5354460dA7", decimals: 18 },
    token1: { symbol: "WBTC", address: "0x96465d06640aff1A00888d4b9217C9EaE708C419", decimals: 8 },
    liquidityUSD: 20000
  },
  {
    name: "WBTC-USDC",
    address: "0xfAaE9021B9F2cb805fAd38f066CD41e0C5353229",
    token0: { symbol: "WBTC", address: "0x96465d06640aff1A00888d4b9217C9EaE708C419", decimals: 8 },
    token1: { symbol: "USDC", address: "0x29E1f94F6b209B57eCdc1fE87448a6d085a78a5a", decimals: 6 },
    liquidityUSD: 25000
  },
  {
    name: "WBTC-USDT",
    address: "0x54a42E8c3d5d88b2aBB1033d46078fe63E5ADccE",
    token0: { symbol: "WBTC", address: "0x96465d06640aff1A00888d4b9217C9EaE708C419", decimals: 8 },
    token1: { symbol: "USDT", address: "0x2a401fE7616c4AbA69B147B4B725cE48ca7Ec660", decimals: 6 },
    liquidityUSD: 20000
  },
  {
    name: "BNB-USDC",
    address: "0xE0757BEE425760f08b2529023E168b41A2fF082F",
    token0: { symbol: "BNB", address: "0xb947Bcd6bccE03846ac716fC39A3133c4bF0108e", decimals: 18 },
    token1: { symbol: "USDC", address: "0x29E1f94F6b209B57eCdc1fE87448a6d085a78a5a", decimals: 6 },
    liquidityUSD: 15000
  },
  {
    name: "LINK-USDC",
    address: "0x04bF41b24122Ad00a539687ECc3DA6828dE9AaE4",
    token0: { symbol: "LINK", address: "0x7a6AC59351dc5fcE9c90E6568CB5CE25De19473C", decimals: 18 },
    token1: { symbol: "USDC", address: "0x29E1f94F6b209B57eCdc1fE87448a6d085a78a5a", decimals: 6 },
    liquidityUSD: 12000
  },
  {
    name: "UNI-USDC",
    address: "0x9040D41BE87E1e87877347B6885a669F48847Be3",
    token0: { symbol: "UNI", address: "0x90A271d104aEA929b68867B3050EfACbc1A28E84", decimals: 18 },
    token1: { symbol: "USDC", address: "0x29E1f94F6b209B57eCdc1fE87448a6d085a78a5a", decimals: 6 },
    liquidityUSD: 10000
  },
  {
    name: "BNB-WETH",
    address: "0x5Baad714E9880f9C42f7e6ca6d8b6c69cA2Be0cc",
    token0: { symbol: "BNB", address: "0xb947Bcd6bccE03846ac716fC39A3133c4bF0108e", decimals: 18 },
    token1: { symbol: "WETH", address: "0xD0C1a714c46c364DBDd4E0F7b0B6bA5354460dA7", decimals: 18 },
    liquidityUSD: 12000
  },
  {
    name: "LINK-WETH",
    address: "0x52a08910E352F6158A5A2D122b101be10dBC67e3",
    token0: { symbol: "LINK", address: "0x7a6AC59351dc5fcE9c90E6568CB5CE25De19473C", decimals: 18 },
    token1: { symbol: "WETH", address: "0xD0C1a714c46c364DBDd4E0F7b0B6bA5354460dA7", decimals: 18 },
    liquidityUSD: 10000
  },
  {
    name: "UNI-WETH",
    address: "0x5d434b3A8Ae5Ae468C6d5339B0A1e51cAccF5Ef2",
    token0: { symbol: "UNI", address: "0x90A271d104aEA929b68867B3050EfACbc1A28E84", decimals: 18 },
    token1: { symbol: "WETH", address: "0xD0C1a714c46c364DBDd4E0F7b0B6bA5354460dA7", decimals: 18 },
    liquidityUSD: 8000
  }
];

function calculateLiquidityAmounts(config) {
  const { token0, token1, liquidityUSD } = config;
  const price0 = LIVE_PRICES[token0.symbol];
  const price1 = LIVE_PRICES[token1.symbol];
  
  // Split liquidity equally in USD terms
  const token0USD = liquidityUSD / 2;
  const token1USD = liquidityUSD / 2;
  
  // Calculate raw amounts
  const amount0Raw = token0USD / price0;
  const amount1Raw = token1USD / price1;
  
  // Convert to BigInt with proper decimals
  const amount0 = ethers.parseUnits(amount0Raw.toFixed(token0.decimals), token0.decimals);
  const amount1 = ethers.parseUnits(amount1Raw.toFixed(token1.decimals), token1.decimals);
  
  return {
    amount0,
    amount1,
    amount0Display: amount0Raw,
    amount1Display: amount1Raw,
    usdValue0: token0USD,
    usdValue1: token1USD
  };
}

async function initializePool(config) {
  console.log(`\n🏊 Initializing ${config.name} pool...`);
  console.log(`   Address: ${config.address}`);
  
  const [signer] = await ethers.getSigners();
  const amounts = calculateLiquidityAmounts(config);
  
  console.log(`💰 Calculated Amounts:`);
  console.log(`   ${config.token0.symbol}: ${amounts.amount0Display.toFixed(6)} (~$${amounts.usdValue0.toLocaleString()})`);
  console.log(`   ${config.token1.symbol}: ${amounts.amount1Display.toFixed(6)} (~$${amounts.usdValue1.toLocaleString()})`);
  console.log(`   Price ratio: ${(amounts.usdValue1 / amounts.usdValue0).toFixed(6)} ${config.token1.symbol} per ${config.token0.symbol}`);
  
  try {
    // Get contracts
    const pair = await ethers.getContractAt("PaxeerAMMPair", config.address);
    const token0Contract = await ethers.getContractAt("@openzeppelin/contracts/token/ERC20/IERC20.sol:IERC20", config.token0.address);
    const token1Contract = await ethers.getContractAt("@openzeppelin/contracts/token/ERC20/IERC20.sol:IERC20", config.token1.address);
    
    // Check if pool is already initialized
    const totalLP = await pair.totalLPTokens();
    if (totalLP > 0n) {
      console.log(`⚠️  Pool already has liquidity (${ethers.formatEther(totalLP)} LP tokens). Skipping...`);
      return { success: true, skipped: true };
    }
    
    // Check token balances
    const balance0 = await token0Contract.balanceOf(signer.address);
    const balance1 = await token1Contract.balanceOf(signer.address);
    
    console.log(`📊 Current Balances:`);
    console.log(`   ${config.token0.symbol}: ${ethers.formatUnits(balance0, config.token0.decimals)}`);
    console.log(`   ${config.token1.symbol}: ${ethers.formatUnits(balance1, config.token1.decimals)}`);
    
    if (balance0 < amounts.amount0) {
      console.log(`❌ Insufficient ${config.token0.symbol} balance`);
      console.log(`   Need: ${ethers.formatUnits(amounts.amount0, config.token0.decimals)}`);
      console.log(`   Have: ${ethers.formatUnits(balance0, config.token0.decimals)}`);
      return { success: false, error: `Insufficient ${config.token0.symbol}` };
    }
    
    if (balance1 < amounts.amount1) {
      console.log(`❌ Insufficient ${config.token1.symbol} balance`);
      console.log(`   Need: ${ethers.formatUnits(amounts.amount1, config.token1.decimals)}`);
      console.log(`   Have: ${ethers.formatUnits(balance1, config.token1.decimals)}`);
      return { success: false, error: `Insufficient ${config.token1.symbol}` };
    }
    
    // Approve tokens
    console.log(`🔐 Approving tokens...`);
    
    const approve0Tx = await token0Contract.approve(config.address, amounts.amount0);
    await approve0Tx.wait();
    console.log(`   ✅ ${config.token0.symbol} approved`);
    
    const approve1Tx = await token1Contract.approve(config.address, amounts.amount1);
    await approve1Tx.wait();
    console.log(`   ✅ ${config.token1.symbol} approved`);
    
    // Initialize pool
    console.log(`🚀 Initializing pool with ratio...`);
    
    const initTx = await pair.initializeWithRatio(amounts.amount0, amounts.amount1);
    const receipt = await initTx.wait();
    
    console.log(`✅ Pool initialized successfully!`);
    console.log(`   Transaction: ${receipt.hash}`);
    console.log(`   Gas used: ${receipt.gasUsed.toLocaleString()}`);
    
    // Verify pool state
    const newReserve0 = await pair.reserve0();
    const newReserve1 = await pair.reserve1();
    const newTotalLP = await pair.totalLPTokens();
    const lpBalance = await pair.lpBalance(signer.address);
    
    console.log(`📈 Pool State After Initialization:`);
    console.log(`   ${config.token0.symbol} Reserve: ${ethers.formatUnits(newReserve0, config.token0.decimals)}`);
    console.log(`   ${config.token1.symbol} Reserve: ${ethers.formatUnits(newReserve1, config.token1.decimals)}`);
    console.log(`   Total LP Tokens: ${ethers.formatEther(newTotalLP)}`);
    console.log(`   Your LP Tokens: ${ethers.formatEther(lpBalance)}`);
    
    return { 
      success: true, 
      txHash: receipt.hash,
      gasUsed: receipt.gasUsed,
      lpTokens: ethers.formatEther(lpBalance)
    };
    
  } catch (error) {
    console.error(`❌ Failed to initialize ${config.name}:`, error.message);
    return { success: false, error: error.message };
  }
}

async function initializeAllPools() {
  console.log("🌊 Initializing All AMM Pools with Live CoinGecko Prices");
  console.log("=" .repeat(65));
  
  const [signer] = await ethers.getSigners();
  console.log(`Deployer: ${signer.address}`);
  console.log(`Balance: ${ethers.formatEther(await ethers.provider.getBalance(signer.address))} PAX\n`);
  
  const results = [];
  let successCount = 0;
  let skipCount = 0;
  let failCount = 0;
  
  // Process pools sequentially to avoid nonce issues
  for (const config of POOL_CONFIGS) {
    const result = await initializePool(config);
    results.push({ config, result });
    
    if (result.success && !result.skipped) {
      successCount++;
    } else if (result.skipped) {
      skipCount++;
    } else {
      failCount++;
    }
    
    // Small delay between pools
    await new Promise(resolve => setTimeout(resolve, 2000));
  }
  
  // Final summary
  console.log("\n🎉 Pool Initialization Complete!");
  console.log("=" .repeat(50));
  console.log(`📊 Summary:`);
  console.log(`   ✅ Successfully initialized: ${successCount}`);
  console.log(`   ⚠️  Already had liquidity: ${skipCount}`);
  console.log(`   ❌ Failed: ${failCount}`);
  console.log(`   💰 Total liquidity deployed: $${POOL_CONFIGS.reduce((sum, c) => sum + c.liquidityUSD, 0).toLocaleString()}`);
  
  // List successful initializations
  if (successCount > 0) {
    console.log(`\n✅ Successfully Initialized Pools:`);
    results.forEach(({ config, result }) => {
      if (result.success && !result.skipped) {
        console.log(`   ${config.name}: ${config.address} (${result.lpTokens} LP tokens)`);
      }
    });
  }
  
  // List failures
  if (failCount > 0) {
    console.log(`\n❌ Failed Pools:`);
    results.forEach(({ config, result }) => {
      if (!result.success) {
        console.log(`   ${config.name}: ${result.error}`);
      }
    });
  }
  
  // Price reference
  console.log(`\n💱 Live Prices Used:`);
  Object.entries(LIVE_PRICES).forEach(([symbol, price]) => {
    console.log(`   ${symbol}: $${price.toLocaleString()}`);
  });
  
  return results;
}

// Function to initialize specific pool
async function initializeSpecificPool(poolName) {
  const config = POOL_CONFIGS.find(c => c.name.toUpperCase() === poolName.toUpperCase());
  
  if (!config) {
    console.error(`❌ Pool ${poolName} not found. Available pools:`);
    POOL_CONFIGS.forEach(c => console.log(`   ${c.name}`));
    return;
  }
  
  return await initializePool(config);
}

async function main() {
  const args = process.argv.slice(2);
  
  if (args.length > 0) {
    // Initialize specific pool
    const poolName = args[0];
    await initializeSpecificPool(poolName);
  } else {
    // Initialize all pools
    await initializeAllPools();
  }
}

// Run main function if this file is executed directly
if (import.meta.url === `file://${process.argv[1]}`) {
  main()
    .then(() => process.exit(0))
    .catch((error) => {
      console.error(error);
      process.exit(1);
    });
}

export { initializeAllPools, initializeSpecificPool, calculateLiquidityAmounts };
