import { Router } from "express";
import { User } from "../Model/Schema.js";
import { authenticate } from "../Middleware/auth.js";
import admincheck from "../Middleware/adminCheck.js";

const tokenRoutes = Router();


tokenRoutes.get("/provide-token", authenticate , admincheck , async (req, res) => {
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

    return res.json({ recipientAddress: roleId, // MetaMask address passed in
        amount,
    });
  } catch (error) {
    console.error("Error in /provide-token:", error);
    return res.status(500).json({ error: "Internal Server Error" });
  }
});

export { tokenRoutes };
