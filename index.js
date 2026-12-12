import dotenv from "dotenv";
import { startServer } from "./server.js";

dotenv.config();

startServer().catch(error => {
    console.error("Unable to start server because MongoDB connection failed:", error);
    process.exitCode = 1;
});