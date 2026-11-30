import mongoose from "mongoose";

const IngredientSchema = new mongoose.Schema({
    name: {
        type: String,
        required: [true, "Please enter ingredient name"]
    },
    tags: {
        type: [String],
        required: [true, "Please enter ingredient tags"]
    },
    key_compounds: {
        type: [String],
        required: [true, "Please enter key compounds"]
    },
    benefits: {
        type: [String],
        required: [true, "Please enter benefits"]
    },
    precautions: {
        type: [String],
        required: [true, "Please enter precautions"]
    },
    role: {
        type: [String],
        required: [true, "Please enter ingredient role"]
    },
    avoid_with: {
        type: [String],
        required: [true, "Please enter ingredients to avoid with"]
    },
    suitable_for: {
        type: [String],
        required: [true, "Please enter suitable uses for this ingredient"]
    },
    price: {
        type: mongoose.Schema.Types.Decimal128,
        default: 0.0
    }

}, {
    timestamps: true
});

const Ingredient = mongoose.model("Ingredient", IngredientSchema);
export default Ingredient;