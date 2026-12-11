import express from 'express';
import { getUserOrders, updateOrderStatus } from '../services/order.service.js';

const orderRouter = express.Router();

orderRouter.get('/:userId', async (req, res) => {
    try {
        const orders = await getUserOrders(req.params.userId);
        res.json(orders);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});




orderRouter.put('/:userId/:orderId', async (req, res) => {
    const { userId, orderId } = req.params;
    const { newStatus } = req.body;
    try {
        const updatedOrder = await updateOrderStatus(userId, orderId, newStatus);
        res.json(updatedOrder);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
})


export default orderRouter;