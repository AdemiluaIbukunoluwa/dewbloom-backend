import express from "express";
import {
    getUserById,
    getUserByEmail,
    createUser,
    updateUser,
    deleteUser,
    authenticateUser
} from "../services/user.service.js";
import { requireAuth, signToken } from "../middleware/auth.middleware.js";

const UserRouter = express.Router();
const PROFILE_FIELDS = ["name", "email", "phone", "delivery_address"];

const publicUser = (user, includeRole = false) => ({
    id: user._id,
    name: user.name,
    email: user.email,
    ...(user.phone !== undefined ? { phone: user.phone } : {}),
    delivery_address: user.delivery_address,
    ...(includeRole ? { role: user.role } : {})
});

const publicUserDocument = user => ({
    _id: user._id,
    name: user.name,
    role: user.role,
    email: user.email,
    phone: user.phone,
    delivery_address: user.delivery_address
});

const canManageUser = (req, res, userId) => {
    if (req.user.role === "admin" || req.user.id === userId) return true;
    res.status(403).json({ message: "You can only manage your own account" });
    return false;
};

const sendError = (res, error) => {
    const statusCode = error.statusCode
        ?? (error.name === "CastError" || error.name === "ValidationError" ? 400 : 500);
    if (statusCode >= 500) console.error(error);
    res.status(statusCode).json({
        message: statusCode >= 500 ? "Internal server error" : error.message
    });
};

UserRouter.get("/getuser", requireAuth, async (req, res) => {
    try {
        const userId = req.query.id;
        const email = req.query.email;
        if (!userId && !email) {
            return res.status(400).json({ message: "Provide an id or email query parameter" });
        }
        if (userId && !canManageUser(req, res, userId)) return;

        const user = userId
            ? await getUserById(userId)
            : await getUserByEmail(email);
        if (!user) return res.status(404).json({ message: "User not found" });
        if (!canManageUser(req, res, user._id.toString())) return;
        res.json({ user: publicUser(user) });
    } catch (error) {
        sendError(res, error);
    }
});

UserRouter.post("/login", async (req, res) => {
    try {
        const { email, password } = req.body;
        const user = await authenticateUser({ email, password });
        res.json({
            user: {
                id: user._id,
                name: user.name,
                role: user.role,
                delivery_address: user.delivery_address
            },
            token: signToken(user)
        });
    } catch (error) {
        sendError(res, error);
    }
});

UserRouter.get("/me", requireAuth, async (req, res) => {
    try {
        const user = await getUserById(req.user.id);
        if (!user) return res.status(404).json({ message: "User not found" });
        res.json({ user: publicUser(user, true) });
    } catch (error) {
        sendError(res, error);
    }
});

UserRouter.post("/signup", async (req, res) => {
    try {
        const { name, email, password, phone, delivery_address } = req.body;
        const user = await createUser({ name, email, password, phone, delivery_address });
        res.status(201).json(publicUserDocument(user));
    } catch (error) {
        sendError(res, error);
    }
});

UserRouter.put("/update/:id", requireAuth, async (req, res) => {
    try {
        const userId = req.params.id;
        if (!canManageUser(req, res, userId)) return;

        const fields = Object.keys(req.body);
        if (fields.length === 0 || fields.some(field => !PROFILE_FIELDS.includes(field))) {
            return res.status(400).json({
                message: `Only these profile fields can be updated: ${PROFILE_FIELDS.join(", ")}`
            });
        }

        const user = await updateUser(userId, req.body);
        if (!user) return res.status(404).json({ message: "User not found" });
        res.json(publicUserDocument(user));
    } catch (error) {
        sendError(res, error);
    }
});

UserRouter.delete("/:id", requireAuth, async (req, res) => {
    try {
        const userId = req.params.id;
        if (!canManageUser(req, res, userId)) return;

        const user = await deleteUser(userId);
        if (!user) return res.status(404).json({ message: "User not found" });
        res.json({ message: "User deleted" });
    } catch (error) {
        sendError(res, error);
    }
});

export default UserRouter;
