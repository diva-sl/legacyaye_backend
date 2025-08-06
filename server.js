import path from 'path';
import express from 'express';
import http from 'http';
import { Server } from 'socket.io';
import dotenv from 'dotenv';
import connectDB from './config/db.js';
import cookieParser from 'cookie-parser';
import { notFound, errorHandler } from './middleware/errorMiddleware.js';
import userRoutes from './routes/userRoutes.js';
import studentRoutes from './routes/studentRoutes.js';
import courseRoutes from './routes/courseRoutes.js';
import categoryRoutes from './routes/categoryRoutes.js';
import cors from 'cors';
import rateLimit from 'express-rate-limit';
import adminRoutes from "./routes/adminRoutes.js";
import wishListRoutes from "./routes/wishListRoutes.js";
import phonepeRoutes from "./routes/phonepayroutes.js";
import passport from "passport";
import session from "express-session";
import "./config/passportConfig.js";
import authRoutes from "./routes/authRoutes.js";
import leadRoutes from "./routes/leadRoutes.js";
import paymentRoutes from './routes/paymentRoutes.js';
import enrolledCourseRoutes from "./routes/enrolledCourses.js";
import reviewRoutes from "./routes/reviewRoutes.js";
import dashboardRoutes from "./routes/dashboardRoutes.js";
import hiringRoutes from "./routes/hireRoutes.js";
import applicationFormRoutes from "./routes/applicationRoutes.js";
import webinarRequestRoutes from "./routes/WebinarRequestRoutes.js";
import bodyParser from 'body-parser';
import { Strategy as GoogleStrategy } from "passport-google-oauth20";
import Student from './models/userModel.js';
import generateToken from './utils/generateToken.js';

dotenv.config();

connectDB();

const app = express();
const server = http.createServer(app);
const io = new Server(server, {
  cors: {
    origin: process.env.ALLOWED_ORIGINS?.split(",") || "*",  
    methods: ["GET", "POST", "PUT", "DELETE"],
    credentials: true,  
  },
});

const port = process.env.PORT || 5000;

// Rate Limiter
const apiLimiter = rateLimit({
  windowMs: parseInt(process.env.RATE_LIMIT_WINDOW_MS) || 15 * 60 * 1000,  
  max: parseInt(process.env.RATE_LIMIT_MAX_REQUESTS) || 100, 
  message: 'Too many requests from this IP, please try again later.',
});

// CORS Configuration
const allowedOrigins = process.env.ALLOWED_ORIGINS?.split(",") || ["http://localhost:5173", 'https://legacyaye.com'];
app.use(cors({
  origin: "*",
  methods: ["GET", "POST", "PUT", "DELETE"],
  credentials: true,  
}));

app.use(express.json());
app.use(bodyParser.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true }));
app.use(cookieParser());
app.use('/api/', apiLimiter);

// Socket.IO Middleware
app.use((req, res, next) => {
  req.io = io;
  next();
});

// Session Configuration
app.use(
  session({
    secret: process.env.SESSION_SECRET || "your_session_secret",
    resave: false,
    saveUninitialized: true
  })
);


app.use(passport.initialize());
app.use(passport.session());
// Google Strategy with Passport
passport.use(
  new GoogleStrategy(
    {
      clientID: process.env.GOOGLE_CLIENT_ID,
      clientSecret: process.env.GOOGLE_CLIENT_SECRET,
      callbackURL: "https://lmslegacy.onrender.com/api/auth/google/callback",
    },
    (accessToken, refreshToken, profile, done) => {
      return done(null, profile);
    }
  )
);

passport.serializeUser((user, done) => done(null, user));
passport.deserializeUser((user, done) => done(null, user));

// Routes
app.use("/api/v1", phonepeRoutes);
app.use("/api/payment", paymentRoutes);
app.use("/api/enrolledCourse", enrolledCourseRoutes);
app.use('/api/user', userRoutes);
app.use('/api/students', studentRoutes);
app.use('/api/courses', courseRoutes);
app.use('/api/categories', categoryRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/cart', wishListRoutes);
app.use('/api/leads', leadRoutes);
app.use('/api/reviews', reviewRoutes);
app.use('/api/dashboard', dashboardRoutes);
app.use('/api/hire', hiringRoutes);
app.use('/api/application', applicationFormRoutes);
app.use('/api/webinar', webinarRequestRoutes);

// Google Auth Route
app.get("/api/auth/google", passport.authenticate("google", { scope: ["profile", "email"] }));

app.get(
  '/api/auth/google/callback',
  passport.authenticate('google', { failureRedirect: '/' }),
  async (req, res) => {
    try {
      const { id, displayName, emails, photos } = req.user;

      // Extract email and profile image
      const email = emails && emails[0]?.value;
      const profileImage = photos && photos[0]?.value;

      if (!email) {
        console.error("Email is missing from the Google profile");
        return res.status(400).send("Email is required");
      }

      console.log("Email:", email);
      console.log("Profile Image:", profileImage);

      // Search for student by email or Google ID
      console.log("Searching for student...");
      let student = await Student.findOne({ $or: [{ email }, { googleId: id }] });

      if (!student) {
        console.log("Student not found. Creating a new record...");
        student = await Student.create({
          googleId: id,
          name: displayName,
          email,
          profileImage,
        });
        console.log("New student created:", student);
      } else {
        console.log("Existing student found:", student);
      }

      // Generate token
      const token = generateToken(res, String(student._id));
      console.log("Generated token:", token);

      // Redirect to profile
      res.redirect(`https://legacyaye.com/student/profile?token=${token}`);
    } catch (error) {
      console.error("Error during registration or login:", error);
      res.status(500).send("Error during registration or login");
    }
  }
);


// Profile Route
app.get("/profile", (req, res) => {
  if (req.user) {
    res.send(`Welcome ${req.user.displayName}`);
  } else {
    res.status(401).send('Not logged in');
  }
});

// Static Files for Production
if (process.env.NODE_ENV === 'production') {
  const __dirname = path.resolve();
  app.use(express.static(path.join(__dirname, '/frontend/dist')));

  app.get('*', (req, res) =>
    res.sendFile(path.resolve(__dirname, 'frontend', 'dist', 'index.html'))
  );
} else {
  app.get('/', (req, res) => {
    res.send('API is running...');
  });
}

// Error Handlers
app.use(notFound);
app.use(errorHandler);

// Socket.IO Events
io.on('connection', (socket) => {
  console.log('New client connected:', socket.id);

  socket.on('message', (data) => {
    console.log('Message received:', data);
    io.emit('message', data); // Broadcast the message to all clients
  });

  socket.on('disconnect', () => {
    console.log('Client disconnected:', socket.id);
  });
});

// Server Listener
server.listen(port, () => console.log(`Server started on port ${port}`));

