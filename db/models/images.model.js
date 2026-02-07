import mongoose from "mongoose";

const imageSchema= new mongoose.Schema({
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    path:{type:"string",required:true},
    filename:{type:"string",required:true}
},{versionKey: false})

export const imageModel = mongoose.model("Image",imageSchema)