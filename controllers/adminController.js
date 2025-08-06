import Admin from '../models/adminModel.js';
import jwt from 'jsonwebtoken';
import bcrypt from 'bcrypt';
import dotenv from 'dotenv';
import  generateToken from "../utils/generateToken.js"
dotenv.config();
const JWT_SECRET = process.env.JWT_SECRET || 'your_jwt_secret'; // JWT Secret

 

// **1. Admin Login**
export const loginAdmin = async (req, res) => {
  const { email, password } = req.body;

  try {
    // Check if admin exists
    const admin = await Admin.findOne({ email });
    if (!admin) {
      return res.status(400).json({ error: 'Invalid email or password' });
    }

    // Check password
    const isPasswordMatch = await bcrypt.compare(password, admin.password);
    if (!isPasswordMatch) {
      return res.status(400).json({ error: 'Invalid email or password' });
    }

    // Generate JWT
    const token = generateToken(res,admin._id);

    // Return response
    res.status(200).json({
      success: true,
      message: 'Admin logged in successfully',
      token,
      admin: {
        id: admin._id,
        name: admin.name,
        email: admin.email,
        role: admin.role,
      },
    });
  } catch (error) {
    console.error('Admin Login Error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

// **2. Admin Logout**
export const logoutAdmin = (req, res) => {
  try {
    // Invalidate the token (usually handled client-side by removing the token)
    res.status(200).json({
      success: true,
      message: 'Admin logged out successfully',
    });
  } catch (error) {
    console.error('Admin Logout Error:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};

const createAdmin = async () => {
  const admin = await Admin.create({
    name: 'Admin User',
    email: 'support@legacyaye.com',
    password: 'support@123',
    role: 'superadmin',
  });

  console.log('Admin Created:', admin);
};

// export default createAdmin();
