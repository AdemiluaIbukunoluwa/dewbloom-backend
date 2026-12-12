import app from "./app.js";
import { connectToDatabase } from "./utils/database.js";

export async function startServer() {
    await connectToDatabase();
    console.log("Connected to MongoDB");

    const port = process.env.PORT || 3000;
    return app.listen(port, () => {
        console.log(`Server running at http://localhost:${port}/`);
    });
}
