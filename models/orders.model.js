import mongoose from "mongoose";

// Snapshot of a cart item at checkout, so past orders don't change if prices or names change later.
const orderItemSchema = new mongoose.Schema({
    itemType: {
        type: String,
        enum: ["Product", "CustomProduct"],
        required: true
    },
    item: {
        type: mongoose.Schema.Types.ObjectId,
        refPath: "itemType",
        required: true
    },
    name: { type: String, required: true },
    price: { type: Number, required: true, min: 0 }, // final price per unit
    size: { type: String },                          // CustomProduct only
    ingredients: [{ type: String }],                 // ingredient names
    quantity: { type: Number, required: true, min: 1 }
}, { _id: false });

const OrderSchema = new mongoose.Schema({
    user: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "User",
        required: true
    },
    items: {
        type: [orderItemSchema],
        required: true,
        validate: [(items) => items.length > 0, "An order needs at least one item"]
    },
    total: { type: Number, required: true, min: 0 }, // sum of price x quantity
    stripeSessionId: { type: String, unique: true, sparse: true }, // makes order creation idempotent
    status: {
        type: String,
        enum: ["processing", "shipped", "delivered", "cancelled"],
        default: "processing"
    }
}, {
    timestamps: true
});
const Order = mongoose.model("Order", OrderSchema);
export default Order;