import hre from "hardhat";
const { ethers } = hre;

// Token addresses on Paxeer Network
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

// USD prices (to be fetched from CoinGecko in production)
const USD_PRICES = {
  WPAX: 0.25,  // PAX = $0.25
  WETH: 3500,  // ETH ~$3500
  xUSD: 1.0,   // Stable
  USDC: 1.0,   // Stable
  USDT: 1.0,   // Stable
  WBTC: 95000, // BTC ~$95k
  BNB: 700,    // BNB ~$700
  LINK: 25,    // LINK ~$25
  UNI: 15      // UNI ~$15
};

// Token decimals
const DECIMALS = {
  WPAX: 18, WETH: 18, xUSD: 18, BNB: 18, LINK: 18, UNI: 18,
  USDC: 6, USDT: 6, WBTC: 8
};

// Major trading pairs to deploy
const PAIRS = [
  // Base pairs with WPAX
  ["WPAX", "USDC"],
  ["WPAX", "WETH"], 
  ["WPAX", "WBTC"],
  ["WPAX", "xUSD"],
  
  // Major stablecoin pairs
  ["USDC", "USDT"],
  ["USDC", "xUSD"],
  ["USDT", "xUSD"],
  
  // ETH pairs
  ["WETH", "USDC"],
  ["WETH", "USDT"],
  ["WETH", "WBTC"],
  
  // BTC pairs
  ["WBTC", "USDC"],
  ["WBTC", "USDT"],
  
  // Major altcoins vs stables
  ["BNB", "USDC"],
  ["LINK", "USDC"], 
  ["UNI", "USDC"],
  
  // Some cross pairs
  ["BNB", "WETH"],
  ["LINK", "WETH"],
  ["UNI", "WETH"]
];

function calculateInitialLiquidity(token0, token1, liquidityUSD = 10000) {
  const price0 = USD_PRICES[token0];
  const price1 = USD_PRICES[token1];
  const decimals0 = DECIMALS[token0];
  const decimals1 = DECIMALS[token1];
  
  // Split liquidity equally between both tokens
  const token0USD = liquidityUSD / 2;
  const token1USD = liquidityUSD / 2;
  
  // Calculate token amounts based on USD value
  const amount0 = (token0USD / price0) * (10 ** decimals0);
  const amount1 = (token1USD / price1) * (10 ** decimals1);
  
  return {
    amount0: Math.floor(amount0),
    amount1: Math.floor(amount1),
    price0,
    price1
  };
}

async function deployPair(token0Symbol, token1Symbol, signer) {
  console.log(`\n📝 Deploying ${token0Symbol}-${token1Symbol} pair...`);
  
  const token0Address = TOKENS[token0Symbol];
  const token1Address = TOKENS[token1Symbol];
  const pairName = `${token0Symbol}-${token1Symbol} AMM Pool`;
  
  // Deploy pair contract
  const PaxeerAMMPair = await ethers.getContractFactory("PaxeerAMMPair");
  const pair = await PaxeerAMMPair.deploy(
    token0Address,
    token1Address, 
    pairName
  );
  
  await pair.waitForDeployment();
  const pairAddress = await pair.getAddress();
  
  console.log(`✅ Pair deployed at: ${pairAddress}`);
  
  // Calculate initial liquidity based on USD prices
  const liquidity = calculateInitialLiquidity(token0Symbol, token1Symbol);
  
  console.log(`💰 Initial liquidity:`);
  console.log(`   ${token0Symbol}: ${liquidity.amount0 / (10 ** DECIMALS[token0Symbol])} ($${liquidity.price0})`);
  console.log(`   ${token1Symbol}: ${liquidity.amount1 / (10 ** DECIMALS[token1Symbol])} ($${liquidity.price1})`);
  
  return {
    address: pairAddress,
    token0: token0Symbol,
    token1: token1Symbol,
    token0Address,
    token1Address,
    liquidity
  };
}

async function main() {
  console.log("🚀 Deploying Paxeer AMM Pairs...\n");
  
  const [deployer] = await ethers.getSigners();
  console.log("Deploying with account:", deployer.address);
  console.log("Account balance:", ethers.formatEther(await ethers.provider.getBalance(deployer.address)), "PAX");
  
  const deployedPairs = [];
  
  // Deploy all pairs
  for (const [token0, token1] of PAIRS) {
    try {
      const pairInfo = await deployPair(token0, token1, deployer);
      deployedPairs.push(pairInfo);
      
      // Small delay to avoid RPC rate limits
      await new Promise(resolve => setTimeout(resolve, 1000));
      
    } catch (error) {
      console.error(`❌ Failed to deploy ${token0}-${token1}:`, error.message);
    }
  }
  
  // Generate deployment summary
  console.log("\n🎉 Deployment Summary:");
  console.log("========================");
  
  const pairsByToken = {};
  deployedPairs.forEach(pair => {
    const key = `${pair.token0}-${pair.token1}`;
    console.log(`${key}: ${pair.address}`);
    
    // Group by token for easy reference
    [pair.token0, pair.token1].forEach(token => {
      if (!pairsByToken[token]) pairsByToken[token] = [];
      pairsByToken[token].push(pair);
    });
  });
  
  // Generate TypeScript interfaces for frontend
  const tsInterfaces = generateTypeScriptInterfaces(deployedPairs);
  console.log("\n📄 TypeScript interfaces generated in interfaces.ts");
  
  // Generate price feed contract addresses
  const priceFeeds = generatePriceFeedConfig(deployedPairs);
  console.log("\n💱 Price feed configuration generated");
  
  return {
    pairs: deployedPairs,
    pairsByToken,
    tsInterfaces,
    priceFeeds
  };
}

function generateTypeScriptInterfaces(pairs) {
  const interfaces = `
// Generated AMM Pair interfaces for Paxeer Network
export interface PairInfo {
  address: string;
  token0: string;
  token1: string;
  token0Address: string;
  token1Address: string;
}

export const PAXEER_PAIRS: Record<string, PairInfo> = {
${pairs.map(pair => 
  `  "${pair.token0}-${pair.token1}": {
    address: "${pair.address}",
    token0: "${pair.token0}",
    token1: "${pair.token1}", 
    token0Address: "${pair.token0Address}",
    token1Address: "${pair.token1Address}"
  }`
).join(',\n')}
};

export const PAIR_ADDRESSES = {
${pairs.map(pair => `  "${pair.token0}_${pair.token1}": "${pair.address}"`).join(',\n')}
};
`;
  
  return interfaces;
}

function generatePriceFeedConfig(pairs) {
  return pairs.map(pair => ({
    pair: `${pair.token0}-${pair.token1}`,
    address: pair.address,
    baseToken: pair.token0,
    quoteToken: pair.token1,
    initialPrice: USD_PRICES[pair.token1] / USD_PRICES[pair.token0]
  }));
}

// Fetch live prices from CoinGecko (for production)
async function fetchLivePrices() {
  const coinGeckoIds = {
    WETH: 'ethereum',
    USDC: 'usd-coin', 
    USDT: 'tether',
    WBTC: 'wrapped-bitcoin',
    BNB: 'binancecoin',
    LINK: 'chainlink',
    UNI: 'uniswap'
  };
  
  try {
    const ids = Object.values(coinGeckoIds).join(',');
    const response = await fetch(
      `https://api.coingecko.com/api/v3/simple/price?ids=${ids}&vs_currencies=usd`
    );
    const data = await response.json();
    
    // Update USD_PRICES with live data
    Object.entries(coinGeckoIds).forEach(([symbol, id]) => {
      if (data[id]?.usd) {
        USD_PRICES[symbol] = data[id].usd;
        console.log(`📊 ${symbol}: $${data[id].usd}`);
      }
    });
    
  } catch (error) {
    console.warn("⚠️  Failed to fetch live prices, using hardcoded values");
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

export { main, deployPair, calculateInitialLiquidity, fetchLivePrices };
