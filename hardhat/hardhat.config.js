require("@nomicfoundation/hardhat-toolbox");
require("dotenv").config();

/** @type import('hardhat/config').HardhatUserConfig */
const HOODI_RPC_URL = process.env.HOODI_RPC_URL || "";
const PRIVATE_KEY = process.env.HOODI_PRIVATE_KEY || "";

module.exports = {
  defaultNetwork:'localhost',
  networks:{
    localhost:{
      url:"http://127.0.0.1:8545"
    },
    hoodi: {
      url: HOODI_RPC_URL,
      accounts: [PRIVATE_KEY],
      chainId:  560048, 
    },
  },
  solidity: {
    version: "0.8.30",
    settings: {
      optimizer: {
        enabled: true,
        runs: 1000,
      },
    },
  },
};
