import CustomProduct from "../models/customProducts.model.js";
import { getIngredientPrice } from "./ingredient.service.js";

async function createCustomProduct(data) {
    try {
        const customProduct = new CustomProduct(data);
        return await customProduct.save();
    } catch (error) {
        console.error(error);
    }
}


async function calculateCustomProductPrice(data){
    // expects data to have the following structure:
    // {
    //     type: "moisturiser" | "toner" | "balm",
    //     size: "50" | "100" | "200",
    //     ingredients: [ingredientId1, ingredientId2, ...]
    // }

    try {
        let price = 0;
        const productType = data?.type.toLowerCase()
        // price of tyoe + base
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
        if (BASE_PRICE[productType]) {
            price = BASE_PRICE[productType];
            if(data?.ingredients) {
                // get the price in the ingredient db
                for (const ingredient of data.ingredients) {
                    const ingredientPrice = await getIngredientPrice(ingredient);
                    price += Number(ingredientPrice);
                }
            }
        }
        price = price * (SIZE_PRICE[data?.size] || 1)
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


