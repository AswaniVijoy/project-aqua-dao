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
<p align="left">
  <img src="https://raw.githubusercontent.com/devicons/devicon/master/icons/react/react-original.svg" alt="react" width="50" height="50"/>
  <img src="https://www.vectorlogo.zone/logos/tailwindcss/tailwindcss-icon.svg" alt="tailwind" width="50" height="50"/>
  <img src="https://raw.githubusercontent.com/rahulbanerjee26/githubAboutMeGenerator/main/icons/javascript.svg" alt="javascript" width="50" height="50"/>
  <img src="https://raw.githubusercontent.com/rahulbanerjee26/githubAboutMeGenerator/main/icons/metamask.svg" alt="metamask" width="50" height="50"/>
</p>

### Smart Contracts
<p align="left">
  <img src="https://raw.githubusercontent.com/devicons/devicon/master/icons/solidity/solidity-original.svg" alt="solidity" width="50" height="50"/>
  <img src="https://raw.githubusercontent.com/rahulbanerjee26/githubAboutMeGenerator/main/icons/hardhat.svg" alt="hardhat" width="50" height="50"/>
  <img src="https://avatars.githubusercontent.com/u/695035?v=4" alt="openzeppelin" width="50" height="50"/>
</p>

### Backend
<p align="left">
  <img src="https://raw.githubusercontent.com/devicons/devicon/master/icons/nodejs/nodejs-original.svg" alt="node" width="50" height="50"/>
  <img src="https://raw.githubusercontent.com/devicons/devicon/master/icons/express/express-original.svg" alt="express" width="50" height="50"/>
</p>

### Database
<p align="left">
  <img src="https://raw.githubusercontent.com/devicons/devicon/master/icons/mongodb/mongodb-original.svg" alt="mongodb" width="50" height="50"/>
</p>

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


