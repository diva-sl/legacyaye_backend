import express from "express";
import {
  addToCart,
  getCart,
  removeFromCart,
} from "../controllers/cartController.js"; 
import { protectStudent } from "../middleware/authMiddleware.js";
const router = express.Router();

// Add a course to the Cart
router.post("/add", protectStudent, addToCart);

// Get the user's Cart
router.get("/", protectStudent, getCart);

 
router.delete("/remove", protectStudent, removeFromCart);

export default router;
