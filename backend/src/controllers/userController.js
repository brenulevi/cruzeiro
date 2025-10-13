const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");

const database = require("../database");
const utils = require("../utils");

async function createUser(req, res) {
    const { username, email, password } = req.body;
    
    try {
        const existingUser = await database.query(
            "SELECT * FROM users WHERE email = $1",
            [email]
        );
        
        if (existingUser.rows.length > 0) {
            return res.status(409).json({ error: "Email already in use" });
        }

        const hashedPassword = bcrypt.hashSync(password, 10);

        let userId = -1;
        let isUnique = false;
        while (!isUnique) {
            userId = utils.generateId();
            const idCheck = await database.query(
                "SELECT * FROM users WHERE id = $1",
                [userId]
            );
            if (idCheck.rows.length === 0) {
                isUnique = true;
            }
        }

        const result = await database.query(
            "INSERT INTO users (id, username, email, password) VALUES ($1, $2, $3, $4) RETURNING id, username, email",
            [userId, username, email, hashedPassword]
        );
        res.status(201).json(result.rows[0]);
    } catch (error) {
        console.error("Error creating user:", error);
        res.status(500).json({ error: "Internal server error" });
    }
}

async function loginUser(req, res) {
    const { email, password } = req.body;

    try {
        const result = await database.query(
            "SELECT id, username, password FROM users WHERE email = $1",
            [email]
        );
        
        if (result.rows.length === 0) {
            return res.status(401).json({ error: "Invalid email or password" });
        }

        const user = result.rows[0];
        const passwordMatch = bcrypt.compareSync(password, user.password);

        if (!passwordMatch) {
            return res.status(401).json({ error: "Invalid email or password" });
        }

        const token = jwt.sign({ id: user.id, username: user.username }, process.env.JWT_SECRET, { expiresIn: "1h" });

        res.cookie("token", token, { httpOnly: true });
        res.status(200).json({ message: "Login successful" });

    } catch (error) {
        console.error("Error logging in user:", error);
        res.status(500).json({ error: "Internal server error" });
    }
}

async function getMe(req, res) {
    const userId = req.user.id;

    try {
        const result = await database.query(
            "SELECT id, username, email FROM users WHERE id = $1",
            [userId]
        );
        if (result.rows.length === 0) {
            return res.status(404).json({ error: "User not found" });
        }

        const gamesResult = await database.query(
            "SELECT * FROM games WHERE developer = $1",
            [result.rows[0].username]
        );
        result.rows[0].games = gamesResult.rows;

        const genresResult = await database.query(
            `SELECT genres.id, genres.name, game_genre.game_id
             FROM genres
             JOIN game_genre ON genres.id = game_genre.genre_id
             WHERE game_genre.game_id IN (SELECT id FROM games WHERE developer = $1)`,
            [result.rows[0].username]
        );

        const platformsResult = await database.query(
            `SELECT platforms.id, platforms.name, game_platform.game_id
            FROM game_platform
            JOIN platforms ON game_platform.platform_id = platforms.id
            WHERE game_id IN (SELECT id FROM games WHERE developer = $1)`,
            [result.rows[0].username]
        );

        gamesResult.rows.forEach(game => {
            game.genres = genresResult.rows.filter(genre => genre.game_id === game.id);
            game.platforms = platformsResult.rows.filter(platform => platform.game_id === game.id);

            game.genres.forEach(genre => delete genre.game_id);
            game.platforms.forEach(platform => delete platform.game_id);
        });

        res.status(200).json(result.rows[0]);
        
    } catch (error) {
        console.error("Error fetching user data:", error);
        res.status(500).json({ error: "Internal server error" });
    }
}

async function logoutUser(req, res) {
    res.clearCookie("token");
    res.status(200).json({ message: "Logout successful" });
}

async function editUser(req, res) {
    const { id } = req.params;
    let { username, email } = req.body;

    if (req.user.id !== parseInt(id)) {
        return res.status(403).json({ error: "Forbidden" });
    }

    if( !username && !email) {
        return res.status(400).json({ error: "At least one field (username or email) is required to update" });
    }

    try {
        const currentUser = await database.query(
            "SELECT * FROM users WHERE id = $1",
            [id]
        );

        if (currentUser.rows.length === 0) {
            return res.status(404).json({ error: "User not found" });
        }

        if (!username) {
            username = currentUser.rows[0].username;
        }
        if (!email) {
            email = currentUser.rows[0].email;
        }

        const result = await database.query(
            "UPDATE users SET username = $1, email = $2 WHERE id = $3 RETURNING id, username, email",
            [username, email, id]
        );

        if (result.rows.length === 0) {
            return res.status(404).json({ error: "User not found" });
        }

        res.status(200).json(result.rows[0]);
    } catch (error) {
        console.error("Error updating user:", error);
        res.status(500).json({ error: "Internal server error" });
    }
}

module.exports = {
    createUser,
    loginUser,
    getMe,
    logoutUser,
    editUser
};