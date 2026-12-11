import Ingredient from "../models/ingredients.model.js";

export async function getIngredientsByRole(type, role) {
    try {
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
    } catch (error) {
        console.error(error);
    }
}

export async function getIngredientPrice(_id) {
    try {
        const ingredient = await Ingredient.findById(_id);
        return ingredient?.price || 0;
    } catch (error) {
        console.error(error);
    }
}


export async function getIngredientInfo(id) {      
    try {
        const ingredient = await Ingredient.findById(id);
        if (!ingredient) {
            console.error(`Attempt to access ingredient with invalid id ${id}`);
        }
        return ingredient || null;
    } catch (error) {
        console.error(error);
    }
}