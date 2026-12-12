import jwt from "jsonwebtoken";

// sign a token with the id and role of the user, used for authentication and authorization
export const signToken = (user) =>
    jwt.sign({ id: user._id.toString(), role: user.role }, process.env.AUTH_SECRET, { expiresIn: "1h" });

// Rejects the request without a valid "Authorization: Bearer <token>" header.
export const requireAuth = (req, res, next) => {
    const [scheme, token, ...extra] = (req.headers.authorization ?? "").trim().split(/\s+/);
    if (scheme !== "Bearer" || !token || extra.length > 0) {
        return res.status(401).json({ message: "Please log in" });
    }
    try {
        req.user = jwt.verify(token, process.env.AUTH_SECRET);
        next();
    } catch {
        res.status(401).json({ message: "Invalid or expired token" });
    }
};

export const isAdmin = (req, res, next) => {
    if (req.user?.role !== "admin") {
        return res.status(403).json({ message: "Admins only" });
    }
    next();
};
