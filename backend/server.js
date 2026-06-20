import app from "./app.js";
import http from "http";
import "dotenv/config";
import { Server } from "socket.io";
import cookie from "cookie-parser";
import jwt from "jsonwebtoken";
import mongoose from "mongoose";

const PORT = process.env.PORT || 4000;

const server = http.createServer(app);







server.listen(PORT, () => {
  console.log(`server on port number:${PORT}`);
});
