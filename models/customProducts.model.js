import mongoose from "mongoose";

const customProductSchema = new mongoose.Schema({
    name: { type: String, required: true },
    ingredients: [{ type: mongoose.Schema.Types.ObjectId, ref: "Ingredient" }],
    size: { type: String, required: true },
    price: { type: Number, required: true },
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true }
});

const CustomProduct = mongoose.model("CustomProduct", customProductSchema);
export default CustomProduct;