import express from "express";
import { getIngredientsByRole, getIngredientInfo } from "../services/ingredient.service.js";

const ingredientRouter = express.Router();

const sendError = (res, error) => {
    if (error.name === "CastError") {
        return res.status(400).json({ error: "Invalid ingredient ID" });
    }
    console.error(error);
    res.status(500).json({ error: "Internal server error" });
};

ingredientRouter.get("/fetch/:type/:role", async (req, res) => {
    try {
        const ingredients = await getIngredientsByRole(req.params.type, req.params.role);
        res.send(ingredients);
    } catch (error) {
        sendError(res, error);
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
        sendError(res, error);
    }
});

export default ingredientRouter;