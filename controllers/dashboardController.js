import Lead from "../models/leadModel.js";
import Payment from "../models/paymentModel.js";
import Student from "../models/userModel.js";
import {Course} from "../models/courseModel.js";

export const getDashboardAnalytics = async (req, res) => {
  try {
    const totalStudents = await Student.countDocuments();

    const totalLeads = await Lead.countDocuments();

    const totalPaymentsData = await Payment.aggregate([
      { $group: { _id: null, totalRevenue: { $sum: "$amount" }, totalPayments: { $sum: 1 } } },
    ]);
    const totalRevenue = totalPaymentsData[0]?.totalRevenue || 0;
    const totalPayments = totalPaymentsData[0]?.totalPayments || 0;

    const leadsByStatus = await Lead.aggregate([
      { $group: { _id: "$status", count: { $sum: 1 } } },
    ]);

    const paymentsByMonth = await Payment.aggregate([
      {
        $group: {
          _id: { $month: "$createdAt" },
          totalRevenue: { $sum: "$amount" },
        },
      },
      { $sort: { "_id": 1 } },
    ]);

    const topPayingStudents = await Payment.aggregate([
      { $group: { _id: "$studentId", totalPaid: { $sum: "$amount" } } },
      { $sort: { totalPaid: -1 } },
      { $limit: 5 },
      {
        $lookup: {
          from: "students",
          localField: "_id",
          foreignField: "_id",
          as: "student",
        },
      },
      { $unwind: "$student" },
      {
        $lookup: {
          from: "leads",
          localField: "_id",
          foreignField: "studentId",
          as: "leads",
        },
      },
      {
        $project: {
          student: { name: 1, email: 1 },
          totalPaid: 1,
          totalLeads: { $size: "$leads" },
        },
      },
    ]);

    // Table for Courses with Enrollment Counts
    const coursesWithEnrollments = await Course.aggregate([
      {
        $lookup: {
          from: "students",
          localField: "_id",
          foreignField: "enrolledCourses.courseId",
          as: "enrollments",
        },
      },
      {
        $project: {
          title: 1,
          enrollmentsCount: { $size: "$enrollments" },
        },
      },
      { $sort: { enrollmentsCount: -1 } },
    ]);

    res.status(200).json({
      success: true,
      data: {
        totalStudents,
        totalLeads,
        totalRevenue,
        totalPayments,
        leadsByStatus,
        paymentsByMonth,
        topPayingStudents,
        coursesWithEnrollments,
      },
    });
  } catch (error) {
    console.error("Error fetching dashboard analytics:", error);
    res.status(500).json({ success: false, message: "Internal server error" });
  }
};
