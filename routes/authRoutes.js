import express from "express";
import passport from "passport";
import jwt from "jsonwebtoken";
import Student from "../models/userModel.js"; // Assuming you have the student model
import generateToken from "../utils/generateToken.js";

const router = express.Router();

// Redirect to Google Login
// router.get(
//   "/google",
//   passport.authenticate("google", { scope: ["profile", "email"] })
// );

// Handle Google Auth Callback for Signup
// router.get(
//   "/google/callback",
//   passport.authenticate("google", {
//     failureRedirect: "/login", // Redirect if authentication fails
//   }),
//   async (req, res) => {
//     const { id, displayName, emails, photos } = req.user; // Extract user details from Google
//     const email = emails[0].value;

//     try {
//       // Check if the user already exists
//       let student = await Student.findOne({ email });

//       if (!student) {
//         // If the user doesn't exist, create a new one
//         student = await Student.create({
//           name: displayName,
//           email,
//           profileImage: photos[0].value,
//           password: "", // Empty password for Google-authenticated users
//         });
//       }

//       // Generate a JWT token
//       const token = generateToken(student._id);

//       // Redirect to the frontend with the token (or send as a response)
//       res.redirect(`http://localhost:5173/dashboard?token=${token}`);
//     } catch (error) {
//       console.error("Error during Google Signup:", error);
//       res.status(500).json({ message: "Google signup failed" });
//     }
//   }
// );
// router.get(
//     "/google/callback",
//     passport.authenticate("google", {
//       failureRedirect: "/login", // Redirect to login page if authentication fails
//     }),
//     async (req, res) => {
//       const student = req.user;
//   console.log(req)
   
//       const token = generateToken(res, student._id);
//   console.log(token)
   
//     }
//   );
  
export default router;
