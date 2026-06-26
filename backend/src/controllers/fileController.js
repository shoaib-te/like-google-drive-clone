import fs from "fs";
import { v4 as uuidv4 } from "uuid";
import db from "../config/jsonDatabase.js";

const uploadFile = (req, res) => {
  if (!req.file) return res.status(400).json({ error: "No file provided" });

  const { folderId } = req.body;
  const files = db.getFiles();

  const newFile = {
    id: uuidv4(),
    name: req.file.originalname,
    mimeType: req.file.mimetype,
    size: req.file.size,
    storagePath: req.file.path,
    folderId: folderId || null,
    createdAt: new Date(),
  };

  files.push(newFile);
  db.saveFiles(files);

  res.status(201).json({ message: "File uploaded successfully", file: newFile });
};

const downloadFile = (req, res) => {
  const { id } = req.params;
  const file = db.getFiles().find((f) => f.id === id);

  if (!file) return res.status(404).json({ error: "File resource not found" });
  res.download(file.storagePath, file.name);
};

const renameFile = (req, res) => {
  const { id } = req.params;
  const { name } = req.body;
  const files = db.getFiles();

  const fileIndex = files.findIndex((f) => f.id === id);
  if (fileIndex === -1) return res.status(404).json({ error: "File not found" });
        
  files[fileIndex].name = name;
  db.saveFiles(files);

  res.json({ message: "File renamed successfully", file: files[fileIndex] });
};

const deleteFile = (req, res) => {
  const { id } = req.params;
  let files = db.getFiles();

  const file = files.find((f) => f.id === id);
  if (!file) return res.status(404).json({ error: "File record not found" });

  // Delete local binary file from disk storage
  if (fs.existsSync(file.storagePath)) {
    fs.unlinkSync(file.storagePath);
  }

  files = files.filter((f) => f.id !== id);
  db.saveFiles(files);

  res.json({ message: "File deleted from cloud storage" });
};

export default {
  uploadFile,
  downloadFile,
  renameFile,
  deleteFile,
};


