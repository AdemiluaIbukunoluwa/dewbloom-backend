import express from "express";
import { getUserCart, updateCartItem, addToCart, removeFromCart, clearCart } from "../services/cart.service.js";
import { requireAuth } from "../middleware/auth.middleware.js";

const CartRouter = express.Router();

CartRouter.use(requireAuth);

const handle = (fn) => async (req, res) => {
    try {
        const cart = await fn(req);
        res.json(cart);
    } catch (error) {
        res.status(error.statusCode ?? 500).json({ message: error.message });
    }
};

CartRouter.get("/getusercart", handle(req => getUserCart(req.user.id)));

CartRouter.post("/add", handle(req => addToCart(req.user.id, req.body)));

// cartItemId is the cart line _id from getusercart, not the product _id
CartRouter.post("/removefromcart", handle(req => removeFromCart(req.user.id, req.body.cartItemId)));

// Sets the line's quantity to the value sent (does not add to it)
CartRouter.put("/updatecartitem", handle(req => updateCartItem(req.user.id, req.body.cartItemId, req.body.quantity)));

CartRouter.delete("/clearcart", handle(req => clearCart(req.user.id)));


export default CartRouter;