import express from "express";
import { getAllProducts } from "../services/product.service.js";

const productRouter = express.Router();

productRouter.get("/", async (req, res) => {
    try {
        const products = await getAllProducts();
        res.send(products);
    } catch (error) {
        res.status(500).send({ error: error.message });
    }
});

export default productRouter;      