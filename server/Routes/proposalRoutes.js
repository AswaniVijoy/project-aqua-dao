import express from "express";
import { Proposal } from "../Model/Proposal.js";

const proposalRoutes = express.Router();

// Save a new proposal after it's been created on-chain
proposalRoutes.post("/proposals/add", async (req, res) => {
  try {
    const {
      id,
      title,
      amount,
      plant,
      fishType,
      noOfFish,
      proposer,
      targets,
      values,
      calldatas,
    } = req.body;

    if (!id || !title || !proposer) {
      return res.status(400).json({ error: "Missing required proposal fields" });
    }

    const newProposal = new Proposal({
      id,
      title,
      amount,
      plant,
      fishType,
      noOfFish,
      proposer,
      targets: targets || [],
      values: values || [],
      calldatas: calldatas || [],
    });

    await newProposal.save();
    res.status(201).json(newProposal);
  } catch (err) {
    console.error("❌ Error saving proposal:", err);
    res.status(500).json({ error: "Failed to save proposal" });
  }
});

// Get all proposals, most recent first
proposalRoutes.get("/proposals", async (req, res) => {
  try {
    const proposals = await Proposal.find().sort({ createdAt: -1 });
    res.status(200).json(proposals);
  } catch (err) {
    console.error("❌ Error fetching proposals:", err);
    res.status(500).json({ error: "Failed to fetch proposals" });
  }
});

export { proposalRoutes };