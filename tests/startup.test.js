import assert from "node:assert/strict";
import { setImmediate as nextTurn } from "node:timers/promises";
import mongoose from "mongoose";
import test from "node:test";
import app from "../app.js";
import { requireDatabase } from "../middleware/database.middleware.js";
import { startServer } from "../server.js";

test("API waits for a cached MongoDB connection and reports connection failures", async (t) => {
    const originalConnect = mongoose.connect;
    const originalListen = app.listen;
    const originalLog = console.log;
    const originalError = console.error;
    const originalUri = process.env.MONGODB_URI;
    let listenCalled = false;
    let connectCalls = 0;
    let resolveConnection;
    let rejectConnection;

    process.env.MONGODB_URI = "mongodb://test.invalid/test";
    mongoose.connect = async () => {
        connectCalls += 1;
        throw new Error("MongoDB unavailable");
    };
    app.listen = () => {
        listenCalled = true;
        return {};
    };
    console.log = () => {};
    console.error = () => {};

    t.after(() => {
        mongoose.connect = originalConnect;
        app.listen = originalListen;
        console.log = originalLog;
        console.error = originalError;
        if (originalUri === undefined) delete process.env.MONGODB_URI;
        else process.env.MONGODB_URI = originalUri;
    });

    let responseStatus;
    let responseBody;
    let nextCalled = false;
    await requireDatabase({}, {
        status(status) {
            responseStatus = status;
            return this;
        },
        json(body) {
            responseBody = body;
            return this;
        }
    }, () => {
        nextCalled = true;
    });
    assert.equal(responseStatus, 503);
    assert.deepEqual(responseBody, {
        error: "Database unavailable; retry the request shortly"
    });
    assert.equal(nextCalled, false);
    assert.equal(connectCalls, 1);
    await assert.rejects(startServer(), /MongoDB unavailable/);
    assert.equal(listenCalled, false);

    const connection = new Promise((resolve, reject) => {
        resolveConnection = resolve;
        rejectConnection = reject;
    });
    mongoose.connect = async () => {
        connectCalls += 1;
        return connection;
    };

    const startup = startServer();
    await nextTurn();
    assert.equal(listenCalled, false);
    const secondRequest = requireDatabase({}, {
        status() {
            return this;
        },
        json() {
            return this;
        }
    }, () => {});
    await nextTurn();
    assert.equal(connectCalls, 3);

    resolveConnection();
    await startup;
    await secondRequest;
    assert.equal(listenCalled, true);
});
