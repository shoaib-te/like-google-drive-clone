import express from "express";
import morgan from "morgan";
import connectionDB from "./src/config/db.js";
import "dotenv/config";
import authRoute from "./src/routers/auth.route.js";

import cookieParser from "cookie-parser";
import cors from "cors";

// JSON/multer folders/files microservice uses CommonJS `require`
import path from "path";
import fs from "fs";

const app = express();
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(morgan("dev"));
app.use(cookieParser());
app.use(
  cors({
    origin: ["http://localhost:5173"],
    credentials: true,
  })
);

connectionDB();

// ensure uploads directory exists (for multer disk storage)
const uploadsDir = path.join(process.cwd(), "uploads");
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir);
}

// all Route 
app.get("/", (req, res) => {
  res.send("hello world");
});

app.use("/api/auth", authRoute);

// Folders/Files routes (CommonJS)
import folderRoutes from "./src/routes/folderRoutes.js";
import fileRoutes from "./src/routes/fileRoutes.js";

app.use("/api/folders", folderRoutes);
app.use("/api/files", fileRoutes);


export default app;


