import User from "../models/user.model.js"; 


export async function getUserCart(userId) {
    try {
        const user = await User.findById(userId).populate("cart.items.item");
        if (!user) {
            throw new Error("User not found");
        }
        return user.cart;
    } catch (error) {
        throw new Error(error.message);
    }
}

export async function addToCart(userId, item) {
    try {
        const user = await User.findById(userId);
        if (!user) {
            throw new Error("User not found");
        }
        user.cart.items.push(item);
        await user.save();
        return user.cart;
    } catch (error) {
        throw new Error(error.message);
    }
}

export async function removeFromCart(userId, itemId) {
    try {
        const user = await User.findById(userId);
        if (!user) {
            throw new Error("User not found");
        }
        user.cart.items = user.cart.items.filter(item => item._id.toString() !== itemId);
        await user.save();
        return user.cart;
    } catch (error) {
        throw new Error(error.message);
    }
}

export async function updateCartItem(userId, itemId, quantity) {
    try {
        const user = await User.findById(userId);
        if (!user) {
            throw new Error("User not found");
        }
        const item = user.cart.items.find(item => item._id.toString() === itemId);
        if (!item) {
            throw new Error("Item not found in cart");
        }
        item.quantity = quantity;
        await user.save();
        return user.cart;
    } catch (error) {
        throw new Error(error.message);
    }
}

export async function clearCart(userId) {
    try {
        const user = await User.findById(userId);
        if (!user) {
            throw new Error("User not found");
        }
        user.cart.items = [];
        await user.save();
        return user.cart;
    } catch (error) {
        throw new Error(error.message);
    }
}