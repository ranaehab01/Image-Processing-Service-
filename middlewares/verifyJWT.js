import JWT from "jsonwebtoken";
import { userModel } from "../db/models/user.model.js";
import dotenv from "dotenv";

dotenv.config();
const SECRET_KEY = process.env.SECRET_ACCESS_KEY;

const verifyJWT = async (req, res, next) => {

    if(!req.headers.authorization.startsWith('Bearer ')) 
        return res.status(401).json({ message: "Access denied " });
    
    const token = req.headers.authorization.split(' ')[1];

    try {
        const decodeToken = JWT.verify(token, SECRET_KEY);
        const foundUser = await userModel.findById(decodeToken.userInfo);

        if (!foundUser) 
            return res.status(401).json({ message: "User not found " });
        
        req.user = foundUser._id;
        next();

    } catch (error) {
        res.status(403).json({ message: "forbidden" });
    }
};

export default verifyJWT;

