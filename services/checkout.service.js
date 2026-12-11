import Stripe from "stripe";
import User from "../models/user.model.js";
import Product from "../models/product.model.js";
import Order from "../models/orders.model.js";

class CheckoutError extends Error {
    constructor(message, statusCode) {
        super(message);
        this.statusCode = statusCode;
    }
}


let stripe;
const getStripe = () => (stripe ??= new Stripe(process.env.STRIPE_SECRET_KEY));

const frontendUrl = () => process.env.FRONTEND_URL || "http://localhost:5173";


const buildCartSnapshot = async (userId) => {
    const user = await User.findById(userId).populate("cart.item");
    if (!user) throw new CheckoutError("User not found", 404);
    if (user.cart.length === 0) throw new CheckoutError("Cart is empty", 400);

    const items = [];
    for (const line of user.cart) {
        const item = line.item;
        if (!item) throw new CheckoutError("An item in your cart is no longer available", 400);

        if (line.itemType === "Product") {
            if (line.quantity > item.stock) throw new CheckoutError(`Not enough stock for ${item.name}`, 400);
            items.push({
                itemType: "Product", item: item._id, name: item.name, price: item.price,
                ingredients: item.ingredients, quantity: line.quantity
            });
        } else {
            if (item.user.toString() !== userId) throw new CheckoutError("Invalid custom product in cart", 400);
            await item.populate("ingredients", "name");
            items.push({
                itemType: "CustomProduct", item: item._id, name: item.name, price: item.price,
                size: item.size, ingredients: item.ingredients.map(i => i.name), quantity: line.quantity
            });
        }
    }
    return items;
};

export const createCheckoutSession = async (userId) => {
    const items = await buildCartSnapshot(userId);

    const session = await getStripe().checkout.sessions.create({
        ui_mode: "embedded_page",
        allowed_payment_method_types: ["card"],
        mode: "payment",
        line_items: items.map(i => ({
            price_data: {
                currency: "eur",
                unit_amount: Math.round(i.price * 100),
                product_data: { name: i.size ? `${i.name} (${i.size} ml)` : i.name }
            },
            quantity: i.quantity
        })),
        metadata: { userId },
        return_url: `${frontendUrl()}/return?session_id={CHECKOUT_SESSION_ID}`
    });
    return { clientSecret: session.client_secret };
};

// Once Stripe says the session is paid: create the order, reduce stock (Products only), clear the cart.
// Safe to call repeatedly: an order is only created once per Stripe session.
export const getSessionStatus = async (userId, sessionId) => {
    const session = await getStripe().checkout.sessions.retrieve(sessionId);
    if (session.metadata?.userId !== userId) throw new CheckoutError("Session not found", 404);

    if (session.payment_status !== "paid") {
        return { status: session.status, paymentStatus: session.payment_status };
    }

    let order = await Order.findOne({ stripeSessionId: sessionId });
    if (!order) {
        const items = await buildCartSnapshot(userId);
        const decremented = [];

        try {
            for (const i of items.filter(i => i.itemType === "Product")) {
                const result = await Product.updateOne(
                    { _id: i.item, stock: { $gte: i.quantity } },
                    { $inc: { stock: -i.quantity } }
                );
                if (result.modifiedCount !== 1) {
                    throw new CheckoutError(`Not enough stock for ${i.name}`, 409);
                }
                decremented.push(i);
            }

            order = await Order.create({
                user: userId,
                items,
                total: items.reduce((sum, i) => sum + i.price * i.quantity, 0),
                stripeSessionId: sessionId
            });
        } catch (error) {
            for (const i of decremented) {
                await Product.updateOne({ _id: i.item }, { $inc: { stock: i.quantity } });
            }
            if (error?.code === 11000) {
                order = await Order.findOne({ stripeSessionId: sessionId });
            } else {
                throw error;
            }
        }
        await User.updateOne({ _id: userId }, { $set: { cart: [] } });
    }
    return { status: session.status, paymentStatus: session.payment_status, orderId: order._id };
};
