import express from "express";
import cors from "cors";
import productRouter from "./routes/product.routes.js";
import ingredientRouter from "./routes/ingredients.routes.js";
import customProductRouter from "./routes/customProduct.routes.js";
import userRouter from "./routes/user.routes.js";
import CartRouter from "./routes/cart.routes.js";
import CheckoutRouter from "./routes/checkout.routes.js";
import orderRouter from "./routes/order.routes.js";
import { requireAuth } from "./middleware/auth.middleware.js";
import { requireDatabase } from "./middleware/database.middleware.js";

const app = express();

app.use(cors());
app.use(express.json());

app.get("/api/health", (req, res) => {
    res.json({ status: "ok" });
});

app.get("/api/health/auth", requireAuth, (req, res) => {
    res.json({ status: "ok" });
});

app.use("/api", requireDatabase);
app.use("/api/products", productRouter);
app.use("/api/ingredients", ingredientRouter);
app.use("/api/custom", customProductRouter);
app.use("/api/auth", userRouter);
app.use("/api/cart", CartRouter);
app.use("/api/checkout", CheckoutRouter);
app.use("/api/orders", orderRouter);

export default app;
