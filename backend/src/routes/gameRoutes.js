const express = require("express");

const router = express.Router();

const gameController = require("../controllers/gameController");
const { verifyToken, verifyOwner } = require("../middlewares/middlewares");

router.post("/game/create", verifyToken, verifyOwner, gameController.createGame);
router.get("/games", verifyToken, gameController.getAllGames);
router.get("/game/:id", verifyToken, gameController.getGameById);
router.put("/game/:id", verifyToken, verifyOwner, gameController.updateGame);
router.delete("/game/:id", verifyToken, verifyOwner, gameController.deleteGame);

module.exports = router;