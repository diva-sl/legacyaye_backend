import express from "express";
import { getEnrolledCourseById } from "../controllers/enrolledCourseController.js";
import { getLessonVideo } from "../controllers/lessonController.js";
import {  protectStudent } from "../middleware/authMiddleware.js";
 

const router = express.Router();

 
router.get("/:id",protectStudent, getEnrolledCourseById);
 router.get("/lesson/:lessonId",protectStudent,getLessonVideo)

export default router;