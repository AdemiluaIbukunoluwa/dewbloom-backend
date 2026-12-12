import assert from "node:assert/strict";
import { once } from "node:events";
import { performance } from "node:perf_hooks";
import test from "node:test";
import mongoose from "mongoose";
import app from "../app.js";
import Ingredient from "../models/ingredients.model.js";
import Order from "../models/orders.model.js";
import Product from "../models/product.model.js";
import User from "../models/user.model.js";
import { signToken } from "../middleware/auth.middleware.js";

process.env.AUTH_SECRET = "test-only-auth-secret";
process.env.SECRET_KEY = "test-only-encryption-secret";
process.env.MONGODB_URI = "mongodb://test.invalid/test";
const originalConnect = mongoose.connect;
mongoose.connect = async () => mongoose;
test.after(() => {
    mongoose.connect = originalConnect;
});

const userId = "507f1f77bcf86cd799439011";
const otherUserId = "507f1f77bcf86cd799439012";
const orderId = "507f1f77bcf86cd799439013";
const ingredientId = "507f1f77bcf86cd799439014";
const ingredient = { _id: ingredientId, name: "Aloe vera", price: 2 };

const replace = (target, key, replacement) => {
    const original = target[key];
    target[key] = replacement;
    return () => {
        target[key] = original;
    };
};

const tokenFor = (id, role = "user") => signToken({ _id: id, role });

test("API functional, security, and response-time smoke checks", async (t) => {
    const server = app.listen(0);
    await once(server, "listening");
    t.after(() => new Promise((resolve, reject) => {
        server.close(error => error ? reject(error) : resolve());
    }));

    const address = server.address();
    const baseUrl = `http://127.0.0.1:${address.port}`;

    await t.test("health endpoint responds successfully", async () => {
        const response = await fetch(`${baseUrl}/api/health`);
        assert.equal(response.status, 200);
        assert.deepEqual(await response.json(), { status: "ok" });
    });

    await t.test("health endpoint handles 20 concurrent requests under two seconds", async () => {
        const startedAt = performance.now();
        const responses = await Promise.all(
            Array.from({ length: 20 }, () => fetch(`${baseUrl}/api/health`))
        );
        const elapsedMs = performance.now() - startedAt;
        assert.ok(responses.every(response => response.status === 200));
        assert.ok(elapsedMs < 2000, `Requests took ${elapsedMs.toFixed(1)} ms`);
    });

    await t.test("protected endpoint requires a valid Bearer token", async () => {
        const missing = await fetch(`${baseUrl}/api/health/auth`);
        const invalid = await fetch(`${baseUrl}/api/health/auth`, {
            headers: { Authorization: "Bearer not-a-valid-token" }
        });
        const wrongScheme = await fetch(`${baseUrl}/api/health/auth`, {
            headers: { Authorization: `Basic ${tokenFor(userId)}` }
        });
        assert.equal(missing.status, 401);
        assert.equal(invalid.status, 401);
        assert.equal(wrongScheme.status, 401);
    });

    await t.test("protected endpoint accepts a valid token", async () => {
        const response = await fetch(`${baseUrl}/api/health/auth`, {
            headers: { Authorization: `Bearer ${tokenFor(userId)}` }
        });
        assert.equal(response.status, 200);
        assert.deepEqual(await response.json(), { status: "ok" });
    });

    await t.test("ingredient list and detail routes work", async (t) => {
        const restoreFind = replace(Ingredient, "find", async query => {
            assert.deepEqual(query, { role: "base" });
            return [ingredient];
        });
        const restoreFindById = replace(Ingredient, "findById", async id => (
            id === ingredientId ? ingredient : null
        ));
        t.after(() => {
            restoreFind();
            restoreFindById();
        });

        const list = await fetch(`${baseUrl}/api/ingredients/fetch/all/base`);
        assert.equal(list.status, 200);
        assert.deepEqual(await list.json(), [ingredient]);

        const detail = await fetch(`${baseUrl}/api/ingredients/info/${ingredientId}`);
        assert.equal(detail.status, 200);
        assert.deepEqual(await detail.json(), ingredient);
    });

    await t.test("malformed and missing ingredient IDs safely return 404", async (t) => {
        let lookupCount = 0;
        const restoreFindById = replace(Ingredient, "findById", async () => {
            lookupCount += 1;
            return null;
        });
        t.after(restoreFindById);

        const malformed = await fetch(`${baseUrl}/api/ingredients/info/not-an-object-id`);
        assert.equal(malformed.status, 404);
        assert.deepEqual(await malformed.json(), { error: "Ingredient not found" });
        assert.equal(lookupCount, 0);

        const missing = await fetch(`${baseUrl}/api/ingredients/info/${ingredientId}`);
        assert.equal(missing.status, 404);
        assert.equal(lookupCount, 1);
    });

    await t.test("signup never grants admin role or returns password data", async (t) => {
        const restoreFindOne = replace(User, "findOne", async () => null);
        const restoreSave = replace(User.prototype, "save", async function () {
            return this;
        });
        t.after(() => {
            restoreFindOne();
            restoreSave();
        });

        const response = await fetch(`${baseUrl}/api/auth/signup`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
                name: "Test User",
                email: "test@example.com",
                password: "example-password",
                phone: "555-0100",
                role: "admin"
            })
        });
        const body = await response.json();
        assert.equal(response.status, 201);
        assert.equal(body.role, "user");
        assert.equal("password" in body, false);
    });

    await t.test("profile changes require ownership and reject privileged fields", async (t) => {
        const restoreUpdate = replace(User, "findByIdAndUpdate", async (id, update) => ({
            _id: id,
            name: update.name,
            email: "test@example.com",
            role: "user",
            password: "stored-hash"
        }));
        t.after(restoreUpdate);

        const noToken = await fetch(`${baseUrl}/api/auth/update/${userId}`, {
            method: "PUT",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ name: "Changed" })
        });
        assert.equal(noToken.status, 401);

        const otherAccount = await fetch(`${baseUrl}/api/auth/update/${otherUserId}`, {
            method: "PUT",
            headers: {
                Authorization: `Bearer ${tokenFor(userId)}`,
                "Content-Type": "application/json"
            },
            body: JSON.stringify({ name: "Changed" })
        });
        assert.equal(otherAccount.status, 403);

        const privilegeChange = await fetch(`${baseUrl}/api/auth/update/${userId}`, {
            method: "PUT",
            headers: {
                Authorization: `Bearer ${tokenFor(userId)}`,
                "Content-Type": "application/json"
            },
            body: JSON.stringify({ role: "admin" })
        });
        assert.equal(privilegeChange.status, 400);

        const update = await fetch(`${baseUrl}/api/auth/update/${userId}`, {
            method: "PUT",
            headers: {
                Authorization: `Bearer ${tokenFor(userId)}`,
                "Content-Type": "application/json"
            },
            body: JSON.stringify({ name: "Changed" })
        });
        const body = await update.json();
        assert.equal(update.status, 200);
        assert.equal(body.name, "Changed");
        assert.equal("password" in body, false);
    });

    await t.test("account read responses include delivery_address", async (t) => {
        const account = {
            _id: userId,
            name: "Test User",
            email: "test@example.com",
            phone: "555-0100",
            delivery_address: "10 Herbal Lane",
            role: "user"
        };
        const restoreFindById = replace(User, "findById", id => ({
            select: async () => {
                assert.equal(id, userId);
                return account;
            }
        }));
        t.after(restoreFindById);

        const headers = { Authorization: `Bearer ${tokenFor(userId)}` };
        const me = await fetch(`${baseUrl}/api/auth/me`, { headers });
        const byId = await fetch(`${baseUrl}/api/auth/getuser?id=${userId}`, { headers });

        assert.equal(me.status, 200);
        assert.equal((await me.json()).user.delivery_address, account.delivery_address);
        assert.equal(byId.status, 200);
        assert.equal((await byId.json()).user.delivery_address, account.delivery_address);
    });

    await t.test("account deletion requires authentication", async () => {
        const response = await fetch(`${baseUrl}/api/auth/${userId}`, {
            method: "DELETE"
        });
        assert.equal(response.status, 401);
    });

    await t.test("order reads require authentication and enforce ownership", async () => {
        const unauthenticated = await fetch(`${baseUrl}/api/orders/${userId}`);
        assert.equal(unauthenticated.status, 401);

        const otherAccount = await fetch(`${baseUrl}/api/orders/${otherUserId}`, {
            headers: { Authorization: `Bearer ${tokenFor(userId)}` }
        });
        assert.equal(otherAccount.status, 403);
    });

    await t.test("only an authenticated admin can update order status", async (t) => {
        const unauthenticated = await fetch(`${baseUrl}/api/orders/${userId}/${orderId}`, {
            method: "PUT",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ newStatus: "shipped" })
        });
        assert.equal(unauthenticated.status, 401);

        const regularUser = await fetch(`${baseUrl}/api/orders/${userId}/${orderId}`, {
            method: "PUT",
            headers: {
                Authorization: `Bearer ${tokenFor(userId)}`,
                "Content-Type": "application/json"
            },
            body: JSON.stringify({ newStatus: "shipped" })
        });
        assert.equal(regularUser.status, 403);

        const restoreFindUser = replace(User, "findById", async id => (
            id === userId ? { role: "admin" } : null
        ));
        const restoreFindOrder = replace(Order, "findById", async () => ({
            _id: orderId,
            status: "processing",
            async save() {
                return this;
            }
        }));
        t.after(() => {
            restoreFindUser();
            restoreFindOrder();
        });

        const admin = await fetch(`${baseUrl}/api/orders/${userId}/${orderId}`, {
            method: "PUT",
            headers: {
                Authorization: `Bearer ${tokenFor(userId, "admin")}`,
                "Content-Type": "application/json"
            },
            body: JSON.stringify({ newStatus: "SHIPPED" })
        });
        assert.equal(admin.status, 200);
        assert.equal((await admin.json()).status, "shipped");
    });

    await t.test("invalid custom product inputs return 400, not a zero price", async () => {
        const response = await fetch(`${baseUrl}/api/custom/calculate-price`, {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ type: "unknown", size: "50" })
        });
        assert.equal(response.status, 400);
        assert.deepEqual(await response.json(), { error: "Invalid product type" });
    });

    await t.test("database failures return a generic server error instead of empty success", async (t) => {
        const restoreFind = replace(Product, "find", async () => {
            throw new Error("private database detail");
        });
        const restoreLog = replace(console, "error", () => {});
        t.after(() => {
            restoreFind();
            restoreLog();
        });

        const response = await fetch(`${baseUrl}/api/products/`);
        assert.equal(response.status, 500);
        assert.deepEqual(await response.json(), { error: "Internal server error" });
    });
});
