# Paxeer Network DEX Developer Documentation

## Overview

The Paxeer Network DEX is built using **Direct AMM Pool Architecture**, where each trading pair is a standalone smart contract. There is no central factory or router - developers interact directly with individual pool contracts.

## Network Information

- **Name**: Paxeer Network
- **Chain ID**: 80000
- **RPC URL**: `https://rpc-paxeer-network-djjz47ii4b.t.conduit.xyz`
- **Explorer**: `https://paxscan.paxeer.app`

## Architecture

### Direct Pool System
Unlike traditional AMM DEXs (Uniswap V2/V3), this DEX uses:
- **No Factory Contract**: Pools are deployed independently
- **No Router Contract**: Direct interaction with each pool
- **Individual Pool Management**: Each pair has its own reserves and liquidity

### Benefits
- **Lower Gas Costs**: No router overhead
- **Custom Pool Logic**: Each pool can have unique features
- **Direct Access**: Simplified integration for developers

## Deployed Pools

### Primary Pools (WPAX Base Pairs)
| Pool | Address | Token0 | Token1 | Liquidity |
|------|---------|--------|--------|-----------|
| WPAX-USDC | `0xD0A9c6e6b5C37D5489F75C4a9f66bbe2927C6AfD` | WPAX | USDC | $50,000 |
| WPAX-WETH | `0xF658D307F9FdC2A289383a0f715a3aDAB1A68b2F` | WPAX | WETH | $35,000 |
| WPAX-WBTC | `0xa9d851579D6cF5D962277CB37DE90A41cad3311d` | WPAX | WBTC | $30,000 |

### Stablecoin Pools
| Pool | Address | Token0 | Token1 | Liquidity |
|------|---------|--------|--------|-----------|
| WPAX-xUSD | `0x348bdA1baA35Dcfe4F2011506B9Ab1D9Bb01C7C1` | WPAX | xUSD | $20,000 |
| USDC-USDT | `0x55ce2478FB4f55802bb2059210894e4A5c243b09` | USDC | USDT | $30,000 |
| USDC-xUSD | `0x21c2fb41d8C210de54908D7C2b50274E7034349D` | USDC | xUSD | $40,000 |
| USDT-xUSD | `0xc94b7F9c954d3D3E71bbA6374CEf4A31C3544Ab5` | USDT | xUSD | $20,000 |

### Secondary Pools
| Pool | Address | Token0 | Token1 | Liquidity |
|------|---------|--------|--------|-----------|
| WETH-USDC | `0xe43F526cD51899a3fB1EbaC87d6B622D4F9f6B89` | WETH | USDC | $25,000 |
| WETH-USDT | `0x1bC3e60994C5853a8E9226131031a51230cD8886` | WETH | USDT | $25,000 |
| WETH-WBTC | `0xA57D4baE4eC71F044e30d3BB6b0D46ea4c8a04e8` | WETH | WBTC | $20,000 |
| WBTC-USDC | `0xfAaE9021B9F2cb805fAd38f066CD41e0C5353229` | WBTC | USDC | $20,000 |
| WBTC-USDT | `0x54a42E8c3d5d88b2aBB1033d46078fe63E5ADccE` | WBTC | USDT | $20,000 |

### Altcoin Pools
| Pool | Address | Token0 | Token1 | Liquidity |
|------|---------|--------|--------|-----------|
| BNB-USDC | `0xE0757BEE425760f08b2529023E168b41A2fF082F` | BNB | USDC | $15,000 |
| LINK-USDC | `0x04bF41b24122Ad00a539687ECc3DA6828dE9AaE4` | LINK | USDC | $15,000 |
| UNI-USDC | `0x9040D41BE87E1e87877347B6885a669F48847Be3` | UNI | USDC | $15,000 |
| BNB-WETH | `0x5Baad714E9880f9C42f7e6ca6d8b6c69cA2Be0cc` | BNB | WETH | $10,000 |
| LINK-WETH | `0x52a08910E352F6158A5A2D122b101be10dBC67e3` | LINK | WETH | $10,000 |
| UNI-WETH | `0x5d434b3A8Ae5Ae468C6d5339B0A1e51cAccF5Ef2` | UNI | WETH | $10,000 |

## Token Addresses

| Symbol | Address | Decimals | Price |
|--------|---------|----------|-------|
| WPAX | `0x17D6592A6B27564F3D0810D79405D366a4aC69e5` | 18 | $0.25 |
| USDC | `0x29E1f94F6b209B57eCdc1fE87448a6d085a78a5a` | 6 | $1.00 |
| USDT | `0x2a401fE7616c4AbA69B147B4B725cE48ca7Ec660` | 6 | $1.00 |
| xUSD | `0x446dD820bEb0240be9907F9d5FD4087EdCCBB7fb` | 18 | $1.00 |
| WETH | `0xD0C1a714c46c364DBDd4E0F7b0B6bA5354460dA7` | 18 | ~$3,500 |
| WBTC | `0x96465d06640aff1A00888d4b9217C9EaE708C419` | 8 | ~$70,000 |
| BNB | `0xb947Bcd6bccE03846ac716fC39A3133c4bF0108e` | 18 | ~$650 |
| LINK | `0x7a6AC59351dc5fcE9c90E6568CB5CE25De19473C` | 18 | ~$20 |
| UNI | `0x90A271d104aEA929b68867B3050EfACbc1A28E84` | 18 | ~$12 |

## Smart Contract ABI

### PaxeerAMMPair Contract ABI

```json
[
  {
    "inputs": [
      {"internalType": "address", "name": "_token0", "type": "address"},
      {"internalType": "address", "name": "_token1", "type": "address"},
      {"internalType": "string", "name": "_pairName", "type": "string"}
    ],
    "stateMutability": "nonpayable",
    "type": "constructor"
  },
  {
    "anonymous": false,
    "inputs": [
      {"indexed": true, "internalType": "address", "name": "provider", "type": "address"},
      {"indexed": false, "internalType": "uint256", "name": "amount0", "type": "uint256"},
      {"indexed": false, "internalType": "uint256", "name": "amount1", "type": "uint256"},
      {"indexed": false, "internalType": "uint256", "name": "lpTokens", "type": "uint256"}
    ],
    "name": "LiquidityAdded",
    "type": "event"
  },
  {
    "anonymous": false,
    "inputs": [
      {"indexed": true, "internalType": "address", "name": "provider", "type": "address"},
      {"indexed": false, "internalType": "uint256", "name": "amount0", "type": "uint256"},
      {"indexed": false, "internalType": "uint256", "name": "amount1", "type": "uint256"},
      {"indexed": false, "internalType": "uint256", "name": "lpTokens", "type": "uint256"}
    ],
    "name": "LiquidityRemoved",
    "type": "event"
  },
  {
    "anonymous": false,
    "inputs": [
      {"indexed": true, "internalType": "address", "name": "user", "type": "address"},
      {"indexed": false, "internalType": "bool", "name": "token0ToToken1", "type": "bool"},
      {"indexed": false, "internalType": "uint256", "name": "amountIn", "type": "uint256"},
      {"indexed": false, "internalType": "uint256", "name": "amountOut", "type": "uint256"},
      {"indexed": false, "internalType": "uint256", "name": "newPrice", "type": "uint256"}
    ],
    "name": "Swap",
    "type": "event"
  },
  {
    "inputs": [],
    "name": "TOKEN0",
    "outputs": [{"internalType": "address", "name": "", "type": "address"}],
    "stateMutability": "view",
    "type": "function"
  },
  {
    "inputs": [],
    "name": "TOKEN1",
    "outputs": [{"internalType": "address", "name": "", "type": "address"}],
    "stateMutability": "view",
    "type": "function"
  },
  {
    "inputs": [],
    "name": "TOKEN0_DECIMALS",
    "outputs": [{"internalType": "uint8", "name": "", "type": "uint8"}],
    "stateMutability": "view",
    "type": "function"
  },
  {
    "inputs": [],
    "name": "TOKEN1_DECIMALS",
    "outputs": [{"internalType": "uint8", "name": "", "type": "uint8"}],
    "stateMutability": "view",
    "type": "function"
  },
  {
    "inputs": [
      {"internalType": "uint256", "name": "amount0", "type": "uint256"},
      {"internalType": "uint256", "name": "amount1", "type": "uint256"},
      {"internalType": "uint256", "name": "minLPTokens", "type": "uint256"}
    ],
    "name": "addLiquidity",
    "outputs": [{"internalType": "uint256", "name": "lpTokens", "type": "uint256"}],
    "stateMutability": "nonpayable",
    "type": "function"
  },
  {
    "inputs": [
      {"internalType": "uint256", "name": "lpTokens", "type": "uint256"},
      {"internalType": "uint256", "name": "minAmount0", "type": "uint256"},
      {"internalType": "uint256", "name": "minAmount1", "type": "uint256"}
    ],
    "name": "removeLiquidity",
    "outputs": [
      {"internalType": "uint256", "name": "amount0", "type": "uint256"},
      {"internalType": "uint256", "name": "amount1", "type": "uint256"}
    ],
    "stateMutability": "nonpayable",
    "type": "function"
  },
  {
    "inputs": [
      {"internalType": "uint256", "name": "amountIn", "type": "uint256"},
      {"internalType": "uint256", "name": "minAmountOut", "type": "uint256"}
    ],
    "name": "swapToken0ForToken1",
    "outputs": [{"internalType": "uint256", "name": "amountOut", "type": "uint256"}],
    "stateMutability": "nonpayable",
    "type": "function"
  },
  {
    "inputs": [
      {"internalType": "uint256", "name": "amountIn", "type": "uint256"},
      {"internalType": "uint256", "name": "minAmountOut", "type": "uint256"}
    ],
    "name": "swapToken1ForToken0",
    "outputs": [{"internalType": "uint256", "name": "amountOut", "type": "uint256"}],
    "stateMutability": "nonpayable",
    "type": "function"
  },
  {
    "inputs": [
      {"internalType": "uint256", "name": "amountIn", "type": "uint256"},
      {"internalType": "bool", "name": "token0ToToken1", "type": "bool"}
    ],
    "name": "getAmountOut",
    "outputs": [{"internalType": "uint256", "name": "amountOut", "type": "uint256"}],
    "stateMutability": "view",
    "type": "function"
  },
  {
    "inputs": [],
    "name": "reserve0",
    "outputs": [{"internalType": "uint256", "name": "", "type": "uint256"}],
    "stateMutability": "view",
    "type": "function"
  },
  {
    "inputs": [],
    "name": "reserve1",
    "outputs": [{"internalType": "uint256", "name": "", "type": "uint256"}],
    "stateMutability": "view",
    "type": "function"
  },
  {
    "inputs": [{"internalType": "address", "name": "", "type": "address"}],
    "name": "lpBalance",
    "outputs": [{"internalType": "uint256", "name": "", "type": "uint256"}],
    "stateMutability": "view",
    "type": "function"
  },
  {
    "inputs": [],
    "name": "totalLPTokens",
    "outputs": [{"internalType": "uint256", "name": "", "type": "uint256"}],
    "stateMutability": "view",
    "type": "function"
  },
  {
    "inputs": [],
    "name": "lastPrice0",
    "outputs": [{"internalType": "uint256", "name": "", "type": "uint256"}],
    "stateMutability": "view",
    "type": "function"
  },
  {
    "inputs": [],
    "name": "lastPrice1",
    "outputs": [{"internalType": "uint256", "name": "", "type": "uint256"}],
    "stateMutability": "view",
    "type": "function"
  },
  {
    "inputs": [],
    "name": "name",
    "outputs": [{"internalType": "string", "name": "", "type": "string"}],
    "stateMutability": "view",
    "type": "function"
  },
  {
    "inputs": [],
    "name": "symbol",
    "outputs": [{"internalType": "string", "name": "", "type": "string"}],
    "stateMutability": "view",
    "type": "function"
  }
]
```

## Frontend Integration Guide

### 1. Connecting to Paxeer Network

```javascript
// Add Paxeer Network to MetaMask
const paxeerNetwork = {
  chainId: '0x13880', // 80000 in hex
  chainName: 'Paxeer Network',
  nativeCurrency: {
    name: 'PAX',
    symbol: 'PAX',
    decimals: 18
  },
  rpcUrls: ['https://rpc-paxeer-network-djjz47ii4b.t.conduit.xyz'],
  blockExplorerUrls: ['https://paxscan.paxeer.app']
};

// Request to add the network
await window.ethereum.request({
  method: 'wallet_addEthereumChain',
  params: [paxeerNetwork]
});
```

### 2. Contract Interaction Setup

```javascript
import { ethers } from 'ethers';

// RPC Provider
const provider = new ethers.JsonRpcProvider(
  'https://rpc-paxeer-network-djjz47ii4b.t.conduit.xyz'
);

// Pool Contract Instance
const WPAX_USDC_ADDRESS = '0xD0A9c6e6b5C37D5489F75C4a9f66bbe2927C6AfD';
const poolContract = new ethers.Contract(WPAX_USDC_ADDRESS, POOL_ABI, signer);
```

### 3. Reading Pool Data

```javascript
// Get pool reserves
const reserve0 = await poolContract.reserve0();
const reserve1 = await poolContract.reserve1();

// Get token addresses
const token0 = await poolContract.TOKEN0();
const token1 = await poolContract.TOKEN1();

// Get pool name and symbol
const poolName = await poolContract.name();
const poolSymbol = await poolContract.symbol();

// Get user's LP balance
const userLPBalance = await poolContract.lpBalance(userAddress);

// Calculate price
const price = (reserve1 * (10 ** token0Decimals)) / (reserve0 * (10 ** token1Decimals));
```

### 4. Trading Functions

#### Swap Tokens

```javascript
// Swap Token0 for Token1 (e.g., WPAX for USDC)
async function swapToken0ForToken1(amountIn, minAmountOut) {
  // First approve token spending
  const token0Contract = new ethers.Contract(token0Address, ERC20_ABI, signer);
  await token0Contract.approve(poolAddress, amountIn);
  
  // Execute swap
  const tx = await poolContract.swapToken0ForToken1(amountIn, minAmountOut);
  return await tx.wait();
}

// Swap Token1 for Token0 (e.g., USDC for WPAX)
async function swapToken1ForToken0(amountIn, minAmountOut) {
  const token1Contract = new ethers.Contract(token1Address, ERC20_ABI, signer);
  await token1Contract.approve(poolAddress, amountIn);
  
  const tx = await poolContract.swapToken1ForToken0(amountIn, minAmountOut);
  return await tx.wait();
}

// Get quote before swap
const amountOut = await poolContract.getAmountOut(amountIn, true); // true for token0->token1
```

#### Add Liquidity

```javascript
async function addLiquidity(amount0, amount1, minLPTokens) {
  // Approve both tokens
  const token0Contract = new ethers.Contract(token0Address, ERC20_ABI, signer);
  const token1Contract = new ethers.Contract(token1Address, ERC20_ABI, signer);
  
  await token0Contract.approve(poolAddress, amount0);
  await token1Contract.approve(poolAddress, amount1);
  
  // Add liquidity
  const tx = await poolContract.addLiquidity(amount0, amount1, minLPTokens);
  return await tx.wait();
}
```

#### Remove Liquidity

```javascript
async function removeLiquidity(lpTokens, minAmount0, minAmount1) {
  const tx = await poolContract.removeLiquidity(lpTokens, minAmount0, minAmount1);
  return await tx.wait();
}
```

### 5. Event Listening

```javascript
// Listen to swap events
poolContract.on('Swap', (user, token0ToToken1, amountIn, amountOut, newPrice) => {
  console.log('Swap executed:', {
    user,
    direction: token0ToToken1 ? 'Token0->Token1' : 'Token1->Token0',
    amountIn: ethers.formatUnits(amountIn, token0ToToken1 ? token0Decimals : token1Decimals),
    amountOut: ethers.formatUnits(amountOut, token0ToToken1 ? token1Decimals : token0Decimals),
    newPrice: newPrice.toString()
  });
});

// Listen to liquidity events
poolContract.on('LiquidityAdded', (provider, amount0, amount1, lpTokens) => {
  console.log('Liquidity added:', {
    provider,
    amount0: ethers.formatUnits(amount0, token0Decimals),
    amount1: ethers.formatUnits(amount1, token1Decimals),
    lpTokens: ethers.formatEther(lpTokens)
  });
});
```

## Backend Integration Guide

### 1. Price Oracle Implementation

```javascript
class PaxeerPriceOracle {
  constructor(provider) {
    this.provider = provider;
    this.pools = new Map();
    this.initializePools();
  }

  async initializePools() {
    // Initialize all pool contracts
    for (const pool of DEPLOYED_POOLS) {
      const contract = new ethers.Contract(pool.address, POOL_ABI, this.provider);
      this.pools.set(`${pool.token0.symbol}-${pool.token1.symbol}`, {
        contract,
        token0: pool.token0,
        token1: pool.token1
      });
    }
  }

  async getPrice(token0Symbol, token1Symbol) {
    const poolKey = `${token0Symbol}-${token1Symbol}`;
    const reversePoolKey = `${token1Symbol}-${token0Symbol}`;
    
    let pool = this.pools.get(poolKey);
    let isReversed = false;
    
    if (!pool) {
      pool = this.pools.get(reversePoolKey);
      isReversed = true;
    }
    
    if (!pool) {
      throw new Error(`No pool found for ${token0Symbol}-${token1Symbol}`);
    }

    const reserve0 = await pool.contract.reserve0();
    const reserve1 = await pool.contract.reserve1();
    
    if (isReversed) {
      return (reserve0 * (10 ** pool.token1.decimals)) / (reserve1 * (10 ** pool.token0.decimals));
    } else {
      return (reserve1 * (10 ** pool.token0.decimals)) / (reserve0 * (10 ** pool.token1.decimals));
    }
  }

  async getAllPrices() {
    const prices = {};
    for (const [poolName, poolData] of this.pools) {
      try {
        const price = await this.getPrice(poolData.token0.symbol, poolData.token1.symbol);
        prices[poolName] = price;
      } catch (error) {
        console.error(`Error getting price for ${poolName}:`, error);
      }
    }
    return prices;
  }
}
```

### 2. Liquidity Analytics

```javascript
class LiquidityAnalytics {
  async getPoolAnalytics(poolAddress) {
    const pool = new ethers.Contract(poolAddress, POOL_ABI, provider);
    
    const [reserve0, reserve1, totalLP, token0, token1] = await Promise.all([
      pool.reserve0(),
      pool.reserve1(),
      pool.totalLPTokens(),
      pool.TOKEN0(),
      pool.TOKEN1()
    ]);

    // Get token decimals
    const token0Contract = new ethers.Contract(token0, ERC20_ABI, provider);
    const token1Contract = new ethers.Contract(token1, ERC20_ABI, provider);
    
    const [decimals0, decimals1, symbol0, symbol1] = await Promise.all([
      token0Contract.decimals(),
      token1Contract.decimals(),
      token0Contract.symbol(),
      token1Contract.symbol()
    ]);

    return {
      poolAddress,
      token0: { address: token0, symbol: symbol0, decimals: decimals0 },
      token1: { address: token1, symbol: symbol1, decimals: decimals1 },
      reserves: {
        token0: ethers.formatUnits(reserve0, decimals0),
        token1: ethers.formatUnits(reserve1, decimals1)
      },
      totalLPTokens: ethers.formatEther(totalLP),
      price: (reserve1 * (10 ** decimals0)) / (reserve0 * (10 ** decimals1))
    };
  }
}
```

### 3. Multi-hop Routing

```javascript
class PaxeerRouter {
  constructor(provider) {
    this.provider = provider;
    this.pools = new Map();
    this.graph = new Map();
    this.buildRoutingGraph();
  }

  buildRoutingGraph() {
    // Build routing graph from deployed pools
    for (const pool of DEPLOYED_POOLS) {
      const token0 = pool.token0.symbol;
      const token1 = pool.token1.symbol;
      
      if (!this.graph.has(token0)) this.graph.set(token0, []);
      if (!this.graph.has(token1)) this.graph.set(token1, []);
      
      this.graph.get(token0).push({ token: token1, pool: pool.address });
      this.graph.get(token1).push({ token: token0, pool: pool.address });
    }
  }

  findRoute(fromToken, toToken, maxHops = 3) {
    // Implement BFS to find optimal route
    const queue = [{ token: fromToken, path: [fromToken], pools: [] }];
    const visited = new Set();
    const routes = [];

    while (queue.length > 0) {
      const { token, path, pools } = queue.shift();
      
      if (token === toToken) {
        routes.push({ path, pools });
        continue;
      }
      
      if (path.length > maxHops || visited.has(token)) continue;
      visited.add(token);
      
      const neighbors = this.graph.get(token) || [];
      for (const neighbor of neighbors) {
        if (!path.includes(neighbor.token)) {
          queue.push({
            token: neighbor.token,
            path: [...path, neighbor.token],
            pools: [...pools, neighbor.pool]
          });
        }
      }
    }
    
    return routes.sort((a, b) => a.path.length - b.path.length);
  }

  async getOptimalRoute(fromToken, toToken, amountIn) {
    const routes = this.findRoute(fromToken, toToken);
    let bestRoute = null;
    let bestAmountOut = 0n;

    for (const route of routes) {
      try {
        const amountOut = await this.simulateRoute(route, amountIn);
        if (amountOut > bestAmountOut) {
          bestAmountOut = amountOut;
          bestRoute = route;
        }
      } catch (error) {
        console.warn(`Route simulation failed:`, error);
      }
    }

    return { route: bestRoute, amountOut: bestAmountOut };
  }
}
```

## Best Practices

### 1. Gas Optimization
- **Batch Operations**: Combine multiple calls when possible
- **Approve Once**: Use `approve(type(uint256).max)` for frequently used tokens
- **Check Allowances**: Verify allowances before approval transactions

### 2. Slippage Protection
- **Always Set Minimums**: Use `minAmountOut` parameters
- **Calculate Slippage**: `minAmountOut = expectedAmount * (1 - slippage)`
- **Time Limits**: Implement transaction deadlines

### 3. Error Handling
- **Revert Reasons**: Parse contract revert reasons
- **Network Issues**: Implement retry mechanisms
- **User Feedback**: Provide clear error messages

### 4. Security Considerations
- **Input Validation**: Validate all user inputs
- **MEV Protection**: Consider MEV-resistant designs
- **Allowance Management**: Monitor and manage token allowances

## Testing

### Test Networks
- Use Paxeer Network testnet for development
- Test with small amounts on mainnet initially

### Integration Tests
```javascript
describe('DEX Integration Tests', () => {
  it('should swap tokens correctly', async () => {
    const amountIn = ethers.parseEther('1'); // 1 WPAX
    const expectedOut = await poolContract.getAmountOut(amountIn, true);
    const minAmountOut = expectedOut * 95n / 100n; // 5% slippage
    
    const tx = await poolContract.swapToken0ForToken1(amountIn, minAmountOut);
    const receipt = await tx.wait();
    
    expect(receipt.status).to.equal(1);
  });
});
```

## Support and Resources

- **Explorer**: https://paxscan.paxeer.app
- **RPC**: https://rpc-paxeer-network-djjz47ii4b.t.conduit.xyz
- **Contract Verification**: Use Hardhat with `--network paxeer-network`

## Example DApp Structure

```
dex-frontend/
├── src/
│   ├── contracts/
│   │   ├── PaxeerAMMPair.json
│   │   └── addresses.json
│   ├── hooks/
│   │   ├── usePool.js
│   │   ├── useSwap.js
│   │   └── useLiquidity.js
│   ├── components/
│   │   ├── SwapInterface.jsx
│   │   ├── LiquidityPanel.jsx
│   │   └── PoolStats.jsx
│   └── utils/
│       ├── contracts.js
│       ├── calculations.js
│       └── formatting.js
```

This documentation provides everything needed to build a full-featured DEX on Paxeer Network using the direct AMM pool architecture.
