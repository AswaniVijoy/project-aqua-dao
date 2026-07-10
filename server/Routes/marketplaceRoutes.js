import express from "express";
import { MarketplaceUnit } from "../Model/MarketplaceUnit.js";

const marketplaceRoutes = express.Router();

// Save a new marketplace unit reference after it's created on-chain
marketplaceRoutes.post("/marketplace/add", async (req, res) => {
  try {
    const { unitId, proposalId, title, farmerAddress, totalShares, pricePerShare } = req.body;

    if (!unitId || !proposalId || !farmerAddress) {
      return res.status(400).json({ error: "Missing required marketplace fields" });
    }

    const newUnit = new MarketplaceUnit({
      unitId,
      proposalId,
      title,
      farmerAddress,
      totalShares,
      pricePerShare,
    });

    await newUnit.save();
    res.status(201).json(newUnit);
  } catch (err) {
    console.error("❌ Error saving marketplace unit:", err);
    res.status(500).json({ error: "Failed to save marketplace unit" });
  }
});

// Get all marketplace units, most recent first
marketplaceRoutes.get("/marketplace", async (req, res) => {
  try {
    const units = await MarketplaceUnit.find().sort({ createdAt: -1 });
    res.status(200).json(units);
  } catch (err) {
    console.error("❌ Error fetching marketplace units:", err);
    res.status(500).json({ error: "Failed to fetch marketplace units" });
  }
});

export { marketplaceRoutes };