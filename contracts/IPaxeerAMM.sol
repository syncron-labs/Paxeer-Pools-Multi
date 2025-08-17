// SPDX-License-Identifier: MIT
pragma solidity ^0.8.0;

interface IPaxeerAMM {
    // Swap functions
    function swapToken0ToToken1(uint256 amountIn, uint256 minAmountOut) external payable returns (uint256 amountOut);
    function swapToken1ToToken0(uint256 amountIn, uint256 minAmountOut) external payable returns (uint256 amountOut);
    
    // Liquidity functions
    function addLiquidity(uint256 token0Amount, uint256 token1Amount) external payable returns (uint256 lpTokens);
    function removeLiquidity(uint256 lpTokens) external returns (uint256 token0Amount, uint256 token1Amount);
    
    // View functions
    function getAmountOut(uint256 amountIn, bool token0ToToken1) external view returns (uint256 amountOut);
    function getReserves() external view returns (uint256 reserve0, uint256 reserve1);
    function token0() external view returns (address);
    function token1() external view returns (address);
    function isNativePair() external view returns (bool);
    
    // LP token info
    function lpBalance(address account) external view returns (uint256);
    function totalLPTokens() external view returns (uint256);
    
    // Events
    event Swap(address indexed user, bool token0ToToken1, uint256 amountIn, uint256 amountOut);
    event LiquidityAdded(address indexed provider, uint256 token0Amount, uint256 token1Amount, uint256 lpTokens);
    event LiquidityRemoved(address indexed provider, uint256 token0Amount, uint256 token1Amount, uint256 lpTokens);
}
