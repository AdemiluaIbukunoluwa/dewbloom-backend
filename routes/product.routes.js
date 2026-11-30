import express from "express";
import { getAllProducts, getProductTypes } from "../services/product.service.js";

const productRouter = express.Router();

// list of all products
productRouter.get("/", async (req, res) => {
    try {
        const products = await getAllProducts();
        res.send(products);
    } catch (error) {
        res.status(500).send({ error: error.message });
    }
});

// list of all product types
productRouter.get("/types", async (req, res) => {
    try {
        const types = await getProductTypes();
        res.send(types);
    } catch (error) {
        res.status(500).send({ error: error.message });
    }
});

productRouter.get("/builder-steps", async (req, res) => {
    try {
        const { BUILDER_STEPS } = await import("../services/product.service.js");
        res.send(BUILDER_STEPS);
    } catch (error) {
        res.status(500).send({ error: error.message });
    }
});

export default productRouter;      