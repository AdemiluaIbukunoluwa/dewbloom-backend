import express from "express";
import { getIngredientsByRole, getIngredientInfo } from "../services/ingredient.service.js";

const ingredientRouter = express.Router();

ingredientRouter.get("/fetch/:type/:role", async (req, res) => {
    try {
        const ingredients = await getIngredientsByRole(req.params.type, req.params.role);
        res.send(ingredients);
    } catch (error) {
        res.status(500).send({ error: error.message });
    }
});

ingredientRouter.get("/info/:id", async (req, res) => {
    try {
        const ingredient = await getIngredientInfo(req.params.id);
        if (!ingredient) {
            return res.status(404).send({ error: "Ingredient not found" });
        }
        res.send(ingredient);
    } catch (error) {
        res.status(500).send({ error: error.message });
    }
});

export default ingredientRouter;