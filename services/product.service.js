import Product from '../models/product.models.js'

export async function getAllProducts() {
    try {
        return await Product.find()
    } catch (error) {
        console.error(error)
    }
    
}