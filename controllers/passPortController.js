import passport from "passport";
import { Strategy as GoogleStrategy } from "passport-google-oauth20";
import Student from "../models/userModel.js";
import dotenv from 'dotenv';

dotenv.config();
 


export default passport;
