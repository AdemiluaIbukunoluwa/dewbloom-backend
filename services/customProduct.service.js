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

// Server-side price: (base price of type + ingredient prices) x size multiplier.
// expects { type, size, ingredients: [ingredientId, ...] }
async function computePrice(data) {
    const productType = data?.type?.toLowerCase();
    if (!BASE_PRICE[productType]) throw new Error("Invalid product type");
    if (!SIZE_PRICE[data?.size]) throw new Error("Invalid size");

    let price = BASE_PRICE[productType];
    for (const ingredient of data.ingredients ?? []) {
        price += Number(await getIngredientPrice(ingredient));
    }
    return Math.round(price * SIZE_PRICE[data.size] * 100) / 100;
}

// Any price sent by the client is ignored and recalculated here.
async function createCustomProduct(data) {
    try {
        const price = await computePrice(data);
        const customProduct = new CustomProduct({ ...data, price });
        return await customProduct.save();
    } catch (error) {
        console.error(error);
        throw error;
    }
}

async function calculateCustomProductPrice(data) {
    try {
        const price = await computePrice(data);
        return new Intl.NumberFormat('en-IE', { style: 'currency', currency: 'EUR' }).format(price);
    } catch (error) {
        console.error(error);
        return 0;
    }
}

export {
    createCustomProduct,
    calculateCustomProductPrice
};


