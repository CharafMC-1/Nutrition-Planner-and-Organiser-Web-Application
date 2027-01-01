import multer from "multer";
import sharp from "sharp";
import { rateLimit } from "express-rate-limit";

import type { Request, Response, NextFunction } from "express";


// Configure Image Upload
const upload = multer({
    storage: multer.memoryStorage(),

    limits: {
        fileSize: 5 * 1024 * 1024,
        files: 1,
        fields: 2, //two additional text fields
        fieldSize: 2048
    }
});


// Rate Limiter
const analysisLimiter = rateLimit({
    windowMs: 60 * 1000,
    limit: 5, //5 tries per minute

    keyGenerator: (req) => String(req.userId),

    message: {
        message: "Too many analysis requests. Please try again later."
    }
});


// Receive Image
function receiveImage(req: Request, res: Response, next: NextFunction) {

    upload.single("image")(req, res, (error) => {

        if (error instanceof multer.MulterError) {

            if (error.code === "LIMIT_FILE_SIZE") {
                return res.status(413).json({
                    message: "Image size must not exceed 5 MB"
                });
            }

            return res.status(400).json({
                message: "Invalid file upload"
            });
        }

        if (error) {
            return next(error);
        }

        if (!req.file) {
            return res.status(400).json({
                message: "An image is required"
            });
        }

        next();
    });
}


// Validate and Optimize Image
async function validateImage(req: Request, res: Response, next: NextFunction) {

    try {
        const image = sharp(req.file!.buffer, {
            limitInputPixels: 25000000
        });

        const metadata = await image.metadata();

        const allowedFormats = ["jpeg", "png", "webp"];

        if (
            !metadata.format ||
            !allowedFormats.includes(metadata.format) ||
            (metadata.pages ?? 1) > 1
        ) {
            return res.status(400).json({
                message: "Only static JPEG, PNG and WEBP images are allowed"
            });
        }

        const optimizedImage = await image
            .rotate()
            .resize({
                width: 1024,
                height: 1024,
                fit: "inside",
                withoutEnlargement: true
            })
            .jpeg({ quality: 85 })
            .toBuffer();

        req.file!.buffer = optimizedImage;
        req.file!.mimetype = "image/jpeg";
        req.file!.size = optimizedImage.length;

    } catch {
        return res.status(400).json({
            message: "Invalid, corrupted or oversized image"
        });
    }

    next();
}


// Export Middlewares
export const imageUpload = [
    analysisLimiter,
    receiveImage,
    validateImage
];