import {register,login,refreshToken} from "./user.controller.js";
import express from "express";

const userRouter = express.Router();

userRouter.use(express.json());

userRouter.post("/register",register);
userRouter.post("/login",login);
userRouter.get("/refresh/token",refreshToken);

export default userRouter;