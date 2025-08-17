import pkg from 'hardhat';
const { ethers } = pkg;

async function main() {
    console.log("🪙 Initializing xUSD Pairs with Current Balance...\n");
    
    const [signer] = await ethers.getSigners();
    console.log(`📝 Deployer: ${signer.address}`);
    
    // Contract addresses
    const addresses = {
        factory: "0x4A679253410272dd5232B3Ff7cF5dbB88f295319",
        router: "0x7a250d5630B4cF539739dF2C5dAcb4c659F2488D",
        WPAX: "0x17D6592A6B27564F3D0810D79405D366a4aC69e5", // Paxeer WPAX
        USDC: "0x29E1f94F6b209B57eCdc1fE87448a6d085a78a5a", // Paxeer USDC
        USDT: "0x2a401fE7616c4AbA69B147B4B725cE48ca7Ec660", // Paxeer USDT
        xUSD: "0x446dD820bEb0240be9907F9d5FD4087EdCCBB7fb"
    };
    
    // ABI for tokens and router
    const tokenABI = [
        "function balanceOf(address) view returns (uint256)",
        "function approve(address, uint256) returns (bool)",
        "function decimals() view returns (uint8)",
        "function transfer(address, uint256) returns (bool)"
    ];
    
    const routerABI = [
        "function addLiquidity(address,address,uint256,uint256,uint256,uint256,address,uint256) external returns (uint256,uint256,uint256)"
    ];
    
    // Initialize contracts
    const router = new ethers.Contract(addresses.router, routerABI, signer);
    const xUSD = new ethers.Contract(addresses.xUSD, tokenABI, signer);
    const WPAX = new ethers.Contract(addresses.WPAX, tokenABI, signer);
    const USDC = new ethers.Contract(addresses.USDC, tokenABI, signer);
    const USDT = new ethers.Contract(addresses.USDT, tokenABI, signer);
    
    try {
        // Check current balances
        const xUSDBalance = await xUSD.balanceOf(signer.address);
        const WPAXBalance = await WPAX.balanceOf(signer.address);
        const USDCBalance = await USDC.balanceOf(signer.address);
        const USDTBalance = await USDT.balanceOf(signer.address);
        
        console.log(`📊 Current Balances:`);
        console.log(`   xUSD: ${ethers.formatUnits(xUSDBalance, 18)} xUSD`);
        console.log(`   WPAX: ${ethers.formatEther(WPAXBalance)} WPAX`);
        console.log(`   USDC: ${ethers.formatUnits(USDCBalance, 6)} USDC`);
        console.log(`   USDT: ${ethers.formatUnits(USDTBalance, 6)} USDT`);
        
        if (xUSDBalance === 0n) {
            throw new Error("No xUSD balance available for liquidity");
        }
        
        // Define xUSD pairs to initialize
        const xUSDPairs = [
            {
                name: "WPAX-xUSD",
                tokenA: addresses.WPAX,
                tokenB: addresses.xUSD,
                contractA: WPAX,
                contractB: xUSD,
                balanceA: WPAXBalance,
                balanceB: xUSDBalance,
                decimalsA: 18,
                decimalsB: 18,
                // Use 4:1 ratio for WPAX-xUSD (WPAX=$0.25, xUSD=$1.00)
                amountA: ethers.parseEther("80000"), // 80k WPAX ($20k value)
                amountB: ethers.parseUnits("20000", 18) // 20k xUSD ($20k value)
            },
            {
                name: "USDC-xUSD", 
                tokenA: addresses.USDC,
                tokenB: addresses.xUSD,
                contractA: USDC,
                contractB: xUSD,
                balanceA: USDCBalance,
                balanceB: xUSDBalance,
                decimalsA: 6,
                decimalsB: 18,
                // 1:1 ratio for USDC-xUSD
                amountA: ethers.parseUnits("40000", 6), // 40k USDC
                amountB: ethers.parseUnits("40000", 18) // 40k xUSD
            },
            {
                name: "USDT-xUSD",
                tokenA: addresses.USDT,
                tokenB: addresses.xUSD,
                contractA: USDT,
                contractB: xUSD,
                balanceA: USDTBalance,
                balanceB: xUSDBalance,
                decimalsA: 6,
                decimalsB: 18,
                // 1:1 ratio for USDT-xUSD
                amountA: ethers.parseUnits("20000", 6), // 20k USDT
                amountB: ethers.parseUnits("20000", 18) // 20k xUSD
            }
        ];
        
        let totalxUSDNeeded = 0n;
        for (const pair of xUSDPairs) {
            totalxUSDNeeded += pair.amountB;
        }
        
        console.log(`\n📈 Total xUSD needed: ${ethers.formatUnits(totalxUSDNeeded, 18)} xUSD`);
        console.log(`📊 Available xUSD: ${ethers.formatUnits(xUSDBalance, 18)} xUSD`);
        
        if (xUSDBalance < totalxUSDNeeded) {
            console.log(`⚠️  Insufficient xUSD. Adjusting amounts proportionally...`);
            const ratio = Number(xUSDBalance) / Number(totalxUSDNeeded) * 0.95; // 95% to leave buffer
            
            for (const pair of xUSDPairs) {
                pair.amountB = BigInt(Math.floor(Number(pair.amountB) * ratio));
                // Adjust tokenA amount proportionally
                pair.amountA = BigInt(Math.floor(Number(pair.amountA) * ratio));
            }
        }
        
        // Initialize each xUSD pair
        for (const pair of xUSDPairs) {
            console.log(`\n🔄 Initializing ${pair.name}...`);
            
            // Check if we have enough of both tokens
            if (pair.balanceA < pair.amountA) {
                console.log(`❌ Insufficient ${pair.name.split('-')[0]} balance. Skipping.`);
                continue;
            }
            
            if (pair.balanceB < pair.amountB) {
                console.log(`❌ Insufficient xUSD balance. Skipping.`);
                continue;
            }
            
            try {
                console.log(`   Amounts: ${ethers.formatUnits(pair.amountA, pair.decimalsA)} ${pair.name.split('-')[0]} + ${ethers.formatUnits(pair.amountB, pair.decimalsB)} xUSD`);
                
                // Approve tokens
                console.log(`   📝 Approving tokens...`);
                const approveA = await pair.contractA.approve(addresses.router, pair.amountA);
                await approveA.wait();
                
                const approveB = await pair.contractB.approve(addresses.router, pair.amountB);
                await approveB.wait();
                
                // Add liquidity
                console.log(`   💰 Adding liquidity...`);
                const deadline = Math.floor(Date.now() / 1000) + 1800; // 30 minutes
                
                const tx = await router.addLiquidity(
                    pair.tokenA,
                    pair.tokenB,
                    pair.amountA,
                    pair.amountB,
                    ethers.parseUnits("1", pair.decimalsA), // minAmountA
                    ethers.parseUnits("1", pair.decimalsB), // minAmountB
                    signer.address,
                    deadline,
                    { gasLimit: 500000 }
                );
                
                console.log(`   🚀 Transaction sent: ${tx.hash}`);
                const receipt = await tx.wait();
                
                if (receipt.status === 1) {
                    console.log(`   ✅ ${pair.name} initialized successfully!`);
                    console.log(`   📋 Gas used: ${receipt.gasUsed.toString()}`);
                } else {
                    throw new Error("Transaction failed");
                }
                
            } catch (error) {
                console.log(`   ❌ Failed to initialize ${pair.name}: ${error.message}`);
            }
        }
        
        // Check final balances
        console.log(`\n📊 Final Balances:`);
        const finalxUSD = await xUSD.balanceOf(signer.address);
        const finalWPAX = await WPAX.balanceOf(signer.address);
        const finalUSDC = await USDC.balanceOf(signer.address);
        const finalUSDT = await USDT.balanceOf(signer.address);
        
        console.log(`   xUSD: ${ethers.formatUnits(finalxUSD, 18)} (was ${ethers.formatUnits(xUSDBalance, 18)})`);
        console.log(`   WPAX: ${ethers.formatEther(finalWPAX)} (was ${ethers.formatEther(WPAXBalance)})`);
        console.log(`   USDC: ${ethers.formatUnits(finalUSDC, 6)} (was ${ethers.formatUnits(USDCBalance, 6)})`);
        console.log(`   USDT: ${ethers.formatUnits(finalUSDT, 6)} (was ${ethers.formatUnits(USDTBalance, 6)})`);
        
        console.log(`\n🎉 xUSD pairs initialization complete!`);
        
    } catch (error) {
        console.error(`❌ Script failed: ${error.message}`);
        if (error.reason) {
            console.error(`Reason: ${error.reason}`);
        }
    }
}

main()
    .then(() => process.exit(0))
    .catch((error) => {
        console.error(error);
        process.exit(1);
    });
