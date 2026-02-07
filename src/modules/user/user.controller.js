import {userModel} from "../../../db/models/user.model.js"; 
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import dotenv from "dotenv";

dotenv.config();
const secretKey = process.env.SECRET_ACCESS_KEY;
const refreshKey = process.env.SECRET_REFRESH_KEY;

 const register = async(req,res)=>{
    try {

        const {first_name,last_name,email,password} = req.body;
        if(!first_name || !last_name || !email || !password) 
           return res.status(400).json({message:"All fields are required"});

        const hashedPassword = await bcrypt.hash(password,10);

        const adduser = await userModel.create({
            first_name,
            last_name,
            email,
            password:hashedPassword
        });
        const accessToken =  jwt.sign({userInfo:adduser._id},secretKey,{expiresIn:"15m"});
        const refreshToken =  jwt.sign({userInfo:adduser._id},refreshKey,{expiresIn:"30d"});
        res.cookie("refreshToken",refreshToken,
            {httponly:true,secure:true,samesite:"none",maxAge:30*24*60*60*1000});
 
        res.status(201).json({message:"User registered successfully",user:adduser,accessToken});
    } catch (error) {
        res.status(500).json({message:"Internal server error",error:error.message});
    }
 }

const login = async(req,res)=>{
    try{
        const {email,password} = req.body;
        if(!email || !password)
            return res.status(400).json({message:"Email and password are required"});
        
        const found = await userModel.findOne({email});
        if(!found) return res.status(404).json({message:"User not found"});
         const matchPassword = await bcrypt.compare(password,found.password);
            if(!matchPassword) return res.status(401).json({message:"Wrong password"});
            const accessToken =  jwt.sign({userInfo:found._id},secretKey,{expiresIn:"15m"});
            const refreshToken =  jwt.sign({userInfo:found._id},refreshKey,{expiresIn:"30d"});
            res.cookie("refreshToken",refreshToken,
                {httponly:true,secure:true,samesite:"none",maxAge:30*24*60*60*1000});

            res.status(200).json({message:"Login successful",user:found,accessToken});

          
    } catch (error) {
        res.status(500).json({message:"Internal server error",error:error.message});
    }

}

const refreshToken = async (req, res) => {   
    try { 

const cookies = req.cookies;

if(!cookies?.refreshToken) 
    return res.status(401).json({message:"Unauthorized"});

const decodeRefreshToken = jwt.verify(cookies.refreshToken,refreshKey);

const foundUser = await userModel.findById(decodeRefreshToken.userInfo);

if(!foundUser) 
    return res.status(404).json({message:"user not found"});

const acessToken = jwt.sign({userInfo:decodeRefreshToken.userInfo},
                        secretKey,{expiresIn:"15m"});

res.status(200).json({message:"Access token refreshed successfully", acessToken});


} catch (error) {
    res.status(403).json({message:"Forbidden", error:error.message});
}   
}


 export {register,login,refreshToken};
