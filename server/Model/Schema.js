import mongoose , { model,Schema } from "mongoose";

const userdetails = new Schema({
    userid:{type:String,required:true,unique:true},
    password:{type:String,required:true},
    role:{type:String,required:true}, 
    tokens: { type: Number, default: 0 },
    tokenProvided: { type: Boolean, default: false },
    yieldTokenRequested: { type: Boolean, default: false },
    yieldTokenRequestAmount: { type: Number, default: 0 },
});
const User = model ('UserDetails',userdetails)
 
export {User}
