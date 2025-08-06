import Student from "../models/userModel.js";
import jwt from "jsonwebtoken";
import bcrypt from "bcrypt";
import axios from "axios";
import nodemailer from "nodemailer";
import  generateToken from "../utils/generateToken.js"
import Cart from "../models/cartModel.js";
const JWT_SECRET = process.env.JWT_SECRET || "your_jwt_secret";


const transporter = nodemailer.createTransport({
  host: 'smtp.hostinger.com',  
  port: 465    , 
  secure: true,  
  auth: {
    user: 'aschandan88@algotradingelite.com',  
    pass: 'Chandu@8861151876', // Your Hostinger email password
  },
  tls: {
    rejectUnauthorized: false,  // Adjust based on your SSL certificate
    minVersion: 'TLSv1.2'  // Force TLS version
  }
}); 
 
 
export const registerStudent = async (req, res) => {
  const { name, email, phone, password } = req.body;

  try {
    // Check if the student already exists
    const existingStudent = await Student.findOne({ email });
    if (existingStudent) return res.status(400).json({ error: "Student already exists" });

    // Create new student
    const hashedPassword = await bcrypt.hash(password, 10);
    const newStudent = await Student.create({ name, email, phone, password: hashedPassword });

    // Generate token
    const token = generateToken(res,newStudent._id);

    res.status(201).json({
      token,
      student: { id: newStudent._id, name, email, phone, role: newStudent.role },
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// **2. Student Login**
export const loginStudent = async (req, res) => {
  const { email, password } = req.body;

  try {
    const student = await Student.findOne({ email });
    if (!student) return res.status(400).json({ error: "Invalid email or password" });

    const isMatch = await bcrypt.compare(password, student.password);
    if (!isMatch) return res.status(400).json({ error: "Invalid email or password" });

    const token = generateToken(res,student._id);

    res.status(200).json({
      token,
      student: { id: student._id, name: student.name, email: student.email, role: student.role },
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// **3. Google Login**
export const googleLogin = async (req, res) => {
  const { tokenId } = req.body;

  try {
    const response = await axios.get(
      `https://oauth2.googleapis.com/tokeninfo?id_token=${tokenId}`
    );
    const { email, name, picture } = response.data;

    let student = await Student.findOne({ email });
    if (!student) {
      student = await Student.create({ name, email, password: "", profileImage: picture });
    }

    const token = generateToken(student);

    res.status(200).json({
      token,
      student: {
        id: student._id,
        name,
        email,
        profileImage: student.profileImage,
        role: student.role,
      },
    });
  } catch (error) {
    res.status(400).json({ error: "Google login failed" });
  }
};

// **4. Logout**
export const logoutStudent = async (req, res) => {
  res.status(200).json({ message: "Logged out successfully" });
};

// **5. Password Reset Request**
export const requestPasswordReset = async (req, res) => {
  const { email } = req.body;
 
  try {
    const student = await Student.findOne({ email });
    if (!student) return res.status(404).json({ error: "Student not found" });

    const resetToken = jwt.sign({ id: student._id }, JWT_SECRET, { expiresIn: "15m" });

    const resetUrl = `http://localhost:5173/forgot-password/${resetToken}`;
    const res1=await transporter.sendMail({
      to: email,
      subject: "Password Reset",
      html: `<p>Click <a href="${resetUrl}">here</a> to reset your password. This link is valid for 15 minutes.</p>`,
    });
    console.log(res1)

    res.status(200).json({ message: "Password reset link sent to email" });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

 
export const getStudentProfile = async (req, res) => {
  try {
    const student = await Student.findById(req.user.id).select("-password").select("enrolledCourses").populate({
      path: "enrolledCourses.course",
      select: "title thumbnail price description lessons", // Populate necessary course fields
      populate: {
        path: "lessons",  
        select: "title duration content",
      },
    });;

    if (!student) {
      return res.status(404).json({
        success: false,
        message: "Student not found",
      });
    }

    const wishlist = await Cart.findOne({ user: req.user.id })
      .populate({
        path: "courses.course",
        select: "title price thumbnail description", 
      })
      .exec();

    const response = {
      ...student.toObject(),  
      cart: wishlist , 
    };

    res.status(200).json({
      success: true,
      message: "Student details fetched successfully",
      data: response,
    });
  } catch (error) {
    console.error("Error fetching student profile:", error);
    res.status(500).json({
      success: false,
      message: "Failed to fetch student details",
      error: error.message,
    });
  }
};

// **8. Get All Students**
export const getAllStudents = async (req, res) => {
  try {
    const students = await Student.find().select("-password");
    res.status(200).json(students);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// **9. Get Student Details by ID**
export const getStudentDetailsById = async (req, res) => {
  try {
    const student = await Student.findById(req.params.id).select("-password");
    if (!student) return res.status(404).json({ error: "Student not found" });

    res.status(200).json(student);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

// **10. Update Student Details**
export const updateStudentDetails = async (req, res) => {
  const { name, email, profileImage, bio } = req.body;

  try {
    const student = await Student.findById(req.params.id);
    if (!student) return res.status(404).json({ error: "Student not found" });

    student.name = name || student.name;
    student.email = email || student.email;
    student.profileImage = profileImage || student.profileImage;
    student.bio = bio || student.bio;

    await student.save();

    res.status(200).json({ message: "Student updated successfully", student });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};


export const forgotPassword = async (req, res) => {
  const { email } = req.body;

  try {
    const student = await Student.findOne({ email });
    if (!student) return res.status(404).json({ error: "Student not found" });

    // Generate a reset token
    const resetToken = jwt.sign({ id: student._id }, JWT_SECRET, { expiresIn: "15m" });

    // Reset URL for the frontend
    const resetUrl = `${process.env.FRONTEND_URL}/reset-password/${resetToken}`;

    // Send email with reset link
    await transporter.sendMail({
      from: process.env.EMAIL_USER,
      to: email,
      subject: "Password Reset Request",
      html: `<p>Hi ${student.name},</p>
             <p>You requested a password reset. Click the link below to reset your password:</p>
             <a href="${resetUrl}">${resetUrl}</a>
             <p>If you did not request this, please ignore this email.</p>`,
    });

    res.status(200).json({ message: "Password reset link sent to email" });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

export const resetPassword = async (req, res) => {
  const { resetToken, newPassword } = req.body;

  try {
    // Verify the token
    const decoded = jwt.verify(resetToken, JWT_SECRET);

    // Find the student by ID
    const student = await Student.findById(decoded.id);
    if (!student) return res.status(404).json({ error: "Invalid token or student not found" });

    // Hash and save the new password
    const hashedPassword = await bcrypt.hash(newPassword, 10);
    student.password = hashedPassword;
    await student.save();

    res.status(200).json({ message: "Password updated successfully" });
  } catch (error) {
    if (error.name === "TokenExpiredError") {
      return res.status(400).json({ error: "Reset token has expired" });
    }
    res.status(500).json({ error: "Invalid or expired reset token" });
  }
};
 