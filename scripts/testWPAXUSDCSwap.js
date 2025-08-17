import hre from "hardhat";
const { ethers } = hre;

async function main() {
    console.log("=== Testing WPAX-USDC Swap Functionality ===\n");

    // Contract addresses from documentation
    const WPAX_USDC_PAIR = "0xD0A9c6e6b5C37D5489F75C4a9f66bbe2927C6AfD";
    const WPAX_TOKEN = "0x17D6592A6B27564F3D0810D79405D366a4aC69e5";
    const USDC_TOKEN = "0x29E1f94F6b209B57eCdc1fE87448a6d085a78a5a";

    // Get signer
    const [signer] = await ethers.getSigners();
    console.log(`Using signer: ${signer.address}`);

    // ERC20 ABI for token operations
    const ERC20_ABI = [
        "function balanceOf(address) view returns (uint256)",
        "function approve(address,uint256) returns (bool)",
        "function allowance(address,address) view returns (uint256)",
        "function decimals() view returns (uint8)",
        "function symbol() view returns (string)"
    ];

    // PaxeerAMMPair ABI
    const PAIR_ABI = [
        "function TOKEN0() view returns (address)",
        "function TOKEN1() view returns (address)",
        "function reserve0() view returns (uint256)",
        "function reserve1() view returns (uint256)",
        "function getAmountOut(uint256 amountIn, bool token0ToToken1) view returns (uint256)",
        "function swapToken0ForToken1(uint256 amountIn, uint256 minAmountOut) returns (uint256)",
        "function swapToken1ForToken0(uint256 amountIn, uint256 minAmountOut) returns (uint256)",
        "event Swap(address indexed user, bool token0ToToken1, uint256 amountIn, uint256 amountOut, uint256 newPrice)"
    ];

    try {
        // Connect to contracts
        const pairContract = new ethers.Contract(WPAX_USDC_PAIR, PAIR_ABI, signer);
        const wpaxContract = new ethers.Contract(WPAX_TOKEN, ERC20_ABI, signer);
        const usdcContract = new ethers.Contract(USDC_TOKEN, ERC20_ABI, signer);

        // Get token info
        console.log("=== Token Information ===");
        const wpaxSymbol = await wpaxContract.symbol();
        const usdcSymbol = await usdcContract.symbol();
        const wpaxDecimals = await wpaxContract.decimals();
        const usdcDecimals = await usdcContract.decimals();
        
        console.log(`WPAX: ${wpaxSymbol} (${wpaxDecimals} decimals)`);
        console.log(`USDC: ${usdcSymbol} (${usdcDecimals} decimals)`);

        // Check pair token order
        const token0 = await pairContract.TOKEN0();
        const token1 = await pairContract.TOKEN1();
        console.log(`\n=== Pair Information ===`);
        console.log(`Token0: ${token0} (${token0.toLowerCase() === WPAX_TOKEN.toLowerCase() ? 'WPAX' : 'USDC'})`);
        console.log(`Token1: ${token1} (${token1.toLowerCase() === WPAX_TOKEN.toLowerCase() ? 'WPAX' : 'USDC'})`);

        // Check reserves
        const reserve0 = await pairContract.reserve0();
        const reserve1 = await pairContract.reserve1();
        console.log(`\n=== Current Reserves ===`);
        console.log(`Reserve0: ${ethers.formatUnits(reserve0, token0.toLowerCase() === WPAX_TOKEN.toLowerCase() ? 18 : 6)}`);
        console.log(`Reserve1: ${ethers.formatUnits(reserve1, token1.toLowerCase() === WPAX_TOKEN.toLowerCase() ? 18 : 6)}`);

        // Check user balances
        const wpaxBalance = await wpaxContract.balanceOf(signer.address);
        const usdcBalance = await usdcContract.balanceOf(signer.address);
        console.log(`\n=== User Balances ===`);
        console.log(`WPAX Balance: ${ethers.formatEther(wpaxBalance)}`);
        console.log(`USDC Balance: ${ethers.formatUnits(usdcBalance, 6)}`);

        // Test swap: 10 WPAX -> USDC
        const swapAmount = ethers.parseEther("10"); // 10 WPAX
        const isToken0ToToken1 = token0.toLowerCase() === WPAX_TOKEN.toLowerCase();

        if (wpaxBalance < swapAmount) {
            console.log(`\n❌ Insufficient WPAX balance for test swap`);
            console.log(`Required: 10 WPAX, Available: ${ethers.formatEther(wpaxBalance)}`);
            return;
        }

        // Get expected output
        const expectedOutput = await pairContract.getAmountOut(swapAmount, isToken0ToToken1);
        console.log(`\n=== Swap Preview ===`);
        console.log(`Swapping: 10 WPAX`);
        console.log(`Expected USDC output: ${ethers.formatUnits(expectedOutput, 6)}`);

        // Check and set approval
        const currentAllowance = await wpaxContract.allowance(signer.address, WPAX_USDC_PAIR);
        console.log(`\n=== Approval Check ===`);
        console.log(`Current allowance: ${ethers.formatEther(currentAllowance)} WPAX`);

        if (currentAllowance < swapAmount) {
            console.log(`Setting approval for pair contract...`);
            const approveTx = await wpaxContract.approve(WPAX_USDC_PAIR, swapAmount);
            await approveTx.wait();
            console.log(`✅ Approval set: ${approveTx.hash}`);
        }

        // Calculate minimum output (95% of expected, 5% slippage)
        const minAmountOut = (expectedOutput * 95n) / 100n;

        // Execute swap
        console.log(`\n=== Executing Swap ===`);
        console.log(`Minimum output (5% slippage): ${ethers.formatUnits(minAmountOut, 6)} USDC`);
        
        const swapTx = isToken0ToToken1 
            ? await pairContract.swapToken0ForToken1(swapAmount, minAmountOut)
            : await pairContract.swapToken1ForToken0(swapAmount, minAmountOut);

        console.log(`Swap transaction hash: ${swapTx.hash}`);
        console.log(`Waiting for confirmation...`);
        
        const receipt = await swapTx.wait();
        console.log(`✅ Swap confirmed in block: ${receipt.blockNumber}`);

        // Parse swap event
        const swapEvent = receipt.logs.find(log => {
            try {
                const parsed = pairContract.interface.parseLog(log);
                return parsed && parsed.name === 'Swap';
            } catch {
                return false;
            }
        });

        if (swapEvent) {
            const parsed = pairContract.interface.parseLog(swapEvent);
            console.log(`\n=== Swap Event Details ===`);
            console.log(`User: ${parsed.args.user}`);
            console.log(`Token0 to Token1: ${parsed.args.token0ToToken1}`);
            console.log(`Amount In: ${ethers.formatEther(parsed.args.amountIn)} WPAX`);
            console.log(`Amount Out: ${ethers.formatUnits(parsed.args.amountOut, 6)} USDC`);
            console.log(`New Price: ${parsed.args.newPrice}`);
        }

        // Check final balances
        const finalWpaxBalance = await wpaxContract.balanceOf(signer.address);
        const finalUsdcBalance = await usdcContract.balanceOf(signer.address);
        console.log(`\n=== Final Balances ===`);
        console.log(`WPAX Balance: ${ethers.formatEther(finalWpaxBalance)} (Change: ${ethers.formatEther(finalWpaxBalance - wpaxBalance)})`);
        console.log(`USDC Balance: ${ethers.formatUnits(finalUsdcBalance, 6)} (Change: +${ethers.formatUnits(finalUsdcBalance - usdcBalance, 6)})`);

        // Check updated reserves
        const newReserve0 = await pairContract.reserve0();
        const newReserve1 = await pairContract.reserve1();
        console.log(`\n=== Updated Reserves ===`);
        console.log(`Reserve0: ${ethers.formatUnits(newReserve0, token0.toLowerCase() === WPAX_TOKEN.toLowerCase() ? 18 : 6)}`);
        console.log(`Reserve1: ${ethers.formatUnits(newReserve1, token1.toLowerCase() === WPAX_TOKEN.toLowerCase() ? 18 : 6)}`);

        console.log(`\n🎉 Swap test completed successfully!`);

    } catch (error) {
        console.error("❌ Error testing swap:", error.message);
        if (error.reason) {
            console.error("Revert reason:", error.reason);
        }
        if (error.data) {
            console.error("Error data:", error.data);
        }
    }
}

main()
    .then(() => process.exit(0))
    .catch((error) => {
        console.error(error);
        process.exit(1);
    });
