import express from "express";
import {
  getAllStudents,
  getStudentById,
  updateStudent,
  deleteStudent,
  getStudentsByPaymentStatus,
  getDetailedStudentInfo,
  updatePaymentInfo,
  loginSuccess,
  logoutStudent,
} from "../controllers/studentControllers.js";
import { requestPasswordReset, resetPassword } from "../controllers/userController.js";
import { authorizeAdmin, protect, protectStudent } from "../middleware/authMiddleware.js";
import passport from "passport";

const router = express.Router();

// Google OAuth Routes
router.get("/auth/google", passport.authenticate("google", { scope: ["profile", "email"] }));

router.get(
  "/auth/google/callback",
  passport.authenticate("google", {
    successRedirect: "http://localhost:3001/dashboard", // Frontend redirect for success
    failureRedirect: "http://localhost:3001/login", // Frontend redirect for failure
  })
);

router.get("/login/success", loginSuccess); // Check login success
router.get("/logout", logoutStudent); // Logout route

// Student Management Routes
router.get("/", protect, authorizeAdmin, getAllStudents); // Get all students
router.get("/payment-status", protect, authorizeAdmin, getStudentsByPaymentStatus); // Get students by payment status
router.get("/:id", protect, authorizeAdmin, getStudentById); // Get student by ID
router.get("/:id/details", protect, authorizeAdmin, getDetailedStudentInfo); // Get detailed student info
router.put("/update", protectStudent, updateStudent); // Update student details
router.put("/:studentId/courses/:courseId/payment", protect, updatePaymentInfo); // Update payment info
router.delete("/:id", protect, authorizeAdmin, deleteStudent); // Delete student

// Password Management Routes
router.post("/password-reset-request", requestPasswordReset); // Request password reset
router.post("/password-reset", resetPassword); // Reset password

export default router;
