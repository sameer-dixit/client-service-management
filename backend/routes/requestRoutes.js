
const express = require("express");
const router = express.Router();

const {
    createRequest,
    getAllRequests,
    getRequestById,
    updateRequest,
    deleteRequest,
} = require("../controllers/requestController");

const {
    authenticateToken,
    authorizeRoles,
} = require("../middleware/authMiddleware");

// All request routes require login
router.use(authenticateToken);

// Admin and Staff permissions
router.post("/", authorizeRoles("Admin", "Staff"), createRequest);
router.get("/", authorizeRoles("Admin", "Staff"), getAllRequests);
router.get("/:id", authorizeRoles("Admin", "Staff"), getRequestById);
router.put("/:id", authorizeRoles("Admin", "Staff"), updateRequest);

// Only Admin can delete
router.delete("/:id", authorizeRoles("Admin"), deleteRequest);

module.exports = router;
