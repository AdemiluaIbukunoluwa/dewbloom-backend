import express from "express";
import { createCheckoutSession, getSessionStatus } from "../services/checkout.service.js";
import { requireAuth } from "../middleware/auth.middleware.js";

const CheckoutRouter = express.Router();

CheckoutRouter.use(requireAuth);

const handle = (fn) => async (req, res) => {
    try {
        res.json(await fn(req));
    } catch (error) {
        console.error(error);
        res.status(error.statusCode ?? 500).json({ message: error.message });
    }
};

CheckoutRouter.post("/create-session", handle(req => createCheckoutSession(req.user.id)));

CheckoutRouter.get("/session-status", handle(req => getSessionStatus(req.user.id, req.query.session_id)));

export default CheckoutRouter;
