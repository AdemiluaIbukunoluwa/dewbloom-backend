import Product from '../models/product.models.js'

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

