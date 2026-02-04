import { Router } from "express";
import { User } from "../Model/Schema.js";
import { authenticate } from "../Middleware/auth.js";
import admincheck from "../Middleware/adminCheck.js";

const tokenRoutes = Router();

const getGovernanceUsers = async (req, res) => {
  try {
    const users = await User.find(
      { role: { $in: ["Developer", "Advisor", "KBA", "DUK"] } },
      { userid: 1, role: 1, tokenProvided: 1, _id: 0 }
    );

    res.json(users);
  } catch (err) {
    res.status(500).json({ message: "Failed to fetch users" });
  }
};

tokenRoutes.get("/governance-users", authenticate, admincheck, getGovernanceUsers);

tokenRoutes.get("/fetch-tokenAmount", authenticate , admincheck , async (req, res) => {
  try {
    const { roleId } = req.query;
    console.log( "Role ID :",roleId);
    

    if (!roleId) {
      return res.status(400).json({ error: "roleId is required" });
    }

    // find the user in DB by userid
    const user = await User.findOne({ userid: roleId });

    if (!user) {
      console.log({ error: "User not found" })
      return res.status(404).json({ error: "User not found" });
    }


    const amount = user.tokens || 0; // from DB

    return res.json({ recipientAddress: roleId, 
        amount,
    });
  } catch (error) {
    console.error("Error in /provide-token:", error);
    return res.status(500).json({ error: "Internal Server Error" });
  }
});

tokenRoutes.post("/update-token-status", authenticate, admincheck, async (req, res) => {
  try {
    const { roleId } = req.body;

    if (!roleId) {
      return res.status(400).json({ error: "roleId is required" });
    }

    const user = await User.findOne({ userid: roleId });
    if (!user) {
      return res.status(404).json({ error: "User not found" });
    }

    // ✅ Update the token status and count
    user.tokenProvided = true;


    await user.save();

    return res.json({ message: "Token status updated successfully", user });
  } catch (error) {
    console.error("❌ Error updating token status:", error);
    return res.status(500).json({ error: "Internal Server Error" });
  }
});


tokenRoutes.get("/fetch-provided-status", authenticate, admincheck, async (req, res) => {
  try {
    const users = await User.find({tokenProvided:true});
  
    res.json(users);
  } catch (err) {
    console.error("Error fetching provided status:", err);
    res.status(500).json({ error: "Internal server error" });
  }
});


export { tokenRoutes };
