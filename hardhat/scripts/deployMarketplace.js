const hre = require("hardhat");
const fs = require("fs");

async function main() {
  const [deployer] = await hre.ethers.getSigners();
  console.log("Deployer Address:", deployer.address);

  const YieldT = await hre.ethers.deployContract("YieldToken", [deployer.address, 1000]);
  await YieldT.waitForDeployment();
  console.log("YieldToken deployed to:", YieldT.target);

  // Note: skipping the standalone FarmToken deployment on purpose —
  // AgriShare1155 already inherits FarmToken's logic directly, so a separate
  // instance is dead weight (flagged earlier in our review).

  const FarmMarket = await hre.ethers.deployContract("AgriShare1155", [YieldT.target]);
  await FarmMarket.waitForDeployment();
  console.log("AgriShare1155 (Marketplace) deployed to:", FarmMarket.target);

  // Merge into the existing deployedAddresses.json instead of overwriting it
  const filePath = "./deployedAddresses.json";
  let existing = {};
  if (fs.existsSync(filePath)) {
    existing = JSON.parse(fs.readFileSync(filePath));
  }

  const updated = {
    ...existing,
    YieldTokenAddr: YieldT.target,
    MarketplaceAddr: FarmMarket.target,
  };

  fs.writeFileSync(filePath, JSON.stringify(updated, null, 2));
  console.log("✅ deployedAddresses.json updated with marketplace addresses");
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});