# 🌿 Aquaponics DAO

A decentralized governance platform for managing and tracking aquaponics farming proposals on the blockchain. This project combines **Smart Contracts (Solidity)**, **React Frontend**, and **Ethers.js** to create a transparent, community-driven decision-making system.

## 🚀 Features

### 🌱 Agro Data Management
- Register new aquaponics activities (plant type, fish type, fish count, expenses, date, proposer).
- Fetch and display all registered aquaponics entries.

### 🗳️ DAO Governance
- Create governance proposals.
- Vote on proposals using governance tokens.
- Track proposal status dynamically (Created → Active → Succeeded/Defeated → Queued → Executed).

### 💰 On-Chain Transparency
- Every proposal, vote, and registered data is stored on the blockchain.
- Uses Ethers.js + MetaMask for seamless wallet interactions.

## 🏗️ Tech Stack

### Frontend
![React](https://img.shields.io/badge/React-20232A?style=for-the-badge&logo=react&logoColor=61DAFB)
![TailwindCSS](https://img.shields.io/badge/Tailwind_CSS-38bdf8?style=for-the-badge&logo=tailwind-css&logoColor=white)
![JavaScript](https://img.shields.io/badge/JavaScript-f7df1e?style=for-the-badge&logo=javascript&logoColor=black)
![Ethers.js](https://img.shields.io/badge/Ethers.js-2536F6?style=for-the-badge&logo=ethereum&logoColor=white)
![MetaMask](https://img.shields.io/badge/MetaMask-E2761B?style=for-the-badge&logo=metamask&logoColor=white)

### Smart Contracts
![Solidity](https://img.shields.io/badge/Solidity-363636?style=for-the-badge&logo=solidity&logoColor=white)
![Hardhat](https://img.shields.io/badge/Hardhat-FCC72C?style=for-the-badge&logo=ethereum&logoColor=black)
![OpenZeppelin](https://img.shields.io/badge/OpenZeppelin-4E5EE4?style=for-the-badge&logo=openzeppelin&logoColor=white)

### Backend
![NodeJS](https://img.shields.io/badge/Node.js-6DA55F?style=for-the-badge&logo=node.js&logoColor=white)
![ExpressJS](https://img.shields.io/badge/Express.js-000000?style=for-the-badge&logo=express&logoColor=white)

### Database
![MongoDB](https://img.shields.io/badge/MongoDB-4EA94B?style=for-the-badge&logo=mongodb&logoColor=white)

## 🗳️ Governance Flow
1. Create Proposal  
2. Add aquaponics data and generate a proposal.  
3. Voting Phase — community members vote using GovTokens.  
4. Proposal Result — Succeeded or Defeated.  
5. Queue & Execute — successful proposals are queued and executed on-chain.  



## 🔧 Installation & Setup

### 1️⃣ Clone the Repository

```bash
git clone https://github.com/your-username/aquaponics-dao.git
cd aquaponics-dao
```

### 2️⃣ Install Dependencies

*** UI : ***

```bash
cd ui
npm install
```


*** Server : ***

```bash
cd ../server
npm install
```
Create a .env inside server/ :
```bash
PORT=8000
SECRET_KEY= your_jwt_secret


```


*** Hardhat : ***

```bash
cd hardhat
npm install
```

Create a .env inside SmartContract :
```bash
HOODI_RPC_URL=https://h-hoodi.g.alchemy.com/v2/your_api_key

PRIVATE_KEY=your_wallet_private_key

```

Deploy to Hoodi network:
```bash
npx hardhat run scripts/deploy.js --network hoodi
```


