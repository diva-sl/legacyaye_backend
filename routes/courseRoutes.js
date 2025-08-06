import express from "express";
import {
  createCourse,
  getCourseById,
  updateCourse,
  updateCurriculum,
  updateRequirements,
  uploadMedia,
  deleteCourse,
  getAllCourses,
  getCoursesByCategory,
} from "../controllers/courseController.js";
import upload from "../middleware/upload.js"; // S3 file upload middleware
import { authorizeAdmin, protect } from "../middleware/authMiddleware.js";
// import { protect, instructorOnly } from "../middleware/authMiddleware.js";

const router = express.Router();

// Create a new course
router.post("/",protect,authorizeAdmin,createCourse);
router.get("/", getAllCourses);

// Get course details by ID
router.get("/:id",   getCourseById);
router.post("/category", getCoursesByCategory);
// Update course details
router.put("/:id",protect,authorizeAdmin, updateCourse);

// Update course curriculum
router.put("/:id/curriculum",protect,authorizeAdmin, updateCurriculum);

// Update course requirements
router.put("/:id/requirements",protect,authorizeAdmin, updateRequirements);

// Upload media (image or video)
router.post("/upload-media",protect,authorizeAdmin, upload.single("file"), uploadMedia);

// Delete a course
router.delete("/:id",protect,authorizeAdmin, deleteCourse);

export default router;
