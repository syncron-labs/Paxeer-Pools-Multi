#!/bin/bash

echo "🔍 Verifying USDT and xUSD AMM pairs on Paxeer Network..."
echo "=========================================================="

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

# WETH-USDT pair
echo "Verifying WETH-USDT..."
npx hardhat verify --network paxeer-network 0x1bC3e60994C5853a8E9226131031a51230cD8886 "0xD0C1a714c46c364DBDd4E0F7b0B6bA5354460dA7" "0x2a401fE7616c4AbA69B147B4B725cE48ca7Ec660" "WETH-USDT AMM Pool"

# WBTC-USDT pair
echo "Verifying WBTC-USDT..."
npx hardhat verify --network paxeer-network 0x54a42E8c3d5d88b2aBB1033d46078fe63E5ADccE "0x96465d06640aff1A00888d4b9217C9EaE708C419" "0x2a401fE7616c4AbA69B147B4B725cE48ca7Ec660" "WBTC-USDT AMM Pool"

echo "✅ All USDT and xUSD pair verifications completed!"
