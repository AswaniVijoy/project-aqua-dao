import express from "express";
import dotenv from "dotenv";
import bcrypt from "bcrypt"
import cors from "cors";
import mongoose from "mongoose";

import { User } from "./Model/Schema.js";
import { userauth } from "./Routes/userauth.js";
import { proposalRoutes } from "./Routes/proposalRoutes.js";
import { tokenRoutes } from "./Routes/tokenRoutes.js";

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
app.use("/proposals", proposalRoutes);
app.use("/",tokenRoutes)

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
      { userid: "0x982467548ade96e6f37ab6cb908ec47cd92c3ba8", password: "12345678", role: "Admin" },
      { userid: "0x29cd7e04879a4d1bf04dd430721430d82d8a9b8b", password: "12345678", role: "Developer", tokens: 10 },
      { userid: "03", password: "12345678", role: "Advisor" , tokens: 1000 },
      { userid: "04", password: "12345678", role: "DUK", tokens: 300 },
      { userid: "05", password: "12345678", role: "KBA", tokens: 300 },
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
