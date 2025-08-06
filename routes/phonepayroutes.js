import express from "express";
import { initiatePayment, checkPaymentStatus } from "../controllers/phonepeController.js";

const router = express.Router();

// Route to initiate a new payment
router.post("/pay", initiatePayment);

// Route to check payment status
router.get("/status/:txnId", checkPaymentStatus);

export default router;
