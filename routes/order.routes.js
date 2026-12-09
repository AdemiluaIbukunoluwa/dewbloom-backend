import express from 'express';
import { getUserOrders } from '../services/order.service.js';

const orderRouter = express.Router();

orderRouter.get('/:userId', async (req, res) => {
    try {
        const orders = await getUserOrders(req.params.userId);
        res.json(orders);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

export default orderRouter;