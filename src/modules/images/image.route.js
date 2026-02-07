import express from "express";
import { uploadImage,uploadManyImages,transformImage,getAllImages,listImageUser } from "./image.controller.js";
import { upload } from "../../../middlewares/imageUpload.js";
import verifyJWT from "../../../middlewares/verifyJWT.js";


const imageRouter = express.Router();

imageRouter.post('/upload/image', verifyJWT, upload.single('image'), uploadImage)
imageRouter.post('/upload/transform/image', verifyJWT, upload.single('image'), transformImage)
imageRouter.post('/upload/many/images', verifyJWT, upload.array('image', 5), uploadManyImages)
imageRouter.get('/all/images',verifyJWT, getAllImages)
imageRouter.get('/user/images', verifyJWT, listImageUser)

export default imageRouter;