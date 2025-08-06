import Payment from "../models/paymentModel.js";
import Student from "../models/userModel.js";
import { checkPaymentStatus, initiatePayment } from "./phonepeController.js";
import mongoose from "mongoose";
 
export const createOrderAndInitiatePayment = async (req, res) => {
    const id = req.user.id; // Assuming authenticated user
    console.log("Request Body:", req.body);
  
    try {
      const { courses, amount, address } = req.body;
  
      // Validate input
      if (!id || !courses || !amount || !address) {
        return res.status(400).json({ success: false, message: "Invalid request data" });
      }
  
      // Validate address fields
      const { street, city, state, postalCode, country } = address;
      if (!street || !city || !state || !postalCode || !country) {
        return res.status(400).json({ success: false, message: "Incomplete address provided" });
      }
  
      // Check if the user exists
      const student = await Student.findById(id);
      if (!student) {
        return res.status(404).json({ success: false, message: "Student not found" });
      }
  
      // Generate a unique transaction ID
      const merchanttxnId = "M" + Date.now();
  
      // Initiate payment via PhonePe
      const initiatePaymentResponse = await initiatePayment({
        user_id: id,
        price: amount,
        phone: student.phone,
        name: student.name,
      });
  
      if (!initiatePaymentResponse.success) {
        return res.status(400).json({
          success: false,
          message: "Failed to initiate payment",
        });
      }
  
      // Save payment details in the database
      const payment = new Payment({
        user: id,
        courses,
        amount,
        txnId: merchanttxnId,
        paymentStatus: "pending",
        paymentMethod: "phonepe",
        address, // Store the address as provided
      });
  
      await payment.save();
  
      return res.status(200).json({
        success: true,
        message: "Payment initiated",
        redirectUrl: initiatePaymentResponse.redirectUrl,
        txnId: merchanttxnId,
      });
    } catch (error) {
      console.error("Error creating order and initiating payment:", error.message);
      return res.status(500).json({ success: false, message: "Internal server error" });
    }
  };

  export const verifyAndEnroll = async (req, res) => {
    try {
      const { txnId } = req.body;
  
      if (!txnId) {
        return res.status(400).json({ success: false, message: "Transaction ID is required" });
      }
  
      const paymentStatusResponse = await checkPaymentStatus(txnId);
      if (!paymentStatusResponse.success) {
        return res.status(400).json({
          success: false,
          message: "Failed to verify payment with PhonePe",
          data: paymentStatusResponse.data,
        });
      }
  
      const payment = await Payment.findOne({ transactionId: txnId });
  
      if (!payment) {
        return res.status(404).json({ success: false, message: "Payment record not found" });
      }
  
      if (payment.paymentStatus === "success") {
        return res.status(200).json({ success: true, message: "Payment already verified" });
      }
  
      payment.paymentStatus = "success";
      await payment.save();
  
      const student = await Student.findById(payment.user);
      if (!student) {
        return res.status(404).json({ success: false, message: "Student not found" });
      }
  
      const enrolledCourses = [];
      for (const courseId of payment.courses) {
        // Avoid duplicate enrollment
        if (!student.enrolledCourses.some((ec) => ec.course.toString() === courseId.toString())) {
          student.enrolledCourses.push({
            course: new mongoose.Types.ObjectId(courseId), // Use 'new' to create ObjectId
            payment: {
              course: new mongoose.Types.ObjectId(courseId), // Use 'new' to create ObjectId
              amountPaid: payment.amount,
              totalAmount: payment.amount,
              isFullyPaid: true,
              paymentDate: new Date(),
            },
          });
          enrolledCourses.push(courseId);
        }
      }
  
      student.cart.courses = student.cart.courses.filter(
        (cartItem) => !enrolledCourses.includes(cartItem.course.toString())
      );
  
      await student.save();
  
      return res.status(200).json({
        success: true,
        message: "Payment verified, courses enrolled successfully, and removed from cart",
        enrolledCourses,
      });
    } catch (error) {
      console.error("Error verifying payment and enrolling:", error.message);
      return res.status(500).json({ success: false, message: "Internal server error" });
    }
  };
  export const getAllPayments = async (req, res) => {
    try {
      const { page = 1, limit = 10, search = "", startDate, endDate } = req.query;
  
      // Base Query Object
      const query = {};
  
      // Search Query
      if (search) {
        query.$or = [
          { transactionId: { $regex: search, $options: "i" } }, // Case-insensitive search
          { "user.name": { $regex: search, $options: "i" } },   // Case-insensitive search
        ];
      }
  
      // Date Range Filter (Skip if null or empty)
      if (startDate && startDate !== "null" && endDate && endDate !== "null") {
        query.paymentDate = {
          $gte: new Date(`${startDate}T00:00:00Z`),
          $lte: new Date(`${endDate}T23:59:59Z`),
        };
      } else if (startDate && startDate !== "null") {
        query.paymentDate = { $gte: new Date(`${startDate}T00:00:00Z`) };
      } else if (endDate && endDate !== "null") {
        query.paymentDate = { $lte: new Date(`${endDate}T23:59:59Z`) };
      }
  
      // Pagination Calculations
      const pageNumber = parseInt(page, 10);
      const pageSize = parseInt(limit, 10);
      const skip = (pageNumber - 1) * pageSize;
  
      // Fetch Payments with Query, Sorting, and Population
      const payments = await Payment.find(query)
        .populate("user", "name email")  // Populates user details
        .populate("courses", "title")    // Populates course titles
        .sort({ createdAt: -1 })         // Sort by creation date, newest first
        .skip(skip)                      // Skip for pagination
        .limit(pageSize);                // Limit for pagination
  
      // Total Payment Count
      const totalPayments = await Payment.countDocuments(query);
  
      // Send Response
      return res.status(200).json({
        success: true,
        message: "Payments fetched successfully",
        data: {
          payments,
          totalPages: Math.ceil(totalPayments / pageSize),
          currentPage: pageNumber,
          totalPayments,
        },
      });
    } catch (error) {
      console.error("Error fetching payments:", error.message);
      return res.status(500).json({
        success: false,
        message: "Internal server error",
      });
    }
  };
  
  export const updatePaymentAndCourseAccess = async (req, res) => {
    try {
      const { paymentId, paymentStatus, amountPaid, revokeAccess } = req.body;
  
    
      if (!paymentId) {
        return res.status(400).json({
          success: false,
          message: "Payment ID is required.",
        });
      }
   
      const payment = await Payment.findById(paymentId);
      if (!payment) {
        return res.status(404).json({
          success: false,
          message: "Payment record not found.",
        });
      }
  
      // Update payment details if provided
      if (paymentStatus) {
        payment.paymentStatus = paymentStatus;
        payment.isFullyPaid = paymentStatus === "success";
      }
  
      if (amountPaid !== undefined) {
        payment.amountPaid = amountPaid;
  
        // Check if payment is now fully paid
        if (payment.amountPaid >= payment.totalAmount) {
          payment.isFullyPaid = true;
          payment.paymentStatus = "success";
        } else if (payment.amountPaid > 0) {
          payment.paymentStatus = "partiallyPaid";
        }
      }
  
      await payment.save();
  
      // Find the associated student
      const student = await Student.findById(payment.user);
      if (!student) {
        return res.status(404).json({
          success: false,
          message: "Associated student not found.",
        });
      }
  
      // Handle course access based on 'revokeAccess' flag
      if (revokeAccess === true) {
        // Revoke access to the courses
        student.enrolledCourses = student.enrolledCourses.filter(
          (enrolledCourse) =>
            !payment.courses.includes(enrolledCourse.course.toString())
        );
  
        await student.save();
        return res.status(200).json({
          success: true,
          message: "Access to courses has been revoked.",
          payment,
        });
      } else if (revokeAccess === false) {
        // Restore access to the courses if necessary
        payment.courses.forEach((courseId) => {
          if (
            !student.enrolledCourses.some(
              (enrolledCourse) =>
                enrolledCourse.course.toString() === courseId.toString()
            )
          ) {
            student.enrolledCourses.push({
              course: courseId,
              payment: {
                amountPaid: payment.amountPaid,
                totalAmount: payment.totalAmount,
                isFullyPaid: payment.isFullyPaid,
                paymentDate: new Date(),
              },
            });
          }
        });
  
        await student.save();
        return res.status(200).json({
          success: true,
          message: "Access to courses has been restored.",
          payment,
        });
      }
  
      return res.status(200).json({
        success: true,
        message: "Payment updated successfully.",
        payment,
      });
    } catch (error) {
      console.error("Error updating payment and course access:", error.message);
      return res.status(500).json({
        success: false,
        message: "Internal server error.",
        error: error.message,
      });
    }
  };


  export const getPaymentDetails = async (req, res) => {
    try {
      const { paymentId } = req.params;
  
      // Validate paymentId
      if (!paymentId) {
        return res.status(400).json({
          success: false,
          message: "Payment ID is required.",
        });
      }
  
      // Find payment by ID and populate user and courses
      const payment = await Payment.findById(paymentId)
        .populate("user", "name email phone")
        .populate("courses", "title description");
  
      if (!payment) {
        return res.status(404).json({
          success: false,
          message: "Payment not found.",
        });
      }
  
      return res.status(200).json({
        success: true,
        message: "Payment details fetched successfully.",
        data: payment,
      });
    } catch (error) {
      console.error("Error fetching payment details:", error.message);
      return res.status(500).json({
        success: false,
        message: "Internal server error.",
      });
    }
  };