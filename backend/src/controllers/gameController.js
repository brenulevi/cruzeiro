const database = require("../database");
const utils = require("../utils");

const path = require("path");

async function createGame(req, res) {
    const { title, description, status, release_date, genres, platforms } = req.body;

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
            [gameId, title, description ? description : null, status, req.user.username, release_date]
        );

        genres.forEach(async (genre) => {
            await database.query(
                "INSERT INTO game_genre (game_id, genre_id) VALUES ($1, $2) RETURNING *",
                [gameId, genre]
            );
        });

        platforms.forEach(async (platform) => {
            await database.query(
                "INSERT INTO game_platform (game_id, platform_id) VALUES ($1, $2) RETURNING *",
                [gameId, platform]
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
                g.id, g.title, g.description, g.status, g.release_date, u.username AS developer, logo_url
             FROM games g JOIN users u 
             ON g.developer = u.username
             ORDER BY g.id
            `
        );

        const genreResult = await database.query(
            `SELECT g.id, g.name, gg.game_id
                FROM genres g JOIN game_genre gg
                ON g.id = gg.genre_id
                ORDER BY g.id
                `
        );

        const platformResult = await database.query(
            `SELECT p.id, p.name, gp.game_id
                FROM platforms p JOIN game_platform gp
                ON p.id = gp.platform_id
                ORDER BY p.id
                `
        );

        result.rows.forEach(game => {
            game.genres = genreResult.rows.filter(genre => genre.game_id === game.id);
            game.platforms = platformResult.rows.filter(platform => platform.game_id === game.id);

            // Remove game_id from genres and platforms
            game.genres.forEach(genre => delete genre.game_id);
            game.platforms.forEach(platform => delete platform.game_id);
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
                g.id, g.title, g.description, g.status, g.release_date, u.username AS developer, logo_url
             FROM games g JOIN users u 
             ON g.developer = u.username
             WHERE g.id = $1
            `,
            [id]
        );

        if (gameFetch.rows.length === 0) {
            return res.status(404).json({ error: "Game not found" });
        }

        const genresFetch = await database.query(
            `SELECT c.id, c.name 
             FROM game_genre c JOIN game_genre gg
             ON c.id = gg.genre_id
             WHERE gg.game_id = $1
             ORDER BY c.id
            `,
            [id]
        );
        gameFetch.rows[0].genres = genresFetch.rows;

        const platformsFetch = await database.query(
            `SELECT p.id, p.name
                FROM game_platform p JOIN game_platform gp
                ON p.id = gp.platform_id
                WHERE gp.game_id = $1
                ORDER BY p.id
            `,
            [id]
        );
        gameFetch.rows[0].platforms = platformsFetch.rows;

        res.status(200).json(gameFetch.rows[0]);
    } catch (error) {
        console.error("Error fetching game:", error);
        res.status(500).json({ error: "Internal server error" });
    }
}

async function updateGameLogo(req, res) {
    const { id } = req.params;
    
    if (!req.file) {
        return res.status(400).json({ error: "Game logo is required" });
    }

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

        const logoPath = path.join("uploads", "games", id, "logo.png").split(path.sep).join("/");

        await database.query(
            "UPDATE games SET logo_url = $1 WHERE id = $2",
            [logoPath, id]
        );

        res.status(200).json({ message: "Game logo updated successfully" });
    } catch (error) {
        console.error("Error updating game logo:", error);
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
            "DELETE FROM game_genre WHERE game_id = $1",
            [id]
        );

        await database.query(
            "DELETE FROM game_platform WHERE game_id = $1",
            [id]
        );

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

async function getAllGenres(req, res) {
    try {
        const result = await database.query("SELECT * FROM genres");
        res.status(200).json(result.rows);
    } catch (error) {
        console.error("Error fetching genres:", error);
        res.status(500).json({ error: "Internal server error" });
    }
}

async function getAllPlatforms(req, res) {
    try {
        const result = await database.query("SELECT * FROM platforms");
        res.status(200).json(result.rows);
    } catch (error) {
        console.error("Error fetching platforms:", error);
        res.status(500).json({ error: "Internal server error" });
    }
}

module.exports = {
    createGame,
    getAllGames,
    getGameById,
    updateGameLogo,
    deleteGame,

    getAllGenres,
    getAllPlatforms
};