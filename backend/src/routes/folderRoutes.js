import express from "express";
import folderController from "../controllers/folderController.js";

const router = express.Router();

router.post("/", folderController.createFolder);
router.get("/:id", folderController.getFolderContents);
router.put("/:id", folderController.updateFolder);
router.delete("/:id", folderController.deleteFolder);

export default router;


