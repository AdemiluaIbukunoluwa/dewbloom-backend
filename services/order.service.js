import Order from '../models/orders.models.js'



export const getUserOrders = async (userId) => {
    return await Order.find({ user: userId });
};      