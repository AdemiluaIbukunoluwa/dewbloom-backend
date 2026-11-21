const mongoose = require("mongoose");

const IngredientSchema = new mongoose.Schema({
    name: {
        type: String,
        required: [true, "Please enter ingredient name"]
    },
    tags: {
        type: [String],
        required: [true, "Please enter ingredient tags"]
    }
}, {
    timestamps: true
});

const Ingredient = mongoose.model("Ingredient", IngredientSchema);
module.exports = Ingredient;