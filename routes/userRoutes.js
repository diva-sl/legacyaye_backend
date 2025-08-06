import express from "express";
import {
  registerStudent,
  loginStudent,
  googleLogin,
  logoutStudent,
  requestPasswordReset,
  resetPassword,
  getStudentProfile,
  getAllStudents,
  getStudentDetailsById,
  updateStudentDetails,
} from "../controllers/userController.js";
import { protect, protectStudent } from "../middleware/authMiddleware.js"; // Middleware to verify JWT and authenticate

const router = express.Router();

// **1. Register a new student**
router.post("/register", registerStudent);

// **2. Login a student**
router.post("/auth", loginStudent);

// **3. Google Login**
router.post("/google-login", googleLogin);

// **4. Logout a student**
router.post("/logout", logoutStudent);

// **5. Request password reset**
router.post("/password-reset-request", requestPasswordReset);

// **6. Reset password**
router.post("/password-reset", resetPassword);

// **7. Get all students (Admin-only)**
router.get("/", protect, getAllStudents);

// **8. Get student profile (Self)**
router.get("/profile", protectStudent, getStudentProfile);

// **9. Get student details by ID**
router.get("/:id", protect, getStudentDetailsById);

// **10. Update student details**
router.put("/:id", protect, updateStudentDetails);

export default router;
