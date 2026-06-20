import { v4 as uuidv4 } from "uuid";
import db from "../config/jsonDatabase.js";

const createFolder = (req, res) => {
  const { name, parentId } = req.body;
  const folders = db.getFolders();

  const newFolder = {
    id: uuidv4(),
    name: name || "Untitled Folder",
    parentId: parentId || null, // null means Root directory
    createdAt: new Date(),
  };

  folders.push(newFolder);
  db.saveFolders(folders);
  res.status(201).json({ message: "Folder created", folder: newFolder });
};

const getFolderContents = (req, res) => {
  const folderId = req.params.id === "root" ? null : req.params.id;

  const folders = db.getFolders().filter((f) => f.parentId === folderId);
  const files = db.getFiles().filter((f) => f.folderId === folderId);

  res.json({ folders, files });
};

const updateFolder = (req, res) => {
  const { id } = req.params;
  const { name } = req.body;
  const folders = db.getFolders();

  const folderIndex = folders.findIndex((f) => f.id === id);
  if (folderIndex === -1) return res.status(404).json({ error: "Folder not found" });

  folders[folderIndex].name = name;
  db.saveFolders(folders);

  res.json({ message: "Folder updated", folder: folders[folderIndex] });
};

const deleteFolder = (req, res) => {
  const { id } = req.params;
  let folders = db.getFolders();
  let files = db.getFiles();

  // Find target items to delete recursively
  const findChildren = (parentId) => {
    const kids = folders.filter((f) => f.parentId === parentId).map((f) => f.id);
    let deepKids = [];
    kids.forEach((k) => {
      deepKids = deepKids.concat(findChildren(k));
    });
    return [...kids, ...deepKids];
  };

  const foldersToDelete = [id, ...findChildren(id)];

  // Filter out deleted assets
  folders = folders.filter((f) => !foldersToDelete.includes(f.id));
  files = files.filter((f) => !foldersToDelete.includes(f.folderId));

  db.saveFolders(folders);
  db.saveFiles(files);

  res.json({ message: "Folder and its internal items deleted successfully" });
};

export default {
  createFolder,
  getFolderContents,
  updateFolder,
  deleteFolder,
};


