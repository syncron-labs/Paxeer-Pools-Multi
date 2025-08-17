// SPDX-License-Identifier: MIT
pragma solidity ^0.8.0;

import "@openzeppelin/contracts/token/ERC20/IERC20.sol";

contract PAXWPAXPair {
    address public immutable PAX_TOKEN;
    address public immutable WPAX_TOKEN;
    
    uint256 public paxReserve;
    uint256 public wpaxReserve;
    uint256 public totalLPTokens;
    
    mapping(address => uint256) public lpBalance;
    
    uint256 private constant FEE_DENOMINATOR = 1000;
    uint256 private constant FEE_NUMERATOR = 3; // 0.3% fee
    uint256 private constant MINIMUM_LIQUIDITY = 1000;
    
    event Swap(address indexed user, bool paxToWpax, uint256 amountIn, uint256 amountOut);
    event LiquidityAdded(address indexed provider, uint256 paxAmount, uint256 wpaxAmount, uint256 lpTokens);
    event LiquidityRemoved(address indexed provider, uint256 paxAmount, uint256 wpaxAmount, uint256 lpTokens);
    
    constructor(address _paxToken, address _wpaxToken) {
        PAX_TOKEN = _paxToken;
        WPAX_TOKEN = _wpaxToken;
    }
    
    function swapPAXtoWPAX(uint256 amountIn, uint256 minAmountOut) external returns (uint256 amountOut) {
        require(amountIn > 0, "Amount must be greater than 0");
        require(wpaxReserve > 0, "Insufficient WPAX liquidity");
        
        // Calculate output amount with fee
        uint256 amountInWithFee = amountIn * (FEE_DENOMINATOR - FEE_NUMERATOR);
        uint256 numerator = amountInWithFee * wpaxReserve;
        uint256 denominator = (paxReserve * FEE_DENOMINATOR) + amountInWithFee;
        amountOut = numerator / denominator;
        
        require(amountOut >= minAmountOut, "Slippage exceeded");
        require(amountOut < wpaxReserve, "Insufficient WPAX reserve");
        
        // Transfer PAX from user to this contract
        require(IERC20(PAX_TOKEN).transferFrom(msg.sender, address(this), amountIn), "PAX transfer failed");
        
        // Transfer WPAX to user
        require(IERC20(WPAX_TOKEN).transfer(msg.sender, amountOut), "WPAX transfer failed");
        
        // Update reserves
        paxReserve += amountIn;
        wpaxReserve -= amountOut;
        
        emit Swap(msg.sender, true, amountIn, amountOut);
    }
    
    function swapWPAXtoPAX(uint256 amountIn, uint256 minAmountOut) external returns (uint256 amountOut) {
        require(amountIn > 0, "Amount must be greater than 0");
        require(paxReserve > 0, "Insufficient PAX liquidity");
        
        // Calculate output amount with fee
        uint256 amountInWithFee = amountIn * (FEE_DENOMINATOR - FEE_NUMERATOR);
        uint256 numerator = amountInWithFee * paxReserve;
        uint256 denominator = (wpaxReserve * FEE_DENOMINATOR) + amountInWithFee;
        amountOut = numerator / denominator;
        
        require(amountOut >= minAmountOut, "Slippage exceeded");
        require(amountOut < paxReserve, "Insufficient PAX reserve");
        
        // Transfer WPAX from user to this contract
        require(IERC20(WPAX_TOKEN).transferFrom(msg.sender, address(this), amountIn), "WPAX transfer failed");
        
        // Transfer PAX to user
        require(IERC20(PAX_TOKEN).transfer(msg.sender, amountOut), "PAX transfer failed");
        
        // Update reserves
        wpaxReserve += amountIn;
        paxReserve -= amountOut;
        
        emit Swap(msg.sender, false, amountIn, amountOut);
    }
    
    function addLiquidity(uint256 paxAmount, uint256 wpaxAmount) external returns (uint256 lpTokens) {
        require(paxAmount > 0 && wpaxAmount > 0, "Amounts must be greater than 0");
        
        if (totalLPTokens == 0) {
            // First liquidity provision
            lpTokens = sqrt(paxAmount * wpaxAmount);
            require(lpTokens > MINIMUM_LIQUIDITY, "Insufficient initial liquidity");
            lpTokens -= MINIMUM_LIQUIDITY; // Lock minimum liquidity forever
        } else {
            // Subsequent liquidity provisions
            uint256 lpFromPax = (paxAmount * totalLPTokens) / paxReserve;
            uint256 lpFromWpax = (wpaxAmount * totalLPTokens) / wpaxReserve;
            lpTokens = lpFromPax < lpFromWpax ? lpFromPax : lpFromWpax;
            require(lpTokens > 0, "Insufficient liquidity amount");
        }
        
        // Transfer tokens to this contract
        require(IERC20(PAX_TOKEN).transferFrom(msg.sender, address(this), paxAmount), "PAX transfer failed");
        require(IERC20(WPAX_TOKEN).transferFrom(msg.sender, address(this), wpaxAmount), "WPAX transfer failed");
        
        // Update state
        paxReserve += paxAmount;
        wpaxReserve += wpaxAmount;
        totalLPTokens += lpTokens;
        lpBalance[msg.sender] += lpTokens;
        
        emit LiquidityAdded(msg.sender, paxAmount, wpaxAmount, lpTokens);
    }
    
    function removeLiquidity(uint256 lpTokens) external returns (uint256 paxAmount, uint256 wpaxAmount) {
        require(lpTokens > 0, "LP tokens must be greater than 0");
        require(lpBalance[msg.sender] >= lpTokens, "Insufficient LP balance");
        
        // Calculate proportional amounts
        paxAmount = (lpTokens * paxReserve) / totalLPTokens;
        wpaxAmount = (lpTokens * wpaxReserve) / totalLPTokens;
        
        require(paxAmount > 0 && wpaxAmount > 0, "Insufficient liquidity");
        
        // Update state
        lpBalance[msg.sender] -= lpTokens;
        totalLPTokens -= lpTokens;
        paxReserve -= paxAmount;
        wpaxReserve -= wpaxAmount;
        
        // Transfer tokens to user
        require(IERC20(PAX_TOKEN).transfer(msg.sender, paxAmount), "PAX transfer failed");
        require(IERC20(WPAX_TOKEN).transfer(msg.sender, wpaxAmount), "WPAX transfer failed");
        
        emit LiquidityRemoved(msg.sender, paxAmount, wpaxAmount, lpTokens);
    }
    
    function getAmountOut(uint256 amountIn, bool paxToWpax) external view returns (uint256 amountOut) {
        if (paxToWpax) {
            uint256 amountInWithFee = amountIn * (FEE_DENOMINATOR - FEE_NUMERATOR);
            uint256 numerator = amountInWithFee * wpaxReserve;
            uint256 denominator = (paxReserve * FEE_DENOMINATOR) + amountInWithFee;
            amountOut = numerator / denominator;
        } else {
            uint256 amountInWithFee = amountIn * (FEE_DENOMINATOR - FEE_NUMERATOR);
            uint256 numerator = amountInWithFee * paxReserve;
            uint256 denominator = (wpaxReserve * FEE_DENOMINATOR) + amountInWithFee;
            amountOut = numerator / denominator;
        }
    }
    
    function sqrt(uint256 x) internal pure returns (uint256) {
        if (x == 0) return 0;
        uint256 z = (x + 1) / 2;
        uint256 y = x;
        while (z < y) {
            y = z;
            z = (x / z + z) / 2;
        }
        return y;
    }
}
