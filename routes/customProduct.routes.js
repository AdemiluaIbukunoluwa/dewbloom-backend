import express from "express"
const customProductrouter = express.Router();
    calculateCustomProductPrice
import { createCustomProduct, calculateCustomProductPrice } from "../services/customProduct.service.js";

customProductrouter.post("/create", async (req, res) => {
    try {
        const result = await createCustomProduct(req.body);
        res.status(201).json(result);
    } catch (error) {
        res.status(500).json({ error: error.message });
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