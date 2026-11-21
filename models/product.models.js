import mongoose from "mongoose";

const ProductSchema = new mongoose.Schema({
    name: {
        type: String,
        required: [true, "Please enter product name"]
    },
    description: {
        type: String,
        required: [true, "Please enter product description"]
    },
    price: {
        type: Number,
        required: [true, "Please enter product price"]
    },
    stock: {
        type: Number,
        required: [true, "Please enter product stock"]
    },
    image_link: {
        type: String,   
        required: [true, "Please enter product image"]
    },
    tags: {
        type: [String],
        required: [true, "Please enter product tags"]
    },
    type: {
        type: String,
        required: [true, "Please enter product type"]
    },
    ingredients: {
        type: [String],
        required: [true, "Please enter product ingredients"]
    }
}, {
    timestamps: true
});

const Product = mongoose.model("Product", ProductSchema);
export default Product;