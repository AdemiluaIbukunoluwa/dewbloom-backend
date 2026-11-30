import Ingredient from "../models/ingredients.model.js";

export async function getIngredientsByRole(type, role) {
    try {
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
