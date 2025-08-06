import express from "express";
import multer from "multer";
import {
  createLead,
  getAllLeads,
  updateLeadStatus,
  updateLeadDetails,
  deleteLead,
  uploadResume,
  downloadResume, // Explicitly include the uploadResume function
} from "../controllers/leadController.js";

const router = express.Router();
const upload = multer({ storage: multer.memoryStorage() }); // Use multer for handling file uploads

// Routes
router.post("/download-resume", downloadResume); // Deletes a specific lead (includes resume cleanup)
router.post("/", createLead); // Creates a lead (includes handling of resume upload)
router.get("/", getAllLeads); // Fetches all leads (with optional signed URLs for resumes)
router.patch("/:id/status", updateLeadStatus); // Updates a specific lead's status
router.put("/:id", updateLeadDetails); // Updates the details of a specific lead
router.delete("/:id", deleteLead); // Deletes a specific lead (includes resume cleanup)


router.post("/upload-resume", upload.single("resume"), uploadResume); // Handles single resume file upload

export default router;
