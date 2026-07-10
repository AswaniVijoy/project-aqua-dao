import express from "express";
import { User } from "../Model/Schema.js";

const yieldTokenRoutes = express.Router();

// A user requests YieldToken
yieldTokenRoutes.post("/yield-token/request", async (req, res) => {
  try {
    const { roleId, amount } = req.body;

    if (!roleId || !amount || amount <= 0) {
      return res.status(400).json({ error: "Missing or invalid roleId/amount" });
    }

    const user = await User.findOne({ userid: roleId });
    if (!user) {
      return res.status(404).json({ error: "User not found" });
    }

    user.yieldTokenRequested = true;
    user.yieldTokenRequestAmount = amount;
    await user.save();

    res.status(200).json({ message: "Request submitted", user });
  } catch (err) {
    console.error("❌ Error submitting yield token request:", err);
    res.status(500).json({ error: "Failed to submit request" });
  }
});

// Admin: view all pending requests
yieldTokenRoutes.get("/yield-token/pending-requests", async (req, res) => {
  try {
    const pending = await User.find({ yieldTokenRequested: true });
    res.status(200).json(pending);
  } catch (err) {
    console.error("❌ Error fetching pending requests:", err);
    res.status(500).json({ error: "Failed to fetch pending requests" });
  }
});

// Admin: mark a request as fulfilled (called after the on-chain mint succeeds)
yieldTokenRoutes.post("/yield-token/fulfill", async (req, res) => {
  try {
    const { roleId } = req.body;

    const user = await User.findOne({ userid: roleId });
    if (!user) {
      return res.status(404).json({ error: "User not found" });
    }

    user.yieldTokenRequested = false;
    user.yieldTokenRequestAmount = 0;
    await user.save();

    res.status(200).json({ message: "Request fulfilled", user });
  } catch (err) {
    console.error("❌ Error fulfilling request:", err);
    res.status(500).json({ error: "Failed to fulfill request" });
  }
});

export { yieldTokenRoutes };