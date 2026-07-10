import mongoose from "mongoose";

const marketplaceUnitSchema = new mongoose.Schema({
  unitId: { type: String, required: true },
  proposalId: { type: String, required: true },
  title: { type: String, required: true },
  farmerAddress: { type: String, required: true },
  totalShares: { type: Number, required: true },
  pricePerShare: { type: Number, required: true },
  soldShares: { type: Number, default: 0 },
  plant: { type: String, default: "" },        
  fishType: { type: String, default: "" },      
  noOfFish: { type: Number, default: 0 },
  createdAt: { type: Date, default: Date.now },
});

const MarketplaceUnit = mongoose.model("MarketplaceUnit", marketplaceUnitSchema);

export { MarketplaceUnit };