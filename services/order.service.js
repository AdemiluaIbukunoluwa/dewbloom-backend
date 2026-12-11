import Order from '../models/orders.model.js'
import User from '../models/user.model.js'


export const getUserOrders = async (userId) => {
    try {
        const user = await User.findById(userId);
        if (user && user.role === 'admin') {
            return await Order.find();
        }
        return await Order.find({ user: userId });
    } catch (error) {
        throw new Error(`Error fetching orders for user ${userId}: ${error.message}`);
    }
};      


export const updateOrderStatus = async (userId, orderId, newStatus) => {
    try {
        const user = await User.findById(userId);
        if (!user || user.role !== 'admin') {
            throw new Error('Unauthorized: Only admins can update order status');
        }
        newStatus = newStatus.toLowerCase();
        if (!['processing', 'shipped', 'delivered', 'cancelled'].includes(newStatus)) {
            throw new Error('Invalid status value');
        }
        const order = await Order.findById(orderId);
        if (!order) {
            throw new Error('Order not found');
        }
        order.status = newStatus;
        return await order.save();
    } catch (error) {
        throw new Error(`Error updating order status: ${error.message}`);
    }
};