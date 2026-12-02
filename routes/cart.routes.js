import express from "express";
import { getUserCart, updateCartItem, addToCart, removeFromCart, clearCart } from "../services/cart.service.js";

const CartRouter = express.Router();

CartRouter.get("/getusercart", async (req, res) => {
    try {
        const userId = req.query.userId;
        const cart = await getUserCart(userId);
        res.json(cart);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});


CartRouter.post("/addtocart", async (req, res) => {
    try {
        const userId = req.body.userId;
        const item = req.body.item;
        const cart = await addToCart(userId, item);
        res.json(cart);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

CartRouter.post("/removefromcart", async (req, res) => {
    try {
        const userId = req.body.userId;
        const itemId = req.body.itemId;
        const cart = await removeFromCart(userId, itemId);
        res.json(cart);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

CartRouter.put("/updatecartitem", async (req, res) => {
    try {
        const userId = req.body.userId;
        const itemId = req.body.itemId;
        const quantity = req.body.quantity;
        const cart = await updateCartItem(userId, itemId, quantity);
        res.json(cart);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

CartRouter.delete("/clearcart", async (req, res) => {
    try {
        const userId = req.body.userId;
        const cart = await clearCart(userId);
        res.json(cart);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});


export default CartRouter;