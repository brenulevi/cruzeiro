const database = require("../database");
const utils = require("../utils");

async function createGame(req, res) {
    const { title, description, status, release_date, categories } = req.body;

    try {
        const existingGame = await database.query(
            "SELECT * FROM games WHERE title = $1",
            [title]
        );

        if (existingGame.rows.length > 0) {
            return res.status(409).json({ error: "Game title already exists" });
        }

        let gameId = -1;
        let isUnique = false;
        while (!isUnique) {
            gameId = utils.generateId();
            const idCheck = await database.query(
                "SELECT * FROM games WHERE id = $1",
                [gameId]
            );
            if (idCheck.rows.length === 0) {
                isUnique = true;
            }
        }

        const gameCreated = await database.query(
            "INSERT INTO games (id, title, description, status, developer, release_date) VALUES ($1, $2, $3, $4, $5, $6) RETURNING *",
            [gameId, title, description, status, req.user.username, release_date]
        );

        categories.forEach(async (category) => {
            await database.query(
                "INSERT INTO game_category_mapping (game_id, category_id) VALUES ($1, $2) RETURNING *",
                [gameCreated.rows[0].id, category]
            );
        });

        return res.status(201).json(gameCreated.rows[0]);

    } catch (error) {
        console.error("Error creating game:", error);
        return res.status(500).json({ error: "Internal server error" });
    }
}

async function getAllGames(req, res) {
    try {
        const result = await database.query(
            `SELECT
                g.id, g.title, g.description, g.status, g.release_date, u.username AS developer
             FROM games g JOIN users u 
             ON g.developer = u.username
             ORDER BY g.id
            `
        );

        const categoriesResult = await database.query(
            `SELECT c.id, c.name, gcm.game_id 
                FROM game_categories c JOIN game_category_mapping gcm
                ON c.id = gcm.category_id
                ORDER BY c.id
                `
        );

        result.rows.forEach(game => {
            game.categories = categoriesResult.rows.filter(category => category.game_id === game.id);
        });

        res.status(200).json(result.rows);
    } catch (error) {
        console.error("Error fetching games:", error);
        res.status(500).json({ error: "Internal server error" });
    }
}

async function getGameById(req, res) {
    const { id } = req.params;

    try {
        const gameFetch = await database.query(
            `SELECT
                g.id, g.title, g.description, g.status, g.release_date, u.username AS developer
             FROM games g JOIN users u 
             ON g.developer = u.username
             WHERE g.id = $1
            `,
            [id]
        );

        if (gameFetch.rows.length === 0) {
            return res.status(404).json({ error: "Game not found" });
        }

        const categoriesFetch = await database.query(
            `SELECT c.id, c.name 
             FROM game_categories c JOIN game_category_mapping gcm
             ON c.id = gcm.category_id
             WHERE gcm.game_id = $1
             ORDER BY c.id
            `,
            [id]
        );
        gameFetch.rows[0].categories = categoriesFetch.rows;

        res.status(200).json(gameFetch.rows[0]);
    } catch (error) {
        console.error("Error fetching game:", error);
        res.status(500).json({ error: "Internal server error" });
    }
}

async function updateGame(req, res) {
    const { id } = req.params;
    let { title, description, status, release_date } = req.body;

    try {
        const game = await database.query(
            "SELECT * FROM games WHERE id = $1",
            [id]
        );

        if (game.rows.length === 0) {
            return res.status(404).json({ error: "Game not found" });
        }

        if (game.rows[0].developer !== req.user.username) {
            return res.status(403).json({ error: "You are not the developer of this game" });
        }

        if (!title) {
            title = game.rows[0].title;
        }
        if (!description) {
            description = game.rows[0].description;
        }
        if (!status) {
            status = game.rows[0].status;
        }
        if (!release_date) {
            release_date = game.rows[0].release_date;
        }

        const result = await database.query(
            `UPDATE games
             SET title = $1, description = $2, status = $3, release_date = $4
             WHERE id = $5
             RETURNING *
            `,
            [title, description, status, release_date, id]
        );

        res.status(200).json(result.rows[0]);
    } catch (error) {
        console.error("Error updating game:", error);
        res.status(500).json({ error: "Internal server error" });
    }
}

async function deleteGame(req, res) {
    const { id } = req.params;

    try {
        const game = await database.query(
            "SELECT * FROM games WHERE id = $1",
            [id]
        );

        if (game.rows.length === 0) {
            return res.status(404).json({ error: "Game not found" });
        }

        if (game.rows[0].developer !== req.user.username) {
            return res.status(403).json({ error: "You are not the developer of this game" });
        }

        await database.query(
            "DELETE FROM games WHERE id = $1",
            [id]
        );

        res.status(200).json({ message: "Game deleted successfully" });
    } catch (error) {
        console.error("Error deleting game:", error);
        res.status(500).json({ error: "Internal server error" });
    }
}

async function getAllCategories(req, res) {
    try {
        const result = await database.query("SELECT * FROM categories");
        res.status(200).json(result.rows);
    } catch (error) {
        console.error("Error fetching categories:", error);
        res.status(500).json({ error: "Internal server error" });
    }
}

module.exports = {
    createGame,
    getAllGames,
    getGameById,
    updateGame,
    deleteGame,

    getAllCategories
};