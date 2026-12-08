import User from "../models/user.model.js";
import Product from "../models/product.models.js";
import CustomProduct from "../models/customProducts.model.js";

export class CartServiceError extends Error {
    constructor(message, statusCode) {
        super(message);
        this.name = "CartServiceError";
        this.statusCode = statusCode;
    }
}

const ITEM_TYPES = ["Product", "CustomProduct"];

const findUser = async (userId) => {
    const user = await User.findById(userId);
    if (!user) throw new CartServiceError("User not found", 404);
    return user;
};

// Regular products have stock, custom products are made to order and must belong to the user.
const checkAvailable = async (userId, itemType, itemId, quantity) => {
    if (itemType === "Product") {
        const product = await Product.findById(itemId);
        if (!product) throw new CartServiceError("Product not found", 404);
        if (quantity > product.stock) throw new CartServiceError("Not enough stock", 400);
    } else {
        const custom = await CustomProduct.findOne({ _id: itemId, user: userId });
        if (!custom) throw new CartServiceError("Custom product not found", 404);
    }
};

export const getUserCart = async (userId) => {
    const user = await User.findById(userId).populate("cart.item");
    if (!user) throw new CartServiceError("User not found", 404);
    return user.cart;
};

// Adds to an existing cart line for the same item, or pushes a new one.
export const addToCart = async (userId, { itemType, itemId, quantity = 1 }) => {
    if (!ITEM_TYPES.includes(itemType)) throw new CartServiceError("Invalid item type", 400);
    if (!Number.isInteger(quantity) || quantity < 1) throw new CartServiceError("Quantity must be a whole number of at least 1", 400);

    const user = await findUser(userId);
    const line = user.cart.find(l => l.itemType === itemType && l.item.toString() === itemId);
    const newQuantity = (line?.quantity ?? 0) + quantity;
    await checkAvailable(userId, itemType, itemId, newQuantity);

    if (line) {
        line.quantity = newQuantity;
    } else {
        user.cart.push({ itemType, item: itemId, quantity });
    }
    await user.save();
    return user.cart;
};

export const removeFromCart = async (userId, cartItemId) => {
    const user = await findUser(userId);
    user.cart.pull({ _id: cartItemId });
    await user.save();
    return user.cart;
};

export const updateCartItem = async (userId, cartItemId, quantity) => {
    if (!Number.isInteger(quantity) || quantity < 1) throw new CartServiceError("Quantity must be a whole number of at least 1", 400);

    const user = await findUser(userId);
    const line = user.cart.id(cartItemId);
    if (!line) throw new CartServiceError("Item not found in cart", 404);

    await checkAvailable(userId, line.itemType, line.item.toString(), quantity);
    line.quantity = quantity;
    await user.save();
    return user.cart;
};

export const clearCart = async (userId) => {
    const user = await findUser(userId);
    user.cart = [];
    await user.save();
    return user.cart;
};
