import mongoose from "mongoose";
import Ingredient from "./models/ingredients.model.js";
import ingredientsData from "./sample_data/ingredients.json" with { type: "json" };
import Product from "./models/product.models.js";
import productsData from "./sample_data/products.json" with { type: "json" };
import dotenv from "dotenv";
dotenv.config();

mongoose
  .connect(process.env.MONGODB_URI)
  .then(() => {
    console.log("Connected to MongoDB: ", mongoose.connection.db.databaseName);

  })
  .then(async () => {
    try {
      await Ingredient.deleteMany({});
      await Ingredient.insertMany(ingredientsData);
      console.log("Ingredients data loaded successfully.");
      await Product.deleteMany({});
      await Product.insertMany(productsData);
      console.log("Products data loaded successfully.");
      mongoose.connection.close();
    } catch (error) {
      console.error("Error loading data:", error);
      mongoose.connection.close();
    }
  })
  .catch((error) => {
    console.error("Error connecting to MongoDB:", error);
  });