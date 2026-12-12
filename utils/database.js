import mongoose from "mongoose";

let connectionPromise;

mongoose.connection.on("disconnected", () => {
    connectionPromise = undefined;
});

export function connectToDatabase() {
    const uri = process.env.MONGODB_URI;
    if (!uri) {
        return Promise.reject(new Error("MONGODB_URI is not configured"));
    }

    if (mongoose.connection.readyState === 1) {
        return Promise.resolve(mongoose.connection);
    }
    if (connectionPromise) {
        return connectionPromise;
    }

    connectionPromise = Promise.resolve()
        .then(() => mongoose.connect(uri))
        .then(() => mongoose.connection)
        .catch(error => {
            connectionPromise = undefined;
            throw error;
        });

    return connectionPromise;
}
