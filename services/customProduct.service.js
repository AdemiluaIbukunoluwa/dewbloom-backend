import CustomProduct from "../models/customProducts.model.js";
import { getIngredientPrice } from "./ingredient.service.js";

const BASE_PRICE = {
    "moisturiser": 10,
    "toner": 12,
    "balm": 15
};
const SIZE_PRICE = {
    "50": 1,
    "100": 1.5,
    "200": 2.2
};

class CustomProductError extends Error {
    constructor(message) {
        super(message);
        this.statusCode = 400;
    }
}

// Server-side price: (base price of type + ingredient prices) x size multiplier.
// expects { type, size, ingredients: [ingredientId, ...] }
async function computePrice(data) {
    const productType = data?.type?.toLowerCase();
    if (!BASE_PRICE[productType]) throw new CustomProductError("Invalid product type");
    if (!SIZE_PRICE[data?.size]) throw new CustomProductError("Invalid size");
    if (data.ingredients !== undefined && !Array.isArray(data.ingredients)) {
        throw new CustomProductError("Ingredients must be an array");
    }

    let price = BASE_PRICE[productType];
    for (const ingredient of data.ingredients ?? []) {
        price += Number(await getIngredientPrice(ingredient));
    }
    return Math.round(price * SIZE_PRICE[data.size] * 100) / 100;
}

// recalculat the price.
async function createCustomProduct(data) {
    const price = await computePrice(data);
    const customProduct = new CustomProduct({ ...data, price });
    return customProduct.save();
}

async function calculateCustomProductPrice(data) {
    const price = await computePrice(data);
    return new Intl.NumberFormat('en-IE', { style: 'currency', currency: 'EUR' }).format(price);
}

export {
    createCustomProduct,
    calculateCustomProductPrice
};


