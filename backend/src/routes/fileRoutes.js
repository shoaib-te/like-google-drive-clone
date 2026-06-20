import express from "express";
import multer from "multer";
import fileController from "../controllers/fileController.js";

const router = express.Router();

// Multer Disk Storage setup configured to safely preserve uploaded binaries
const upload = multer({ dest: "uploads/" });

router.post("/upload", upload.single("file"), fileController.uploadFile);
router.get("/download/:id", fileController.downloadFile);
router.put("/:id", fileController.renameFile);
router.delete("/:id", fileController.deleteFile);

export default router;


