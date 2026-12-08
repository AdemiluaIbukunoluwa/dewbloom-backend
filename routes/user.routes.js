import express from "express";
import { getUserById, getUserByEmail, createUser, updateUser, deleteUser, authenticateUser } from "../services/user.service.js";
import { requireAuth, signToken } from "../middleware/auth.middleware.js";

const UserRouter = express.Router();


UserRouter.get("/getuser", requireAuth, async (req, res) => {
    try {
        const userId = req.query.id;
        const email = req.query.email;
        let user;
        if (userId) {
            user = await getUserById(userId);
        } else if (email) {
            user = await getUserByEmail(email);
        }
        if (user && req.user.role !== "admin" && user._id.toString() !== req.user.id) {
            return res.status(403).json({ message: "You can only view your own account" });
        }
        res.json({ user:  {
            id: user._id,
            name: user.name,
            email: user.email,
            phone: user.phone
         } });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

UserRouter.post("/login", async (req, res) => {
    try {
        const { email, password } = req.body;
        const user = await authenticateUser({ email, password });
        res.json({ user: {
            id: user._id,
            name: user.name,
            role: user.role
        }, token: signToken(user) });
    } catch (error) {
        res.status(error.statusCode ?? 500).json({ message: error.message });
        console.error("Error logging in user:", error);     
    }
});

UserRouter.get("/me", requireAuth, async (req, res) => {
    try {
        const user = await getUserById(req.user.id);
        res.json({ user: {
            id: user._id,
            name: user.name,
            email: user.email,
            role: user.role
        } });
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

UserRouter.post("/signup", async (req, res) => {
    try {
        const user = await createUser(req.body);
        res.status(201).json(user);
        console.log("User created:", user.name); 
    } catch (error) {
        res.status(500).json({ message: error.message });
        console.log("Error creating user:", error);         
    }
});

UserRouter.put("/update/:id", async (req, res) => {
    try {
        const userId = req.params.id;
        const user = await updateUser(userId, req.body);
        res.json(user);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

UserRouter.delete("/:id", async (req, res) => {
    try {
        const userId = req.params.id;
        const result = await deleteUser(userId);
        res.json(result);
    } catch (error) {
        res.status(500).json({ message: error.message });
    }
});

export default UserRouter;