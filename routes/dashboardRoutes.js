import express from "express";
import { getDashboardAnalytics } from "../controllers/dashboardController.js";
import { protect, authorizeAdmin } from "../middleware/authMiddleware.js";

const router = express.Router();

router.get("/analytics", protect, authorizeAdmin, getDashboardAnalytics);

export default router;
