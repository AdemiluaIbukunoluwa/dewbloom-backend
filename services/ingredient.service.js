import mongoose from "mongoose";
import Ingredient from "../models/ingredients.model.js";

export async function getIngredientsByRole(type, role) {
    if (type === "all") {
        return await Ingredient.find({"role": role})
    }
    if (type === "none") {
        return await Ingredient.find({"role": role, "suitable_for": {$exists: false}})
    }
    if(role === "all") {
        return await Ingredient.find({"suitable_for": type})
    }
    if(role === "none") {
        return await Ingredient.find({"suitable_for": type, "role": {$exists: false}})
    }
    return await Ingredient.find({"suitable_for": type, "role": role })
}

export async function getIngredientPrice(_id) {
    if (!mongoose.isObjectIdOrHexString(_id)) {
        const error = new Error("Invalid ingredient ID");
        error.statusCode = 400;
        throw error;
    }
    const ingredient = await Ingredient.findById(_id);
    if (!ingredient) {
        const error = new Error("Ingredient not found");
        error.statusCode = 400;
        throw error;
    }
    return ingredient.price ?? 0;
}


export async function getIngredientInfo(id) {      
    if (!mongoose.isObjectIdOrHexString(id)) return null;
    return await Ingredient.findById(id);
}