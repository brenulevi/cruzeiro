const database = require("../database");
const jwt = require("jsonwebtoken");

async function verifyToken(req, res, next) {
    const { token } = req.cookies;
    if (!token) {
        return res.status(401).json({ error: "Access denied. No token provided." });
    }

    try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        req.user = decoded;
        next();
    } catch (error) {
        res.status(400).json({ error: "Invalid token." });
    }
}

async function verifyOwner(req, res, next) {
    const { id } = req.user;

    try {
        const result = await database.query("SELECT is_owner FROM users WHERE id = $1", [id]);
        if (result.rows.length === 0 || !result.rows[0].is_owner) {
            return res.status(403).json({ error: "Access denied. Owner privileges required." });
        }
    } catch (error) {
        return res.status(500).json({ error: "Internal server error." });
    }

    next();
}

module.exports = { verifyToken, verifyOwner };