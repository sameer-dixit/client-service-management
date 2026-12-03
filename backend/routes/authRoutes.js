
const express = require("express");
const router = express.Router();

const {
    login,
    logout,
    getCurrentUser,
} = require("../controllers/authController");

const {
    authenticateToken,
} = require("../middleware/authMiddleware");

router.post("/login", login);
router.post("/logout", logout);
router.get("/me", authenticateToken, getCurrentUser);

module.exports = router;