import Product from '../models/product.model.js'

export async function getAllProducts() {
    try {
        return await Product.find()
    } catch (error) {
        console.error(error)
    }
    
}
export const BUILDER_STEPS = {
  moisturiser: [
    { role: "base", label: "Choose a base", min: 1, max: 1 },
    { role: "active", label: "Choose actives", min: 1, max: 2 },
    { role: "scent", label: "Add a scent (optional)", min: 0, max: 1 }
  ],
  toner: [
    { role: "base", label: "Choose a base", min: 1, max: 1 },
    { role: "active", label: "Choose actives", min: 1, max: 2 }
  ],
  balm: [
    { role: "base", label: "Choose a base", min: 1, max: 1 },
    { role: "active", label: "Choose actives", min: 1, max: 2 },
    { role: "scent", label: "Add a scent (optional)", min: 0, max: 1 }
  ]
};

export async function getProductTypes() {
    const PRODUCT_TYPES = await Product.distinct('type')
    return PRODUCT_TYPES
}

export async function getProductStock() {
    return await Product.find({}, "_id name stock").sort({ name: 1 });
}

export async function updateProductStock(productId, stock) {
    if (!Number.isInteger(stock) || stock < 0) {
        throw new Error("Stock must be a whole number greater than or equal to 0");
    }

    const product = await Product.findByIdAndUpdate(
        productId,
        { $set: { stock } },
        { new: true, runValidators: true, projection: "_id name stock" }
    );
    if (!product) {
        throw new Error("Product not found");
    }
    return product;
}

