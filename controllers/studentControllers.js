import Student from "../models/userModel.js";

export const googleLoginOrRegister = async (accessToken, refreshToken, profile, done) => {
  try {
      let student = await Student.findOne({ googleId: profile.id });

      // Register the student if not already present
      if (!student) {
          student = new Student({
              googleId: profile.id,
              name: profile.displayName,
              email: profile.emails[0].value,
              profileImage: profile.photos[0]?.value || null,
              password: "", // Not required for Google Login
              role: "student",
          });
          await student.save();
      }

      return done(null, student); // Pass the student to the next middleware
  } catch (error) {
      console.error("Error during Google Login/Register:", error);
      return done(error, null);
  }
};
 
export const serializeStudent = (student, done) => {
  done(null, student.id);  
};

export const deserializeStudent = async (id, done) => {
  try {
      const student = await Student.findById(id);
      done(null, student);  
  } catch (error) {
      console.error("Error during deserialization:", error);
      done(error, null);
  }
};

export const loginSuccess = (req, res) => {
  if (req.user) {
      res.status(200).json({ message: "Student logged in successfully", student: req.user });
  } else {
      res.status(401).json({ message: "Not authorized" });
  }
};

export const logoutStudent = (req, res, next) => {
  req.logout((err) => {
      if (err) return next(err);
      res.redirect("http://localhost:3001");
  });
};

export const getAllStudents = async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;  
    const limit = parseInt(req.query.limit) || 10;  
    const search = req.query.search || "" ;  

    const query = {
      $or: [
        { name: { $regex: search, $options: "i" } },
        { email: { $regex: search, $options: "i" } },
        { phone: { $regex: search, $options: "i" } },
      ],
    };

    const totalStudents = await Student.countDocuments(query);
    const students = await Student.find(query).select(["email","name","phone"])
      .skip((page - 1) * limit)
      .limit(limit)
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      totalStudents,
      currentPage: page,
      totalPages: Math.ceil(totalStudents / limit),
      students,
    });

  } catch (error) {
    console.error("Error fetching students:", error);
    res.status(500).json({ success: false, message: "Failed to fetch students" });
  }
};

 
export const getStudentById = async (req, res) => {
  try {
    const { id } = req.params;
    const student = await Student.findById(id)
      .populate("enrolledCourses.course", "title")
      .populate("wishlist", "title")
      .populate("certifications.course", "title");

    if (!student) {
      return res.status(404).json({ success: false, message: "Student not found" });
    }

    res.status(200).json({ success: true, student });
  } catch (error) {
    console.error("Error fetching student:", error);
    res.status(500).json({ success: false, message: "Failed to fetch student" });
  }
};
 
export const updateStudent = async (req, res) => {
  try {
  
    const updateData = req.body;

    const updatedStudent = await Student.findByIdAndUpdate(req.user.id, updateData, {
      new: true, // Return the updated document
      runValidators: true, // Validate fields
    });

    if (!updatedStudent) {
      return res.status(404).json({ success: false, message: "Student not found" });
    }

    res.status(200).json({ success: true, student: updatedStudent });
  } catch (error) {
    console.error("Error updating student:", error);
    res.status(500).json({ success: false, message: "Failed to update student" });
  }
};

 
export const deleteStudent = async (req, res) => {
  try {
    const { id } = req.params;

    const deletedStudent = await Student.findByIdAndDelete(id);

    if (!deletedStudent) {
      return res.status(404).json({ success: false, message: "Student not found" });
    }

    res.status(200).json({ success: true, message: "Student deleted successfully" });
  } catch (error) {
    console.error("Error deleting student:", error);
    res.status(500).json({ success: false, message: "Failed to delete student" });
  }
};

 
export const getStudentsByPaymentStatus = async (req, res) => {
  try {
    const { paymentStatus, page = 1, limit = 10 } = req.query;

    
    console.log("Incoming Request:", { paymentStatus, page, limit });

    let query = {};
    if (paymentStatus === "full") {
      query = { "enrolledCourses.payment.isFullyPaid": true };
    } else if (paymentStatus === "partial") {
      query = {
        "enrolledCourses.payment.isFullyPaid": false,
        "enrolledCourses.payment.amountPaid": { $gt: 0 },
      };
    } else if (paymentStatus === "none") {
      query = {
        $or: [
          { "enrolledCourses.payment": { $exists: false } },
          { "enrolledCourses.payment.amountPaid": { $eq: 0 } },
        ],
      };
    }

    // Log the constructed query
    console.log("Constructed Query:", JSON.stringify(query, null, 2));

    // Count documents and log total count
    const totalStudents = await Student.countDocuments(query);
    console.log("Total Students Found:", totalStudents);

    // Fetch students with pagination
    const students = await Student.find(query)
      .populate("enrolledCourses.course", "title")
      .select(["name", "email", "phone", "enrolledCourses"])
      .skip((page - 1) * parseInt(limit))
      .limit(parseInt(limit))
      .sort({ createdAt: -1 });

    // Log fetched students
    console.log("Fetched Students:", students);

    res.status(200).json({
      success: true,
      totalStudents,
      currentPage: parseInt(page),
      totalPages: Math.ceil(totalStudents / limit),
      students,
    });
  } catch (error) {
    // Log the error for debugging
    console.error("Error fetching students by payment status:", error);

    res.status(500).json({
      success: false,
      message: "Failed to fetch students",
      error: error.message,
    });
  }
};


export const getDetailedStudentInfo = async (req, res) => {
  try {
    const { id } = req.params;

    const student = await Student.findById(id)
      .populate("enrolledCourses.course", "title description")
      .populate("wishlist", "title description")
      .populate("certifications.course", "title");

    if (!student) {
      return res.status(404).json({ success: false, message: "Student not found" });
    }

    res.status(200).json({ success: true, student });
  } catch (error) {
    console.error("Error fetching student details:", error);
    res.status(500).json({ success: false, message: "Failed to fetch student details" });
  }
};
export const updatePaymentInfo = async (req, res) => {
  try {
    const { studentId, courseId } = req.params;
    const { amountPaid, totalAmount, isFullyPaid } = req.body;

    const student = await Student.findById(studentId);
    if (!student) {
      return res.status(404).json({ success: false, message: "Student not found" });
    }

    const enrolledCourse = student.enrolledCourses.find(
      (course) => course.course.toString() === courseId
    );

    if (!enrolledCourse) {
      return res.status(404).json({ success: false, message: "Enrolled course not found" });
    }

    enrolledCourse.payment.amountPaid = amountPaid || enrolledCourse.payment.amountPaid;
    enrolledCourse.payment.totalAmount = totalAmount || enrolledCourse.payment.totalAmount;
    enrolledCourse.payment.isFullyPaid = isFullyPaid !== undefined ? isFullyPaid : enrolledCourse.payment.isFullyPaid;

    await student.save();

    res.status(200).json({ success: true, message: "Payment information updated successfully", student });
  } catch (error) {
    console.error("Error updating payment information:", error);
    res.status(500).json({ success: false, message: "Failed to update payment information" });
  }
};
