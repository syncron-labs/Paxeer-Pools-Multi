import hre from "hardhat";
const { ethers } = hre;

// Live CoinGecko prices (fetched on 2025-08-17)
const LIVE_PRICES = {
  WPAX: 0.25,     // PAX = $0.25 (fixed)
  WETH: 4464.83,  // ETH = $4464.83
  WBTC: 117790,   // WBTC = $117,790
  USDC: 0.999874, // USDC ≈ $1.00
  USDT: 1.001,    // USDT ≈ $1.00
};

// Only USDT pairs (excluding xUSD pairs)
const USDT_POOL_CONFIGS = [
  {
    name: "USDC-USDT",
    address: "0x55ce2478FB4f55802bb2059210894e4A5c243b09",
    token0: { symbol: "USDC", address: "0x29E1f94F6b209B57eCdc1fE87448a6d085a78a5a", decimals: 6 },
    token1: { symbol: "USDT", address: "0x2a401fE7616c4AbA69B147B4B725cE48ca7Ec660", decimals: 6 },
    liquidityUSD: 30000 // Stablecoin pair gets good liquidity
  },
  {
    name: "WETH-USDT",
    address: "0x1bC3e60994C5853a8E9226131031a51230cD8886",
    token0: { symbol: "WETH", address: "0xD0C1a714c46c364DBDd4E0F7b0B6bA5354460dA7", decimals: 18 },
    token1: { symbol: "USDT", address: "0x2a401fE7616c4AbA69B147B4B725cE48ca7Ec660", decimals: 6 },
    liquidityUSD: 25000
  },
  {
    name: "WBTC-USDT",
    address: "0x54a42E8c3d5d88b2aBB1033d46078fe63E5ADccE",
    token0: { symbol: "WBTC", address: "0x96465d06640aff1A00888d4b9217C9EaE708C419", decimals: 8 },
    token1: { symbol: "USDT", address: "0x2a401fE7616c4AbA69B147B4B725cE48ca7Ec660", decimals: 6 },
    liquidityUSD: 20000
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

async function initializeUSDTPool(config) {
  console.log(`\n💲 Retrying ${config.name} pool...`);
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
      console.log(`❌ Still insufficient ${config.token0.symbol} balance`);
      console.log(`   Need: ${ethers.formatUnits(amounts.amount0, config.token0.decimals)}`);
      console.log(`   Have: ${ethers.formatUnits(balance0, config.token0.decimals)}`);
      console.log(`   Shortfall: ${ethers.formatUnits(amounts.amount0 - balance0, config.token0.decimals)}`);
      return { success: false, error: `Insufficient ${config.token0.symbol}` };
    }
    
    if (balance1 < amounts.amount1) {
      console.log(`❌ Still insufficient ${config.token1.symbol} balance`);
      console.log(`   Need: ${ethers.formatUnits(amounts.amount1, config.token1.decimals)}`);
      console.log(`   Have: ${ethers.formatUnits(balance1, config.token1.decimals)}`);
      console.log(`   Shortfall: ${ethers.formatUnits(amounts.amount1 - balance1, config.token1.decimals)}`);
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

async function retryUSDTPairs() {
  console.log("💲 Retrying USDT Pairs Only (Excluding xUSD pairs)");
  console.log("=" .repeat(55));
  
  const [signer] = await ethers.getSigners();
  console.log(`Deployer: ${signer.address}`);
  console.log(`Balance: ${ethers.formatEther(await ethers.provider.getBalance(signer.address))} PAX`);
  
  // Check USDT balance upfront
  const usdtContract = await ethers.getContractAt("@openzeppelin/contracts/token/ERC20/IERC20.sol:IERC20", "0x2a401fE7616c4AbA69B147B4B725cE48ca7Ec660");
  const usdtBalance = await usdtContract.balanceOf(signer.address);
  console.log(`USDT Balance: ${ethers.formatUnits(usdtBalance, 6)}`);
  
  if (usdtBalance === 0n) {
    console.log(`\n❌ No USDT balance detected. Please acquire USDT tokens first.`);
    console.log(`   USDT Contract: 0x2a401fE7616c4AbA69B147B4B725cE48ca7Ec660`);
    return;
  }
  
  // Calculate total USDT needed
  const totalUSDTNeeded = USDT_POOL_CONFIGS.reduce((sum, config) => {
    const amounts = calculateLiquidityAmounts(config);
    return sum + Number(ethers.formatUnits(amounts.amount1, 6));
  }, 0);
  
  console.log(`Total USDT needed: ${totalUSDTNeeded.toFixed(2)}`);
  console.log(`Available USDT: ${ethers.formatUnits(usdtBalance, 6)}`);
  
  if (Number(ethers.formatUnits(usdtBalance, 6)) < totalUSDTNeeded) {
    console.log(`⚠️  Insufficient USDT for all pools. Will attempt individual initializations.\n`);
  } else {
    console.log(`✅ Sufficient USDT balance for all pools.\n`);
  }
  
  const results = [];
  let successCount = 0;
  let skipCount = 0;
  let failCount = 0;
  
  // Process USDT pools sequentially
  for (const config of USDT_POOL_CONFIGS) {
    const result = await initializeUSDTPool(config);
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
  console.log("\n🎉 USDT Pairs Retry Complete!");
  console.log("=" .repeat(40));
  console.log(`📊 Summary:`);
  console.log(`   ✅ Successfully initialized: ${successCount}`);
  console.log(`   ⚠️  Already had liquidity: ${skipCount}`);
  console.log(`   ❌ Still failed: ${failCount}`);
  console.log(`   💰 USDT liquidity deployed: $${USDT_POOL_CONFIGS.reduce((sum, c) => sum + c.liquidityUSD, 0).toLocaleString()}`);
  
  // List successful initializations
  if (successCount > 0) {
    console.log(`\n✅ Successfully Initialized USDT Pools:`);
    results.forEach(({ config, result }) => {
      if (result.success && !result.skipped) {
        console.log(`   ${config.name}: ${config.address} (${result.lpTokens} LP tokens)`);
      }
    });
  }
  
  // List failures
  if (failCount > 0) {
    console.log(`\n❌ Still Failed USDT Pools:`);
    results.forEach(({ config, result }) => {
      if (!result.success) {
        console.log(`   ${config.name}: ${result.error}`);
      }
    });
    
    console.log(`\n💡 To fix remaining failures:`);
    console.log(`   1. Acquire more USDT tokens`);
    console.log(`   2. Reduce liquidity amounts in script if needed`);
    console.log(`   3. Run this script again`);
  }
  
  // Next steps
  if (successCount > 0) {
    console.log(`\n🚀 Next Steps:`);
    console.log(`   1. Run verification for newly initialized pools`);
    console.log(`   2. Test swaps on the new USDT pools`);
    console.log(`   3. Consider acquiring xUSD tokens for the remaining xUSD pairs`);
  }
  
  return results;
}

async function main() {
  await retryUSDTPairs();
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

export { retryUSDTPairs };
