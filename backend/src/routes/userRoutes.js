const express = require("express");

const router = express.Router();

const userController = require("../controllers/userController");
const { verifyToken } = require("../middlewares/middlewares");

router.post("/user/create", userController.createUser);

router.post("/user/login", userController.loginUser);

router.get("/user/me", verifyToken, userController.getMe);

router.delete("/user/logout", verifyToken, userController.logoutUser);

router.put("/user/:id", verifyToken, userController.editUser);

module.exports = router;
