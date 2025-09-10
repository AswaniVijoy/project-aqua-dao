import express from 'express';
import dotenv from 'dotenv';
import { userauth } from './Routes/userauth.js';

import cors from 'cors'
import mongoose from 'mongoose';

const app=express();
dotenv.config();

app.use(express.json()) 

app.use(cors({
    origin: "http://localhost:5173",
    credentials: true,
    methods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"]
  }));
  


app.use('/',userauth)


app.listen(process.env.PORT,function(){
    console.log(`Server is listening at ${process.env.PORT}`);
})
 
mongoose.connect('mongodb://localhost:27017/DAO').then(() =>{
    console.log('MongoDB connected successfully to DAO');
    
})

.catch((error)=>{
    console.error('MondoDB connection failed :',error);
    

})

