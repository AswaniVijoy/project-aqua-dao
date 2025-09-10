import mongoose , { model,Schema } from "mongoose";

const userdetails = new Schema({
    userid:{type:String,required:true,unique:true},
    password:{type:String,required:true},
    role:{type:String,required:true}, 
})
const User = model ('UserDetails',userdetails)


  
export {User}
