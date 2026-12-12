import express from "express"
const customProductrouter = express.Router();
import { createCustomProduct, calculateCustomProductPrice } from "../services/customProduct.service.js";
import { requireAuth } from "../middleware/auth.middleware.js";

customProductrouter.post("/create", requireAuth, async (req, res) => {
    try {
        const result = await createCustomProduct({ ...req.body, user: req.user.id })
        res.status(201).json(result);
    } catch (error) {
        const statusCode = error.statusCode
            ?? (error.name === "ValidationError" || error.name === "CastError" ? 400 : 500);
        if (statusCode >= 500) console.error(error);
        res.status(statusCode).json({
            error: statusCode >= 500 ? "Internal server error" : error.message
        });
    }
});

customProductrouter.post("/calculate-price", async (req, res) => {
    try {
        const price = await calculateCustomProductPrice(req.body);
        res.status(200).json({ price });
    } catch (error) {
        const statusCode = error.statusCode ?? 500;
        if (statusCode >= 500) console.error(error);
        res.status(statusCode).json({
            error: statusCode >= 500 ? "Internal server error" : error.message
        });
    }
});


export default customProductrouter;