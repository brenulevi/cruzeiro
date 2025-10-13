const express = require("express");

const router = express.Router();

const gameController = require("../controllers/gameController");
const { verifyToken } = require("../middlewares/middlewares");
const { uploadGameLogo } = require("../storage");

router.post("/game/create", verifyToken, gameController.createGame);
router.post("/game/:id/logo", verifyToken, uploadGameLogo.single("logo"), gameController.updateGameLogo);
router.get("/games", verifyToken, gameController.getAllGames);
router.get("/game/:id", verifyToken, gameController.getGameById);
router.delete("/game/:id", verifyToken, gameController.deleteGame);

router.get("/genres", verifyToken, gameController.getAllGenres);
router.get("/platforms", verifyToken, gameController.getAllPlatforms);

module.exports = router;