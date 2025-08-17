// SPDX-License-Identifier: MIT
pragma solidity ^0.8.0;

import "@openzeppelin/contracts/token/ERC20/IERC20.sol";
import "@openzeppelin/contracts/token/ERC20/extensions/IERC20Metadata.sol";

/**
 * @title PaxeerAMMPair - Generic AMM pair contract for Paxeer Network
 * @dev Handles tokens with different decimals (6, 8, 18)
 * @dev Each pair is self-contained with integrated vault
 */
contract PaxeerAMMPair {
    address public immutable TOKEN0;
    address public immutable TOKEN1;
    
    uint8 public immutable TOKEN0_DECIMALS;
    uint8 public immutable TOKEN1_DECIMALS;
    
    string public name;
    string public symbol;
    
    uint256 public reserve0;
    uint256 public reserve1;
    uint256 public totalLPTokens;
    
    mapping(address => uint256) public lpBalance;
    
    uint256 private constant FEE_DENOMINATOR = 1000;
    uint256 private constant FEE_NUMERATOR = 3; // 0.3% fee
    uint256 private constant MINIMUM_LIQUIDITY = 1000;
    
    // Price oracle for external integrations
    uint256 public lastPrice0; // TOKEN1 per TOKEN0 (scaled by 1e18)
    uint256 public lastPrice1; // TOKEN0 per TOKEN1 (scaled by 1e18)
    uint32 public lastUpdateTime;
    
    event Swap(
        address indexed user, 
        bool token0ToToken1, 
        uint256 amountIn, 
        uint256 amountOut,
        uint256 newPrice
    );
    event LiquidityAdded(
        address indexed provider, 
        uint256 amount0, 
        uint256 amount1, 
        uint256 lpTokens
    );
    event LiquidityRemoved(
        address indexed provider, 
        uint256 amount0, 
        uint256 amount1, 
        uint256 lpTokens
    );
    event PriceUpdate(uint256 price0, uint256 price1, uint32 timestamp);
    
    constructor(
        address _token0, 
        address _token1,
        string memory _pairName
    ) {
        TOKEN0 = _token0;
        TOKEN1 = _token1;
        TOKEN0_DECIMALS = IERC20Metadata(TOKEN0).decimals();
        TOKEN1_DECIMALS = IERC20Metadata(TOKEN1).decimals();
        
        name = _pairName;
        symbol = string(abi.encodePacked(
            IERC20Metadata(_token0).symbol(), 
            "-", 
            IERC20Metadata(_token1).symbol(), 
            "-LP"
        ));
    }
    
    /**
     * @dev Swap TOKEN0 for TOKEN1
     * @param amountIn Amount of TOKEN0 to swap
     * @param minAmountOut Minimum TOKEN1 to receive
     */
    function swapToken0ForToken1(uint256 amountIn, uint256 minAmountOut) 
        external returns (uint256 amountOut) {
        require(amountIn > 0, "Amount must be greater than 0");
        require(reserve1 > 0, "Insufficient liquidity");
        
        // Calculate output with fee (constant product formula)
        uint256 amountInWithFee = amountIn * (FEE_DENOMINATOR - FEE_NUMERATOR);
        uint256 numerator = amountInWithFee * reserve1;
        uint256 denominator = (reserve0 * FEE_DENOMINATOR) + amountInWithFee;
        amountOut = numerator / denominator;
        
        require(amountOut >= minAmountOut, "Slippage exceeded");
        require(amountOut < reserve1, "Insufficient reserve");
        
        // Execute swap
        require(
            IERC20(TOKEN0).transferFrom(msg.sender, address(this), amountIn), 
            "TOKEN0 transfer failed"
        );
        require(
            IERC20(TOKEN1).transfer(msg.sender, amountOut), 
            "TOKEN1 transfer failed"
        );
        
        // Update reserves and price
        reserve0 += amountIn;
        reserve1 -= amountOut;
        _updatePrice();
        
        emit Swap(msg.sender, true, amountIn, amountOut, lastPrice0);
    }
    
    /**
     * @dev Swap TOKEN1 for TOKEN0
     * @param amountIn Amount of TOKEN1 to swap
     * @param minAmountOut Minimum TOKEN0 to receive
     */
    function swapToken1ForToken0(uint256 amountIn, uint256 minAmountOut) 
        external returns (uint256 amountOut) {
        require(amountIn > 0, "Amount must be greater than 0");
        require(reserve0 > 0, "Insufficient liquidity");
        
        uint256 amountInWithFee = amountIn * (FEE_DENOMINATOR - FEE_NUMERATOR);
        uint256 numerator = amountInWithFee * reserve0;
        uint256 denominator = (reserve1 * FEE_DENOMINATOR) + amountInWithFee;
        amountOut = numerator / denominator;
        
        require(amountOut >= minAmountOut, "Slippage exceeded");
        require(amountOut < reserve0, "Insufficient reserve");
        
        require(
            IERC20(TOKEN1).transferFrom(msg.sender, address(this), amountIn), 
            "TOKEN1 transfer failed"
        );
        require(
            IERC20(TOKEN0).transfer(msg.sender, amountOut), 
            "TOKEN0 transfer failed"
        );
        
        reserve1 += amountIn;
        reserve0 -= amountOut;
        _updatePrice();
        
        emit Swap(msg.sender, false, amountIn, amountOut, lastPrice1);
    }
    
    /**
     * @dev Add liquidity to the pool
     * @param amount0 Amount of TOKEN0 to add
     * @param amount1 Amount of TOKEN1 to add
     * @param minLPTokens Minimum LP tokens to receive
     */
    function addLiquidity(
        uint256 amount0, 
        uint256 amount1,
        uint256 minLPTokens
    ) external returns (uint256 lpTokens) {
        require(amount0 > 0 && amount1 > 0, "Amounts must be greater than 0");
        
        if (totalLPTokens == 0) {
            // First liquidity provision - use geometric mean
            lpTokens = sqrt(_normalizeAmount(amount0, TOKEN0_DECIMALS) * 
                           _normalizeAmount(amount1, TOKEN1_DECIMALS));
            require(lpTokens > MINIMUM_LIQUIDITY, "Insufficient initial liquidity");
            lpTokens -= MINIMUM_LIQUIDITY;
        } else {
            // Subsequent provisions - maintain ratio
            uint256 lpFromToken0 = (amount0 * totalLPTokens) / reserve0;
            uint256 lpFromToken1 = (amount1 * totalLPTokens) / reserve1;
            lpTokens = lpFromToken0 < lpFromToken1 ? lpFromToken0 : lpFromToken1;
        }
        
        require(lpTokens >= minLPTokens, "Insufficient LP tokens");
        
        // Transfer tokens
        require(
            IERC20(TOKEN0).transferFrom(msg.sender, address(this), amount0), 
            "TOKEN0 transfer failed"
        );
        require(
            IERC20(TOKEN1).transferFrom(msg.sender, address(this), amount1), 
            "TOKEN1 transfer failed"
        );
        
        // Update state
        reserve0 += amount0;
        reserve1 += amount1;
        totalLPTokens += lpTokens;
        lpBalance[msg.sender] += lpTokens;
        _updatePrice();
        
        emit LiquidityAdded(msg.sender, amount0, amount1, lpTokens);
    }
    
    /**
     * @dev Remove liquidity from the pool
     * @param lpTokens Amount of LP tokens to burn
     * @param minAmount0 Minimum TOKEN0 to receive
     * @param minAmount1 Minimum TOKEN1 to receive
     */
    function removeLiquidity(
        uint256 lpTokens,
        uint256 minAmount0,
        uint256 minAmount1
    ) external returns (uint256 amount0, uint256 amount1) {
        require(lpTokens > 0, "LP tokens must be greater than 0");
        require(lpBalance[msg.sender] >= lpTokens, "Insufficient LP balance");
        
        // Calculate proportional amounts
        amount0 = (lpTokens * reserve0) / totalLPTokens;
        amount1 = (lpTokens * reserve1) / totalLPTokens;
        
        require(amount0 >= minAmount0 && amount1 >= minAmount1, "Slippage exceeded");
        
        // Update state
        lpBalance[msg.sender] -= lpTokens;
        totalLPTokens -= lpTokens;
        reserve0 -= amount0;
        reserve1 -= amount1;
        
        // Transfer tokens
        require(IERC20(TOKEN0).transfer(msg.sender, amount0), "TOKEN0 transfer failed");
        require(IERC20(TOKEN1).transfer(msg.sender, amount1), "TOKEN1 transfer failed");
        
        _updatePrice();
        emit LiquidityRemoved(msg.sender, amount0, amount1, lpTokens);
    }
    
    /**
     * @dev Get quote for swap amount
     * @param amountIn Input amount
     * @param token0ToToken1 Direction of swap
     * @return amountOut Output amount after fees
     */
    function getAmountOut(uint256 amountIn, bool token0ToToken1) 
        external view returns (uint256 amountOut) {
        if (token0ToToken1 && reserve1 > 0) {
            uint256 amountInWithFee = amountIn * (FEE_DENOMINATOR - FEE_NUMERATOR);
            uint256 numerator = amountInWithFee * reserve1;
            uint256 denominator = (reserve0 * FEE_DENOMINATOR) + amountInWithFee;
            amountOut = numerator / denominator;
        } else if (!token0ToToken1 && reserve0 > 0) {
            uint256 amountInWithFee = amountIn * (FEE_DENOMINATOR - FEE_NUMERATOR);
            uint256 numerator = amountInWithFee * reserve0;
            uint256 denominator = (reserve1 * FEE_DENOMINATOR) + amountInWithFee;
            amountOut = numerator / denominator;
        }
    }
    
    /**
     * @dev Initialize pool with specific ratio based on USD prices
     * @param amount0 Initial amount of TOKEN0
     * @param amount1 Initial amount of TOKEN1
     * @dev Only callable once when totalLPTokens == 0
     */
    function initializeWithRatio(uint256 amount0, uint256 amount1) external {
        require(totalLPTokens == 0, "Pool already initialized");
        require(amount0 > 0 && amount1 > 0, "Amounts must be greater than 0");
        
        // Transfer tokens
        require(
            IERC20(TOKEN0).transferFrom(msg.sender, address(this), amount0), 
            "TOKEN0 transfer failed"
        );
        require(
            IERC20(TOKEN1).transferFrom(msg.sender, address(this), amount1), 
            "TOKEN1 transfer failed"
        );
        
        // Set initial reserves
        reserve0 = amount0;
        reserve1 = amount1;
        
        // Mint initial LP tokens
        uint256 lpTokens = sqrt(_normalizeAmount(amount0, TOKEN0_DECIMALS) * 
                               _normalizeAmount(amount1, TOKEN1_DECIMALS));
        
        totalLPTokens = lpTokens;
        lpBalance[msg.sender] = lpTokens - MINIMUM_LIQUIDITY; // Lock minimum liquidity
        
        _updatePrice();
        emit LiquidityAdded(msg.sender, amount0, amount1, lpTokens - MINIMUM_LIQUIDITY);
    }
    
    function _updatePrice() internal {
        if (reserve0 > 0 && reserve1 > 0) {
            // Normalize to 18 decimals for consistent pricing
            uint256 normalizedReserve0 = _normalizeAmount(reserve0, TOKEN0_DECIMALS);
            uint256 normalizedReserve1 = _normalizeAmount(reserve1, TOKEN1_DECIMALS);
            
            lastPrice0 = (normalizedReserve1 * 1e18) / normalizedReserve0; // TOKEN1 per TOKEN0
            lastPrice1 = (normalizedReserve0 * 1e18) / normalizedReserve1; // TOKEN0 per TOKEN1
            lastUpdateTime = uint32(block.timestamp);
            
            emit PriceUpdate(lastPrice0, lastPrice1, lastUpdateTime);
        }
    }
    
    function _normalizeAmount(uint256 amount, uint8 decimals) internal pure returns (uint256) {
        if (decimals < 18) {
            return amount * (10 ** (18 - decimals));
        } else if (decimals > 18) {
            return amount / (10 ** (decimals - 18));
        }
        return amount;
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
