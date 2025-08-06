 

export default passport;
import passport from "passport";
import { Strategy as OAuth2Strategy } from "passport-google-oauth2";
import Student from "../models/userModel.js";
import dotenv from 'dotenv';

dotenv.config();
passport.use(
  new OAuth2Strategy(
      {
          clientID: process.env.GOOGLE_CLIENT_ID || "YOUR GOOGLE CLIENTID",
          clientSecret: process.env.GOOGLE_CLIENT_SECRET || "YOUR GOOGLE CLIENTSECRET",
          callbackURL: "/auth/google/callback", 
          scope: ["profile", "email"],  
      },
      async (accessToken, refreshToken, profile, done) => {
          try {
              let student = await Student.findOne({ googleId: profile.id });

              if (!student) {
                  student = new Student({
                      googleId: profile.id,
                      name: profile.displayName,
                      email: profile.emails[0]?.value || "",
                      profileImage: profile.photos[0]?.value || null,
                      password: "",  
                      role: "student",
                  });

                  await student.save();
              }

              return done(null, student);  
          } catch (error) {
              console.error("Error during Google Login/Register:", error);
              return done(error, null);  
          }
      }
  )
);

// Serialize student into session
passport.serializeUser((student, done) => {
  done(null, student.id); // Save student ID in session
});

passport.deserializeUser(async (id, done) => {
  try {
      const student = await Student.findById(id);  
      done(null, student);  
  } catch (error) {
      console.error("Error during deserialization:", error);
      done(error, null);
  }
});

