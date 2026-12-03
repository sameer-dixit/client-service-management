
const express = require("express");
const router = express.Router();

const {
    getDashboardStats,
} = require("../controllers/dashboardController");

const {
    authenticateToken,
    authorizeRoles,
} = require("../middleware/authMiddleware");

// Both Admin and Staff can access dashboard
router.get(
    "/",
    authenticateToken,
    authorizeRoles("Admin", "Staff"),
    getDashboardStats
);

module.exports = router;
