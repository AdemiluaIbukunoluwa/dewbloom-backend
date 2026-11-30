import express from "express";
import { getIngredientsByRole } from "../services/ingredient.service.js";

const ingredientRouter = express.Router();

ingredientRouter.get("/:type/:role", async (req, res) => {
    try {
        const ingredients = await getIngredientsByRole(req.params.type, req.params.role);
        res.send(ingredients);
    } catch (error) {
        res.status(500).send({ error: error.message });
    }
});

export default ingredientRouter;