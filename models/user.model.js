import mongoose from "mongoose";

const cartItemSchema = new mongoose.Schema({    
    product_id: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Product",
        default: null
    },
    quantity: {
        type: Number,
        default: 1
    }
});

const UserDataSchema = new mongoose.Schema({
    name: {
        type: String,
        required: [true, "Please enter a name"],
    },
    email: {
        type: String,
        required: [true, "Please enter email"]
    },
    password: {
        type: String,
        required: true
    },
    phone : {
        type: String,
        required: [true, "Please enter phone number"]
    },
    delivery_address: {
        type: String,
        required: [true, "Please enter address"]
    },
    cart: {
        // a list of cart items
        type: [cartItemSchema],
    }        
},     {
    timestamps: true
});

const User = mongoose.model("User", UserDataSchema);
export default User;