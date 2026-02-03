import express from 'express';
import dotenv from 'dotenv';
import cors from 'cors'
import mongoose from 'mongoose';
import bcrypt from "bcrypt"

import { User } from "./Model/Schema.js";
import { userauth } from "./Routes/userauth.js";
import { tokenRoutes } from "./Routes/tokenRoutes.js";

const app=express();
dotenv.config();

app.use(express.json()) 

app.use(
    cors({
    origin: "http://localhost:5173",
    credentials: true,
    methods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"]
  })
);
  


app.use('/',userauth)
app.use("/",tokenRoutes)

app.listen(process.env.PORT,function(){
    console.log(`Server is listening at ${process.env.PORT}`);
})
 
mongoose
    .connect('mongodb://localhost:27017/Aquaponics_DAO')
    .then(() =>{
        console.log('MongoDB connected successfully to Aquaponics_DAO');

            setDefaultUsers();

    })

.catch((error)=>{
    console.error('mongodb connection failed :',error);    

});

async function setDefaultUsers() {
    try {
        const defaultUsers = [
            { userid: "0x81d795045c6ddcd9858acbec223914318dca3b2d", password: "12345678", role: "Admin" },
            { userid: "0x28d99ffd43ce0575315106cd7e30107cc72187ed", password: "12345678", role: "Developer", tokens: 10 },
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

