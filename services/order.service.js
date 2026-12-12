import Order from "../models/orders.model.js";
import User from "../models/user.model.js";

export class OrderServiceError extends Error {
    constructor(message, statusCode) {
        super(message);
        this.name = "OrderServiceError";
        this.statusCode = statusCode;
    }
}

export const getUserOrders = async (userId) => {
    const user = await User.findById(userId);
    if (!user) throw new OrderServiceError("User not found", 404);
    if (user.role === "admin") return Order.find();
    return Order.find({ user: userId });
};

export const updateOrderStatus = async (userId, orderId, newStatus) => {
    const user = await User.findById(userId);
    if (!user || user.role !== "admin") {
        throw new OrderServiceError("Admins only", 403);
    }
    if (typeof newStatus !== "string"
        || !["processing", "shipped", "delivered", "cancelled"].includes(newStatus.toLowerCase())) {
        throw new OrderServiceError("Invalid status value", 400);
    }

    const order = await Order.findById(orderId);
    if (!order) throw new OrderServiceError("Order not found", 404);
    order.status = newStatus.toLowerCase();
    return order.save();
};
