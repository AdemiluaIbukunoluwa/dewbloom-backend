// switch to import syntax since its ES module
import express from "express";
import mongoose from "mongoose";
import cors from "cors";
import dotenv from "dotenv";
dotenv.config()
import productRouter from "./routes/product.routes.js";   
import ingredientRouter from "./routes/ingredients.routes.js";
import customProductRouter from "./routes/customProduct.routes.js";
import userRouter from "./routes/user.routes.js";
import CartRouter from "./routes/cart.routes.js";
import CheckoutRouter from "./routes/checkout.routes.js";
import orderRouter from "./routes/order.routes.js";

const port = process.env.PORT || 3000;

const app = express();

app.use(cors())
app.use(express.json())   

// health check endpoint
app.get("/api/health", (req, res) => {
    res.json({ status: "ok" });
});

// authenticated health check
import { requireAuth } from "./middleware/auth.middleware.js";
app.get("/api/health/auth", requireAuth, (req, res) => {
    res.json({ status: "ok" });
});
app.use("/api/products", productRouter);
app.use("/api/ingredients", ingredientRouter);
app.use("/api/custom", customProductRouter);
app.use("/api/auth", userRouter);
app.use("/api/cart", CartRouter);
app.use("/api/checkout", CheckoutRouter);
app.use("/api/orders", orderRouter);



mongoose
  .connect(process.env.MONGODB_URI)
  .then(() => {
    console.log("Connected to MongoDB: ", mongoose.connection.db.databaseName);

  })
  .catch((error) => {
    console.error("Error connecting to MongoDB:", error);
  });


app.listen(port, () => {
  console.log(`Server running at http://localhost:${port}/`);
});