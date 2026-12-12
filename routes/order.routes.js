import express from "express";
import { getUserOrders, updateOrderStatus } from "../services/order.service.js";
import { requireAuth } from "../middleware/auth.middleware.js";

const orderRouter = express.Router();

const sendError = (res, error) => {
    const statusCode = error.statusCode
        ?? (error.name === "CastError" ? 400 : 500);
    if (statusCode >= 500) console.error(error);
    res.status(statusCode).json({
        error: statusCode >= 500 ? "Internal server error" : error.message
    });
};

orderRouter.get("/:userId", requireAuth, async (req, res) => {
    if (req.user.role !== "admin" && req.params.userId !== req.user.id) {
        return res.status(403).json({ error: "You can only view your own orders" });
    }
    try {
        res.json(await getUserOrders(req.user.id));
    } catch (error) {
        sendError(res, error);
    }
});

orderRouter.put("/:userId/:orderId", requireAuth, async (req, res) => {
    if (req.params.userId !== req.user.id) {
        return res.status(403).json({ error: "The user ID must match your account" });
    }
    if (req.user.role !== "admin") {
        return res.status(403).json({ error: "Admins only" });
    }
    try {
        res.json(await updateOrderStatus(req.user.id, req.params.orderId, req.body.newStatus));
    } catch (error) {
        sendError(res, error);
    }
});

export default orderRouter;
