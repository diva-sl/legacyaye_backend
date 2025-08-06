import express from "express";
import { createOrderAndInitiatePayment, getAllPayments, getPaymentDetails, updatePaymentAndCourseAccess, verifyAndEnroll } from "../controllers/paymentController.js";
import { authorizeAdmin, protect, protectStudent } from "../middleware/authMiddleware.js";
 

const router = express.Router();
router.post("/initiate",protectStudent, createOrderAndInitiatePayment);
router.post("/verify", verifyAndEnroll);
router.get("/get-all-payments",protect,authorizeAdmin, getAllPayments);
router.put("/update-payment-access", protect, authorizeAdmin, updatePaymentAndCourseAccess);
router.get("/details/:paymentId", protect, authorizeAdmin, getPaymentDetails);
export default router;
