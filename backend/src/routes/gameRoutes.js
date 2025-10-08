const express = require("express");

const router = express.Router();

const gameController = require("../controllers/gameController");
const { verifyToken } = require("../middlewares/middlewares");

router.post("/game/create", verifyToken, gameController.createGame);
router.get("/games", verifyToken, gameController.getAllGames);
router.get("/game/:id", verifyToken, gameController.getGameById);
router.put("/game/:id", verifyToken, gameController.updateGame);
router.delete("/game/:id", verifyToken, gameController.deleteGame);

router.get("/game/categories", verifyToken, gameController.getAllCategories);

module.exports = router;