import {imageModel} from "../../../db/models/images.model.js";
import sharp from "sharp";


const uploadImage = async (req, res) => {
    try {   
    const addImage = await imageModel.create({path:req.file.path, filename:req.file.filename, user: req.user._id});
    res.status(201).json({message:"image uploaded successfully", addImage})
}
 catch(error){
    res.status(500).json({message:"error uploading image", error: error.message})
 }
}

const uploadManyImages = async (req, res) => {
    
    try {   
    const images = req.files.map(file => ({path:file.path, filename:file.filename, user: req.user._id}));

    const addImages = await imageModel.insertMany(images);
    res.status(201).json({message:"images uploaded successfully", addImages})
}
 catch(error){
    res.status(500).json({message:"error uploading image", error: error.message})
 }
}


const transformImage = async (req, res) => {
    
    try {
        const imagePath = req.file.path;
        const metadata = await sharp(imagePath).metadata();
        let image = sharp(imagePath);

        if(req.body.width > metadata.width || req.body.height > metadata.height)

        return res.status(400).json({message: `Image dimensions should not exceed 
        ${metadata.width}x${metadata.height} pixels`});
    

        if (req.body.width || req.body.height) {
        image = image.resize(
            req.body.width ? Number(req.body.width) : null,
            req.body.height ? Number(req.body.height) : null
        );
        }

        if (req.body.rotation) {
        image = image.rotate(Number(req.body.rotation));
        }

        if (req.body.flip === "true") {
        image = image.flip();
        }

        if (req.body.mirror === "true") {
        image = image.flop();
        }

        const  left = Number(req.body.left);
        const top = Number(req.body.top);
        const cropWidth = Number(req.body.cropWidth);
        const cropHeight = Number(req.body.cropHeight);

        if( isNaN(left) || isNaN(top) || isNaN(cropWidth) || isNaN(cropHeight))
            return res.status(400).json({message: "Crop parameters are required for cropping"});
 

        if (left + cropWidth > metadata.width || top + cropHeight > metadata.height) 
         return res.status(400).json({message: "Crop dimensions exceed original image dimensions"});

       
        image = image.extract({
            left: Number(left),
            top: Number(top),
            width: Number(cropWidth),
            height: Number(cropHeight),
        });
            
        const outputPath = `uploads/transformed-${Date.now()}.png`;
        await image.toFile(outputPath);

        const savedImage = await imageModel.create({
        path: outputPath,
        filename: `transformed-${req.file.filename}`,
        user: req.user._id
        });

        res.status(200).json({message: "Image transformed successfully", image: savedImage});

    } catch (error) {
        res.status(500).json({message: "Error transforming image", error: error.message});
    }
};

const getAllImages = async (req, res) => {
    try {
        const images = await imageModel.find();

        res.status(200).json({message: "Images retrieved successfully", images});
    } catch (error) {
        res.status(500).json({message: "Error retrieving images", error: error.message});
    }
};


const listImageUser = async (req, res) => {
    try {
        const user = await imageModel.find({user: req.body._id});
        if (!user) {
            return res.status(404).json({message: "User not found"});
        }
        res.status(200).json({message: "User's images retrieved successfully", images: user});
        
    } catch (error) {
        res.status(500).json({message: "Error retrieving images", error: error.message});
    }
};


export { uploadImage, uploadManyImages, transformImage, getAllImages, listImageUser}