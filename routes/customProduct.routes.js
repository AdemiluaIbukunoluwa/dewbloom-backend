import express from "express"
const customProductrouter = express.Router();
import { createCustomProduct, calculateCustomProductPrice } from "../services/customProduct.service.js";
import { requireAuth } from "../middleware/auth.middleware.js";

customProductrouter.post("/create", requireAuth, async (req, res) => {
    try {
        const result = await createCustomProduct({ ...req.body, user: req.user.id })
        res.status(201).json(result);
    } catch (error) {
        console.error(error);
        res.status(error.message.startsWith("Invalid") ? 400 : 500).json({ error: error.message });
    }
});

customProductrouter.post("/calculate-price", async (req, res) => {
    try {
        const price = await calculateCustomProductPrice(req.body);
        res.status(200).json({ price });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});


export default customProductrouter;