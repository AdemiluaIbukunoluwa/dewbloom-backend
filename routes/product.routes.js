import express from "express";
import { getAllProducts, getProductTypes, getProductStock, updateProductStock } from "../services/product.service.js";
import { requireAuth, isAdmin } from "../middleware/auth.middleware.js";

const productRouter = express.Router();

const sendError = (res, error) => {
    const statusCode = error.statusCode
        ?? (error.name === "CastError" || error.name === "ValidationError" ? 400 : 500);
    if (statusCode >= 500) console.error(error);
    res.status(statusCode).json({
        error: statusCode >= 500 ? "Internal server error" : error.message
    });
};

// list of all products
productRouter.get("/", async (req, res) => {
    try {
        const products = await getAllProducts();
        res.send(products);
    } catch (error) {
        sendError(res, error);
    }
});

// list of all product types
productRouter.get("/types", async (req, res) => {
    try {
        const types = await getProductTypes();
        res.send(types);
    } catch (error) {
        sendError(res, error);
    }
});

productRouter.get("/builder-steps", async (req, res) => {
    try {
        const { BUILDER_STEPS } = await import("../services/product.service.js");
        res.send(BUILDER_STEPS);
    } catch (error) {
        sendError(res, error);
    }
});

productRouter.get("/admin/stock", requireAuth, isAdmin, async (req, res) => {
    try {
        res.json(await getProductStock());
    } catch (error) {
        sendError(res, error);
    }
});

productRouter.put("/admin/:productId/stock", requireAuth, isAdmin, async (req, res) => {
    try {
        res.json(await updateProductStock(req.params.productId, req.body.stock));
    } catch (error) {
        sendError(res, error);
    }
});

export default productRouter;      