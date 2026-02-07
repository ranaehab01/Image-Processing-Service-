import express from 'express';
import dotenv from 'dotenv';
import cors from "cors";
import dbConnection from './db/dbconnection.js';
import userRouter from './src/modules/user/user.routes.js';
import imageRouter from './src/modules/images/image.route.js';
import cookieParser from 'cookie-parser';

dotenv.config();
const app = express();

app.use(cors());
app.use(cookieParser());

const port = process.env.PORT || 5000;

dbConnection();

app.use(userRouter);
app.use(imageRouter);

app.listen(port,()=>{
    console.log(`Server running at http://localhost:${port}`);
})