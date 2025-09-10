import express from 'express';
import dotenv from 'dotenv';
import bcrypt from 'bcrypt'
import { userauth } from './Routes/userauth.js';

import cors from 'cors'
import mongoose from 'mongoose';
import { User } from './Model/Schema.js';

const app=express();
dotenv.config();

app.use(cors({
    origin:'http://localhost:3030',
    credentials:true
 }))

app.use(express.json()) 

app.use('/',userauth)


app.listen(process.env.PORT,function(){
    console.log(`Server is listening at ${process.env.PORT}`);
})
 
mongoose.connect('mongodb://localhost:27017/Library').then(() =>{
    console.log('MongoDB connected successfully to Library');
    
})

.catch((error)=>{
    console.error('MondoDB connection failed :',error);
    

})

  
  

  
    

