import mongoose from "mongoose";
import { encrypt, decrypt, hashPassword, verifyPassword } from "../utils/encrypt.js";

// Empty strings are skipped so the "required" validators still reject them.
const encryptField = (value) => (value === "" ? value : encrypt(value));

const decryptField = (value) => {
    if (value === undefined || value === null) return value;
    try {
        return decrypt(value);
    } catch (error) {
        console.warn("Could not decrypt user field:", error.message);
        return null;
    }
};

const cartItemSchema = new mongoose.Schema({    
    productType: {
        type: String,   
        enum: ["Product", "CustomProduct"],
        required: true
    },
    product_id: {
        type: mongoose.Schema.Types.ObjectId,
        refPath: "productType",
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
    role: {
        type: String,
        enum: ["user", "admin"],
        default: "user"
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
        required: [true, "Please enter phone number"],
        set: encryptField,
        get: decryptField
    },
    delivery_address: {
        type: String,
        required: [true, "Please enter address"],
        set: encryptField,
        get: decryptField
    },
    cart: {
        // a list of cart items
        type: [cartItemSchema],
    }        
},     {
    timestamps: true,
    toJSON: { getters: true },
    toObject: { getters: true }
});

UserDataSchema.pre("save", async function () {
    if (this.isModified("password")) {
        this.password = await hashPassword(this.password);
    }
});

UserDataSchema.pre("findOneAndUpdate", async function () {
    const update = this.getUpdate() ?? {};
    const fields = update.$set ?? update;
    if (typeof fields.password === "string") {
        fields.password = await hashPassword(fields.password);
    }
    this.setUpdate(update);
});

UserDataSchema.methods.comparePassword = function (candidatePassword) {
    return verifyPassword(candidatePassword, this.password);
};

const User = mongoose.model("User", UserDataSchema);
export default User;