import { connectToDatabase } from "../utils/database.js";

export async function requireDatabase(req, res, next) {
    try {
        await connectToDatabase();
        next();
    } catch (error) {
        console.error("MongoDB connection failed:", error);
        res.status(503).json({ error: "Database unavailable; retry the request shortly" });
    }
}
