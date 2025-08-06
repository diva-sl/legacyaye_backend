import express from "express";
import { addHiringRequest, changeHiringRequestStatus, deleteHiringRequest, getHiringRequests } from "../controllers/hiringControllers.js";

const router = express.Router();

// Add a hiring request
router.post("/", addHiringRequest);

// Get all hiring requests (Admin)
router.get("/", getHiringRequests);
router.put("/:id/status", changeHiringRequestStatus);

// Delete a hiring request
router.delete("/:id", deleteHiringRequest);
export default router;
