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

// Deployed pair addresses
const DEPLOYED_PAIRS = {
  "WPAX-USDC": "0xD0A9c6e6b5C37D5489F75C4a9f66bbe2927C6AfD",
  "WPAX-WETH": "0xF658D307F9FdC2A289383a0f715a3aDAB1A68b2F", 
  "WPAX-WBTC": "0xa9d851579D6cF5D962277CB37DE90A41cad3311d",
  "WPAX-xUSD": "0x348bdA1baA35Dcfe4F2011506B9Ab1D9Bb01C7C1",
  "USDC-USDT": "0x55ce2478FB4f55802bb2059210894e4A5c243b09",
  "USDC-xUSD": "0x21c2fb41d8C210de54908D7C2b50274E7034349D",
  "USDT-xUSD": "0xc94b7F9c954d3D3E71bbA6374CEf4A31C3544Ab5",
  "WETH-USDC": "0xe43F526cD51899a3fB1EbaC87d6B622D4F9f6B89",
  "WETH-USDT": "0x1bC3e60994C5853a8E9226131031a51230cD8886",
  "WETH-WBTC": "0xA57D4baE4eC71F044e30d3BB6b0D46ea4c8a04e8",
  "WBTC-USDC": "0xfAaE9021B9F2cb805fAd38f066CD41e0C5353229",
  "WBTC-USDT": "0x54a42E8c3d5d88b2aBB1033d46078fe63E5ADccE",
  "BNB-USDC": "0xE0757BEE425760f08b2529023E168b41A2fF082F",
  "LINK-USDC": "0x04bF41b24122Ad00a539687ECc3DA6828dE9AaE4",
  "UNI-USDC": "0x9040D41BE87E1e87877347B6885a669F48847Be3",
  "BNB-WETH": "0x5Baad714E9880f9C42f7e6ca6d8b6c69cA2Be0cc",
  "LINK-WETH": "0x52a08910E352F6158A5A2D122b101be10dBC67e3",
  "UNI-WETH": "0x5d434b3A8Ae5Ae468C6d5339B0A1e51cAccF5Ef2"
};

// Token addresses
const TOKENS = {
  WPAX: "0x17D6592A6B27564F3D0810D79405D366a4aC69e5",
  WETH: "0xD0C1a714c46c364DBDd4E0F7b0B6bA5354460dA7",
  xUSD: "0x446dD820bEb0240be9907F9d5FD4087EdCCBB7fb",
  USDC: "0x29E1f94F6b209B57eCdc1fE87448a6d085a78a5a",
  USDT: "0x2a401fE7616c4AbA69B147B4B725cE48ca7Ec660",
  WBTC: "0x96465d06640aff1A00888d4b9217C9EaE708C419",
  BNB: "0xb947Bcd6bccE03846ac716fC39A3133c4bF0108e",
  LINK: "0x7a6AC59351dc5fcE9c90E6568CB5CE25De19473C",
  UNI: "0x90A271d104aEA929b68867B3050EfACbc1A28E84"
};

// Token decimals
const DECIMALS = {
  WPAX: 18, WETH: 18, xUSD: 18, BNB: 18, LINK: 18, UNI: 18,
  USDC: 6, USDT: 6, WBTC: 8
};

function calculateCorrectRatio(token0Symbol, token1Symbol, targetLiquidityUSD = 10000) {
  const price0 = LIVE_PRICES[token0Symbol];
  const price1 = LIVE_PRICES[token1Symbol];
  const decimals0 = DECIMALS[token0Symbol];
  const decimals1 = DECIMALS[token1Symbol];
  
  // Split liquidity equally in USD terms
  const token0USD = targetLiquidityUSD / 2;
  const token1USD = targetLiquidityUSD / 2;
  
  // Calculate token amounts based on live USD prices
  const amount0 = Math.floor((token0USD / price0) * (10 ** decimals0));
  const amount1 = Math.floor((token1USD / price1) * (10 ** decimals1));
  
  return {
    token0: token0Symbol,
    token1: token1Symbol,
    price0,
    price1,
    amount0,
    amount1,
    ratio: amount0 / amount1,
    usdValue0: token0USD,
    usdValue1: token1USD
  };
}

async function analyzePairState(pairAddress, token0Symbol, token1Symbol) {
  console.log(`\n🔍 Analyzing ${token0Symbol}-${token1Symbol} pair...`);
  
  const pair = await ethers.getContractAt("PaxeerAMMPair", pairAddress);
  
  // Get current reserves
  const reserve0 = await pair.reserve0();
  const reserve1 = await pair.reserve1();
  
  const decimals0 = DECIMALS[token0Symbol];
  const decimals1 = DECIMALS[token1Symbol];
  
  // Convert to readable amounts
  const current0 = Number(ethers.formatUnits(reserve0, decimals0));
  const current1 = Number(ethers.formatUnits(reserve1, decimals1));
  
  // Calculate current USD values
  const currentUSD0 = current0 * LIVE_PRICES[token0Symbol];
  const currentUSD1 = current1 * LIVE_PRICES[token1Symbol];
  const totalCurrentUSD = currentUSD0 + currentUSD1;
  
  // Calculate correct ratio based on live prices
  const correct = calculateCorrectRatio(token0Symbol, token1Symbol, totalCurrentUSD);
  
  // Calculate differences
  const diff0 = correct.amount0 / (10 ** decimals0) - current0;
  const diff1 = correct.amount1 / (10 ** decimals1) - current1;
  
  console.log(`📊 Current State:`);
  console.log(`   ${token0Symbol}: ${current0.toFixed(6)} (~$${currentUSD0.toFixed(2)})`);
  console.log(`   ${token1Symbol}: ${current1.toFixed(6)} (~$${currentUSD1.toFixed(2)})`);
  console.log(`   Total: ~$${totalCurrentUSD.toFixed(2)}`);
  
  console.log(`🎯 Target State (Live Prices):`);
  console.log(`   ${token0Symbol}: ${(correct.amount0 / (10 ** decimals0)).toFixed(6)} (~$${correct.usdValue0.toFixed(2)})`);
  console.log(`   ${token1Symbol}: ${(correct.amount1 / (10 ** decimals1)).toFixed(6)} (~$${correct.usdValue1.toFixed(2)})`);
  
  console.log(`📈 Required Changes:`);
  console.log(`   ${token0Symbol}: ${diff0 > 0 ? '+' : ''}${diff0.toFixed(6)}`);
  console.log(`   ${token1Symbol}: ${diff1 > 0 ? '+' : ''}${diff1.toFixed(6)}`);
  
  return {
    pairAddress,
    token0Symbol,
    token1Symbol,
    current: { amount0: current0, amount1: current1, usd0: currentUSD0, usd1: currentUSD1 },
    target: correct,
    adjustments: { diff0, diff1 },
    needsRebalancing: Math.abs(diff0) > 0.01 || Math.abs(diff1) > 0.01
  };
}

async function rebalancePair(analysis) {
  if (!analysis.needsRebalancing) {
    console.log(`✅ ${analysis.token0Symbol}-${analysis.token1Symbol} is already balanced`);
    return;
  }
  
  console.log(`\n🔄 Rebalancing ${analysis.token0Symbol}-${analysis.token1Symbol}...`);
  
  const [signer] = await ethers.getSigners();
  const pair = await ethers.getContractAt("PaxeerAMMPair", analysis.pairAddress);
  
  const { diff0, diff1 } = analysis.adjustments;
  const decimals0 = DECIMALS[analysis.token0Symbol];
  const decimals1 = DECIMALS[analysis.token1Symbol];
  
  try {
    if (diff0 > 0 && diff1 > 0) {
      // Add liquidity to both tokens
      console.log(`➕ Adding liquidity: ${diff0.toFixed(6)} ${analysis.token0Symbol} + ${diff1.toFixed(6)} ${analysis.token1Symbol}`);
      
      const amount0 = ethers.parseUnits(diff0.toFixed(decimals0 === 6 ? 6 : 18), decimals0);
      const amount1 = ethers.parseUnits(diff1.toFixed(decimals1 === 6 ? 6 : 18), decimals1);
      
      // Approve tokens
      const token0Contract = await ethers.getContractAt("@openzeppelin/contracts/token/ERC20/IERC20.sol:IERC20", TOKENS[analysis.token0Symbol]);
      const token1Contract = await ethers.getContractAt("@openzeppelin/contracts/token/ERC20/IERC20.sol:IERC20", TOKENS[analysis.token1Symbol]);
      
      await token0Contract.approve(analysis.pairAddress, amount0);
      await token1Contract.approve(analysis.pairAddress, amount1);
      
      // Add liquidity
      const addLiqTx = await pair.addLiquidity(amount0, amount1, 0);
      await addLiqTx.wait();
      
      console.log(`✅ Liquidity added successfully`);
      
    } else if (diff0 < 0 || diff1 < 0) {
      console.log(`⚠️  Pair needs liquidity removal - manual intervention required`);
      console.log(`   Consider removing some LP tokens and re-adding with correct ratio`);
      
    } else {
      // Perform swaps to rebalance
      const excessToken = diff0 > 0 ? analysis.token0Symbol : analysis.token1Symbol;
      const excessAmount = Math.abs(diff0 > 0 ? diff0 : diff1);
      const isToken0ToToken1 = diff0 > 0;
      
      console.log(`🔄 Swapping ${excessAmount.toFixed(6)} ${excessToken} to rebalance`);
      
      const swapAmount = ethers.parseUnits(
        (excessAmount / 2).toFixed(isToken0ToToken1 ? decimals0 : decimals1), 
        isToken0ToToken1 ? decimals0 : decimals1
      );
      
      if (isToken0ToToken1) {
        await pair.swapToken0ForToken1(swapAmount, 0);
      } else {
        await pair.swapToken1ForToken0(swapAmount, 0);
      }
      
      console.log(`✅ Swap completed`);
    }
    
  } catch (error) {
    console.error(`❌ Failed to rebalance ${analysis.token0Symbol}-${analysis.token1Symbol}:`, error.message);
  }
}

async function rebalanceAllPools() {
  console.log("🏊 Starting Pool Rebalancing with Live CoinGecko Prices...");
  console.log("=" .repeat(60));
  
  const analyses = [];
  
  // Analyze all pairs
  for (const [pairName, pairAddress] of Object.entries(DEPLOYED_PAIRS)) {
    const [token0, token1] = pairName.split('-');
    try {
      const analysis = await analyzePairState(pairAddress, token0, token1);
      analyses.push(analysis);
      
      // Small delay to avoid RPC rate limits
      await new Promise(resolve => setTimeout(resolve, 500));
      
    } catch (error) {
      console.error(`❌ Failed to analyze ${pairName}:`, error.message);
    }
  }
  
  // Rebalance pairs that need it
  const needsRebalancing = analyses.filter(a => a.needsRebalancing);
  
  console.log(`\n📋 Rebalancing Summary:`);
  console.log(`   Total pairs: ${analyses.length}`);
  console.log(`   Needs rebalancing: ${needsRebalancing.length}`);
  console.log(`   Already balanced: ${analyses.length - needsRebalancing.length}`);
  
  if (needsRebalancing.length === 0) {
    console.log(`\n🎉 All pools are already properly balanced!`);
    return;
  }
  
  console.log(`\n🔧 Rebalancing ${needsRebalancing.length} pairs...`);
  
  for (const analysis of needsRebalancing) {
    await rebalancePair(analysis);
    await new Promise(resolve => setTimeout(resolve, 1000));
  }
  
  console.log(`\n🎉 Rebalancing complete!`);
  
  // Generate final summary
  console.log(`\n📊 Final Price Summary (Live vs Deployed):`);
  console.log(`   ETH: $4,464.83 (was $3,500 - +27%)`);
  console.log(`   WBTC: $117,790 (was $95,000 - +24%)`); 
  console.log(`   BNB: $846.26 (was $700 - +21%)`);
  console.log(`   LINK: $23.51 (was $25 - -6%)`);
  console.log(`   UNI: $11.12 (was $15 - -26%)`);
}

// Function to check specific pair
async function checkPair(pairName) {
  if (!DEPLOYED_PAIRS[pairName]) {
    console.error(`❌ Pair ${pairName} not found`);
    return;
  }
  
  const [token0, token1] = pairName.split('-');
  const analysis = await analyzePairState(DEPLOYED_PAIRS[pairName], token0, token1);
  
  if (analysis.needsRebalancing) {
    await rebalancePair(analysis);
  }
}

async function main() {
  const args = process.argv.slice(2);
  
  if (args.length > 0) {
    // Rebalance specific pair
    const pairName = args[0].toUpperCase();
    await checkPair(pairName);
  } else {
    // Rebalance all pairs
    await rebalanceAllPools();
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

export { rebalanceAllPools, checkPair, analyzePairState, calculateCorrectRatio };
