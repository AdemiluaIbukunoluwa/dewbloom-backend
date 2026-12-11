import express from "express";
import { getAllProducts, getProductTypes, getProductStock, updateProductStock } from "../services/product.service.js";
import { requireAuth, isAdmin } from "../middleware/auth.middleware.js";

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

productRouter.get("/admin/stock", requireAuth, isAdmin, async (req, res) => {
    try {
        res.json(await getProductStock());
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

productRouter.patch("/admin/:productId/stock", requireAuth, isAdmin, async (req, res) => {
    try {
        res.json(await updateProductStock(req.params.productId, req.body.stock));
    } catch (error) {
        const status = error.message === "Product not found" ? 404 : 400;
        res.status(status).json({ message: error.message });
    }
});

export default productRouter;      