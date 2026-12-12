import mongoose from "mongoose";
import dotenv from "dotenv";
import app from "./app.js";

dotenv.config();
const port = process.env.PORT || 3000;

mongoose
  .connect(process.env.MONGODB_URI)
  .then(() => {
    console.log("Connected to MongoDB: ", mongoose.connection.db.databaseName);

  })
  .catch((error) => {
    console.error("Error connecting to MongoDB:", error);
  });


app.listen(port, () => {
  console.log(`Server running at http://localhost:${port}/`);
});