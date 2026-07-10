import express from "express";
import dotenv from "dotenv";
import bcrypt from "bcrypt"
import cors from "cors";
import mongoose from "mongoose";

import { User } from "./Model/Schema.js";
import { userauth } from "./Routes/userauth.js";
import { tokenRoutes } from "./Routes/tokenRoutes.js";
import { proposalRoutes } from "./Routes/proposalRoutes.js";
import { marketplaceRoutes } from "./Routes/marketplaceRoutes.js"; 
import { yieldTokenRoutes } from "./Routes/yieldTokenRoutes.js";

const app = express();
dotenv.config();

app.use(express.json());

app.use(
  cors({
    origin: "http://localhost:5173",
    credentials: true,
    methods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"],
  })
);

app.use("/", userauth);
app.use("/",tokenRoutes);
app.use("/", proposalRoutes);
app.use("/", marketplaceRoutes);
app.use("/", yieldTokenRoutes);

app.listen(process.env.PORT, function () {
  console.log(`Server is listening at ${process.env.PORT}`);
});

mongoose
  .connect("mongodb://localhost:27017/DAO")
  .then(() => {
    console.log("MongoDB connected successfully to DAO");

    setDefaultUsers();
  })

  .catch((error) => {
    console.error("MondoDB connection failed :", error);
  });

// Function to hardcode users
async function setDefaultUsers() {
  try {
    const defaultUsers = [
      { userid: "0x64613ecB8ec473b5c258A896f987469e54f608C6", password: "12345678", role: "Admin" },
      { userid: "0x89713757BC39b9Eb0fDA5da2978C45E86dbE2EE1", password: "12345678", role: "Developer", tokens: 10 },
      { userid: "0xc1C143084AC4E2C11CD8Db67D029F6dda3f2dDde", password: "12345678", role: "Advisor" , tokens: 1000 },
      { userid: "0x5fEDD78D828038cC0a7d99c2fa836bD0e2Ab8c20", password: "12345678", role: "DUK", tokens: 300 },
      { userid: "0x9fEe857c9D2649Fd2985ed2F1880A5EcC0aC096c", password: "12345678", role: "KBA", tokens: 300 },
    ];

    for (let user of defaultUsers) {
      const existingUser = await User.findOne({ userid: user.userid });
      if (!existingUser) {
        const hashedPassword = await bcrypt.hash(user.password, 10); // 10 rounds
        await User.create({
          userid: user.userid,
          password: hashedPassword,
          role: user.role,
          tokens: user.tokens || 0,
        });
        console.log(`✅ User with ID ${user.userid} created`);
      } else {
        console.log(`ℹ️ User with ID ${user.userid} already exists`);
      }
    }
  } catch (error) {
    console.error("Error setting default users:", error);
  }
}
