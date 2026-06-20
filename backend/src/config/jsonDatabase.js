import fs from "fs";
import path from "path";


import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const FILE_DB = path.join(__dirname, "../../files_db.json");
const FOLDER_DB = path.join(__dirname, "../../folders_db.json");


// Initialize dummy storage files if they don't exist
if (!fs.existsSync(FILE_DB)) fs.writeFileSync(FILE_DB, JSON.stringify([]));
if (!fs.existsSync(FOLDER_DB)) fs.writeFileSync(FOLDER_DB, JSON.stringify([]));

const readData = (filePath) => JSON.parse(fs.readFileSync(filePath, "utf-8"));
const writeData = (filePath, data) => fs.writeFileSync(filePath, JSON.stringify(data, null, 2));

export default {
  getFiles: () => readData(FILE_DB),
  saveFiles: (data) => writeData(FILE_DB, data),
  getFolders: () => readData(FOLDER_DB),
  saveFolders: (data) => writeData(FOLDER_DB, data),
};


