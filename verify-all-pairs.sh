#!/bin/bash

echo "🔍 Verifying all deployed AMM pairs on Paxeer Network..."
echo "============================================================"

# WPAX-USDC pair
echo "Verifying WPAX-USDC..."
npx hardhat verify --network paxeer-network 0xD0A9c6e6b5C37D5489F75C4a9f66bbe2927C6AfD "0x17D6592A6B27564F3D0810D79405D366a4aC69e5" "0x29E1f94F6b209B57eCdc1fE87448a6d085a78a5a" "WPAX-USDC AMM Pool"

# WPAX-WETH pair
echo "Verifying WPAX-WETH..."
npx hardhat verify --network paxeer-network 0xF658D307F9FdC2A289383a0f715a3aDAB1A68b2F "0x17D6592A6B27564F3D0810D79405D366a4aC69e5" "0xD0C1a714c46c364DBDd4E0F7b0B6bA5354460dA7" "WPAX-WETH AMM Pool"

# WPAX-WBTC pair
echo "Verifying WPAX-WBTC..."
npx hardhat verify --network paxeer-network 0xa9d851579D6cF5D962277CB37DE90A41cad3311d "0x17D6592A6B27564F3D0810D79405D366a4aC69e5" "0x96465d06640aff1A00888d4b9217C9EaE708C419" "WPAX-WBTC AMM Pool"

# WPAX-xUSD pair
echo "Verifying WPAX-xUSD..."
npx hardhat verify --network paxeer-network 0x348bdA1baA35Dcfe4F2011506B9Ab1D9Bb01C7C1 "0x17D6592A6B27564F3D0810D79405D366a4aC69e5" "0x446dD820bEb0240be9907F9d5FD4087EdCCBB7fb" "WPAX-xUSD AMM Pool"

# USDC-USDT pair
echo "Verifying USDC-USDT..."
npx hardhat verify --network paxeer-network 0x55ce2478FB4f55802bb2059210894e4A5c243b09 "0x29E1f94F6b209B57eCdc1fE87448a6d085a78a5a" "0x2a401fE7616c4AbA69B147B4B725cE48ca7Ec660" "USDC-USDT AMM Pool"

# USDC-xUSD pair
echo "Verifying USDC-xUSD..."
npx hardhat verify --network paxeer-network 0x21c2fb41d8C210de54908D7C2b50274E7034349D "0x29E1f94F6b209B57eCdc1fE87448a6d085a78a5a" "0x446dD820bEb0240be9907F9d5FD4087EdCCBB7fb" "USDC-xUSD AMM Pool"

# USDT-xUSD pair
echo "Verifying USDT-xUSD..."
npx hardhat verify --network paxeer-network 0xc94b7F9c954d3D3E71bbA6374CEf4A31C3544Ab5 "0x2a401fE7616c4AbA69B147B4B725cE48ca7Ec660" "0x446dD820bEb0240be9907F9d5FD4087EdCCBB7fb" "USDT-xUSD AMM Pool"

# WETH-USDC pair
echo "Verifying WETH-USDC..."
npx hardhat verify --network paxeer-network 0xe43F526cD51899a3fB1EbaC87d6B622D4F9f6B89 "0xD0C1a714c46c364DBDd4E0F7b0B6bA5354460dA7" "0x29E1f94F6b209B57eCdc1fE87448a6d085a78a5a" "WETH-USDC AMM Pool"

# WETH-USDT pair
echo "Verifying WETH-USDT..."
npx hardhat verify --network paxeer-network 0x1bC3e60994C5853a8E9226131031a51230cD8886 "0xD0C1a714c46c364DBDd4E0F7b0B6bA5354460dA7" "0x2a401fE7616c4AbA69B147B4B725cE48ca7Ec660" "WETH-USDT AMM Pool"

# WETH-WBTC pair
echo "Verifying WETH-WBTC..."
npx hardhat verify --network paxeer-network 0xA57D4baE4eC71F044e30d3BB6b0D46ea4c8a04e8 "0xD0C1a714c46c364DBDd4E0F7b0B6bA5354460dA7" "0x96465d06640aff1A00888d4b9217C9EaE708C419" "WETH-WBTC AMM Pool"

# WBTC-USDC pair
echo "Verifying WBTC-USDC..."
npx hardhat verify --network paxeer-network 0xfAaE9021B9F2cb805fAd38f066CD41e0C5353229 "0x96465d06640aff1A00888d4b9217C9EaE708C419" "0x29E1f94F6b209B57eCdc1fE87448a6d085a78a5a" "WBTC-USDC AMM Pool"

# WBTC-USDT pair
echo "Verifying WBTC-USDT..."
npx hardhat verify --network paxeer-network 0x54a42E8c3d5d88b2aBB1033d46078fe63E5ADccE "0x96465d06640aff1A00888d4b9217C9EaE708C419" "0x2a401fE7616c4AbA69B147B4B725cE48ca7Ec660" "WBTC-USDT AMM Pool"

# BNB-USDC pair
echo "Verifying BNB-USDC..."
npx hardhat verify --network paxeer-network 0xE0757BEE425760f08b2529023E168b41A2fF082F "0xb947Bcd6bccE03846ac716fC39A3133c4bF0108e" "0x29E1f94F6b209B57eCdc1fE87448a6d085a78a5a" "BNB-USDC AMM Pool"

# LINK-USDC pair
echo "Verifying LINK-USDC..."
npx hardhat verify --network paxeer-network 0x04bF41b24122Ad00a539687ECc3DA6828dE9AaE4 "0x7a6AC59351dc5fcE9c90E6568CB5CE25De19473C" "0x29E1f94F6b209B57eCdc1fE87448a6d085a78a5a" "LINK-USDC AMM Pool"

# UNI-USDC pair
echo "Verifying UNI-USDC..."
npx hardhat verify --network paxeer-network 0x9040D41BE87E1e87877347B6885a669F48847Be3 "0x90A271d104aEA929b68867B3050EfACbc1A28E84" "0x29E1f94F6b209B57eCdc1fE87448a6d085a78a5a" "UNI-USDC AMM Pool"

# BNB-WETH pair
echo "Verifying BNB-WETH..."
npx hardhat verify --network paxeer-network 0x5Baad714E9880f9C42f7e6ca6d8b6c69cA2Be0cc "0xb947Bcd6bccE03846ac716fC39A3133c4bF0108e" "0xD0C1a714c46c364DBDd4E0F7b0B6bA5354460dA7" "BNB-WETH AMM Pool"

# LINK-WETH pair
echo "Verifying LINK-WETH..."
npx hardhat verify --network paxeer-network 0x52a08910E352F6158A5A2D122b101be10dBC67e3 "0x7a6AC59351dc5fcE9c90E6568CB5CE25De19473C" "0xD0C1a714c46c364DBDd4E0F7b0B6bA5354460dA7" "LINK-WETH AMM Pool"

# UNI-WETH pair
echo "Verifying UNI-WETH..."
npx hardhat verify --network paxeer-network 0x5d434b3A8Ae5Ae468C6d5339B0A1e51cAccF5Ef2 "0x90A271d104aEA929b68867B3050EfACbc1A28E84" "0xD0C1a714c46c364DBDd4E0F7b0B6bA5354460dA7" "UNI-WETH AMM Pool"

echo "✅ All pair verifications completed!"
