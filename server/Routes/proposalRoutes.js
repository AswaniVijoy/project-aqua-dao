import express from "express";
import { Proposal } from "../Model/Proposal.js";

const proposalRoutes = express.Router();

// Create new proposal
proposalRoutes.post("/", async (req, res) => {
  try {
    const {id,  title, amount, plant, fishType, noOfFish, proposer } = req.body;

    if (!id || !title || !amount || !plant || !fishType || !noOfFish || !proposer) {
      return res.status(400).json({ msg: "All fields are required" });
    }

    const newProposal = new Proposal({
      id,
      title,
      amount,
      plant,
      fishType,
      noOfFish,
      proposer,
    });

    await newProposal.save();
    console.log("✅ New proposal created");
    
    res.status(201).json(newProposal);
  } catch (error) {
    console.log("Internal Server Error");
    
    res.status(500).json({ msg: "Internal Server Error", error: error.message });
  }
});

// Get all proposals
proposalRoutes.get("/", async (req, res) => {
  try {
    const proposals = await Proposal.find().sort({ createdAt: -1 });
    res.json(proposals);
  } catch (error) {
    res.status(500).json({ msg: "Internal Server Error", error: error.message });
  }
});

export { proposalRoutes };
