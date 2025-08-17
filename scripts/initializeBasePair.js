import hre from "hardhat";
const { ethers } = hre;

// Base pair configuration - WPAX/USDC establishes pricing standard
const BASE_PAIR_CONFIG = {
  WPAX_ADDRESS: "0x17D6592A6B27564F3D0810D79405D366a4aC69e5",
  USDC_ADDRESS: "0x29E1f94F6b209B57eCdc1fE87448a6d085a78a5a",
  PAX_USD_PRICE: 0.25, // PAX = $0.25
  USDC_USD_PRICE: 1.0,  // USDC = $1.00
  INITIAL_LIQUIDITY_USD: 50000 // $50k initial liquidity
};

async function initializeWPAXUSDCPair() {
  console.log("🏗️  Initializing WPAX-USDC Base Pair...");
  
  const [deployer] = await ethers.getSigners();
  console.log("Deploying with account:", deployer.address);
  
  // 1. Deploy the base pair contract
  console.log("\n📝 Deploying WPAX-USDC pair contract...");
  
  const PaxeerAMMPair = await ethers.getContractFactory("PaxeerAMMPair");
  const pair = await PaxeerAMMPair.deploy(
    BASE_PAIR_CONFIG.WPAX_ADDRESS,
    BASE_PAIR_CONFIG.USDC_ADDRESS,
    "WPAX-USDC Base Pool"
  );
  
  await pair.waitForDeployment();
  const pairAddress = await pair.getAddress();
  
  console.log(`✅ WPAX-USDC pair deployed at: ${pairAddress}`);
  
  // 2. Calculate initial amounts based on 4:1 ratio (4 WPAX : 1 USDC)
  const halfLiquidityUSD = BASE_PAIR_CONFIG.INITIAL_LIQUIDITY_USD / 2; // $25k each side
  
  // WPAX side: $25k worth at $0.25 per WPAX = 100,000 WPAX
  const wpaxAmount = BigInt(Math.floor((halfLiquidityUSD / BASE_PAIR_CONFIG.PAX_USD_PRICE) * 1e18));
  
  // USDC side: $25k worth at $1.00 per USDC = 25,000 USDC  
  const usdcAmount = BigInt(Math.floor((halfLiquidityUSD / BASE_PAIR_CONFIG.USDC_USD_PRICE) * 1e6)); // USDC has 6 decimals
  
  console.log(`\n💰 Initial Liquidity Amounts:`);
  console.log(`   WPAX: ${ethers.formatEther(wpaxAmount)} (~$${halfLiquidityUSD.toLocaleString()})`);
  console.log(`   USDC: ${ethers.formatUnits(usdcAmount, 6)} (~$${halfLiquidityUSD.toLocaleString()})`);
  console.log(`   Ratio: ${ethers.formatEther(wpaxAmount) / ethers.formatUnits(usdcAmount, 6)} WPAX per USDC`);
  
  // 3. Check deployer has sufficient token balances
  const wpaxContract = await ethers.getContractAt("@openzeppelin/contracts/token/ERC20/IERC20.sol:IERC20", BASE_PAIR_CONFIG.WPAX_ADDRESS);
  const usdcContract = await ethers.getContractAt("@openzeppelin/contracts/token/ERC20/IERC20.sol:IERC20", BASE_PAIR_CONFIG.USDC_ADDRESS);
  
  const wpaxBalance = await wpaxContract.balanceOf(deployer.address);
  const usdcBalance = await usdcContract.balanceOf(deployer.address);
  
  console.log(`\n📊 Deployer Token Balances:`);
  console.log(`   WPAX: ${ethers.formatEther(wpaxBalance)}`);
  console.log(`   USDC: ${ethers.formatUnits(usdcBalance, 6)}`);
  
  if (wpaxBalance < wpaxAmount) {
    console.error(`❌ Insufficient WPAX balance. Need: ${ethers.formatEther(wpaxAmount)}, Have: ${ethers.formatEther(wpaxBalance)}`);
    return;
  }
  
  if (usdcBalance < usdcAmount) {
    console.error(`❌ Insufficient USDC balance. Need: ${ethers.formatUnits(usdcAmount, 6)}, Have: ${ethers.formatUnits(usdcBalance, 6)}`);
    return;
  }
  
  // 4. Approve tokens for the pair contract
  console.log("\n🔐 Approving token transfers...");
  
  const wpaxApproveTx = await wpaxContract.approve(pairAddress, wpaxAmount);
  await wpaxApproveTx.wait();
  console.log("✅ WPAX approved");
  
  const usdcApproveTx = await usdcContract.approve(pairAddress, usdcAmount);
  await usdcApproveTx.wait();
  console.log("✅ USDC approved");
  
  // 5. Initialize the pool with the calculated ratio
  console.log("\n🏊 Initializing pool with liquidity...");
  
  const initTx = await pair.initializeWithRatio(wpaxAmount, usdcAmount);
  const receipt = await initTx.wait();
  
  console.log("✅ Pool initialized successfully!");
  console.log(`   Transaction hash: ${receipt.hash}`);
  
  // 6. Verify the pool state
  const reserve0 = await pair.reserve0();
  const reserve1 = await pair.reserve1();
  const totalLP = await pair.totalLPTokens();
  const deployerLP = await pair.lpBalance(deployer.address);
  
  console.log(`\n📈 Pool State After Initialization:`);
  console.log(`   WPAX Reserve: ${ethers.formatEther(reserve0)}`);
  console.log(`   USDC Reserve: ${ethers.formatUnits(reserve1, 6)}`);
  console.log(`   Total LP Tokens: ${ethers.formatEther(totalLP)}`);
  console.log(`   Deployer LP Tokens: ${ethers.formatEther(deployerLP)}`);
  
  // 7. Test a small swap to verify functionality
  console.log(`\n🔄 Testing swap functionality...`);
  
  const testSwapAmount = ethers.parseEther("100"); // 100 WPAX
  const expectedUSDC = await pair.getAmountOut(testSwapAmount, true);
  
  console.log(`   Swap 100 WPAX → ${ethers.formatUnits(expectedUSDC, 6)} USDC`);
  console.log(`   Effective price: ${ethers.formatUnits(expectedUSDC, 6) / 100} USDC per WPAX`);
  console.log(`   USD price: $${(ethers.formatUnits(expectedUSDC, 6) / 100).toFixed(4)} per WPAX`);
  
  return {
    pairAddress,
    wpaxAmount: ethers.formatEther(wpaxAmount),
    usdcAmount: ethers.formatUnits(usdcAmount, 6),
    lpTokens: ethers.formatEther(deployerLP),
    effectivePrice: ethers.formatUnits(expectedUSDC, 6) / 100
  };
}

// Function to add more liquidity to maintain the peg
async function addLiquidity(pairAddress, wpaxAmount, usdcAmount) {
  const [signer] = await ethers.getSigners();
  const pair = await ethers.getContractAt("PaxeerAMMPair", pairAddress);
  
  // Get current reserves for ratio calculation
  const reserve0 = await pair.reserve0();
  const reserve1 = await pair.reserve1();
  const currentRatio = Number(ethers.formatEther(reserve0)) / Number(ethers.formatUnits(reserve1, 6));
  
  console.log(`Current pool ratio: ${currentRatio.toFixed(4)} WPAX per USDC`);
  
  const wpaxAmountBN = ethers.parseEther(wpaxAmount.toString());
  const usdcAmountBN = ethers.parseUnits(usdcAmount.toString(), 6);
  
  const addLiqTx = await pair.addLiquidity(
    wpaxAmountBN,
    usdcAmountBN,
    0 // Accept any amount of LP tokens
  );
  
  await addLiqTx.wait();
  console.log(`✅ Added ${wpaxAmount} WPAX and ${usdcAmount} USDC liquidity`);
}

// Function to perform a swap on the base pair
async function performSwap(pairAddress, amountIn, token0ToToken1, minAmountOut = 0) {
  const [signer] = await ethers.getSigners();
  const pair = await ethers.getContractAt("PaxeerAMMPair", pairAddress);
  
  if (token0ToToken1) {
    // WPAX → USDC
    const amountInBN = ethers.parseEther(amountIn.toString());
    const swapTx = await pair.swapToken0ForToken1(amountInBN, minAmountOut);
    await swapTx.wait();
    console.log(`✅ Swapped ${amountIn} WPAX for USDC`);
  } else {
    // USDC → WPAX
    const amountInBN = ethers.parseUnits(amountIn.toString(), 6);
    const swapTx = await pair.swapToken1ForToken0(amountInBN, minAmountOut);
    await swapTx.wait();
    console.log(`✅ Swapped ${amountIn} USDC for WPAX`);
  }
}

async function main() {
  try {
    const result = await initializeWPAXUSDCPair();
    
    console.log("\n🎉 WPAX-USDC Base Pair Successfully Initialized!");
    console.log("=====================================");
    console.log(`Pair Address: ${result.pairAddress}`);
    console.log(`Initial WPAX: ${result.wpaxAmount}`);
    console.log(`Initial USDC: ${result.usdcAmount}`);
    console.log(`LP Tokens Received: ${result.lpTokens}`);
    console.log(`Effective PAX Price: $${result.effectivePrice.toFixed(4)}`);
    
    console.log(`\n📋 Next Steps:`);
    console.log(`1. Deploy other pairs using this price as reference`);
    console.log(`2. Set up price oracles pointing to this base pair`);
    console.log(`3. Configure frontend to use pair address: ${result.pairAddress}`);
    console.log(`4. Monitor liquidity and adjust as needed`);
    
  } catch (error) {
    console.error("❌ Initialization failed:", error);
    throw error;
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

export { initializeWPAXUSDCPair, addLiquidity, performSwap };
