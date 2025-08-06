import express from "express";
import {
  getTopRatedReviews,
  addReview,
  editReview,
  deleteReview,
  getReviewsByStudentForCourse,
  filterAndSearchReviewsWithPagination,
  addReviewByAdmin,
  updateReviewByAdmin, // Added for admin
} from "../controllers/reviewController.js";
import { protect, protectStudent, authorizeAdmin } from "../middleware/authMiddleware.js";

const router = express.Router();

router.get("/top-rated/:courseId", getTopRatedReviews);
router.get("/:courseId", protectStudent, getReviewsByStudentForCourse);
router.post("/", protectStudent, addReview);
router.post("/admin", protect, authorizeAdmin,addReviewByAdmin);
router.put("/admin/edit", protect, authorizeAdmin,updateReviewByAdmin);
router.put("/:id", protectStudent, editReview);
router.delete("/:id", protectStudent, deleteReview);
router.get("/admin/filter", protect, authorizeAdmin, filterAndSearchReviewsWithPagination);

export default router;
