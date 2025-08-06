import mongoose from 'mongoose';

const paymentSchema = new mongoose.Schema({
  course: { type: mongoose.Schema.Types.ObjectId, ref: 'Course', required: true },  
  amountPaid: { type: Number, required: true },  
  totalAmount: { type: Number, required: true }, 
  isFullyPaid: { type: Boolean, default: false },  
  paymentDate: { type: Date, default: Date.now }  
});


const enrolledCourseSchema = new mongoose.Schema({
  course: { type: mongoose.Schema.Types.ObjectId, ref: "Course", required: true },
  progress: { type: Number, default: 0 },
  completedLessons: [{ type: mongoose.Schema.Types.ObjectId, ref: "Lesson" }],
  status: {
    type: String,
    enum: ["enrolled", "in-progress", "completed"],
    default: "enrolled",
  },
  payment: {
    amountPaid: { type: Number, default: 0 },
    totalAmount: { type: Number, required: true },
    isFullyPaid: { type: Boolean, default: false },
    paymentDate: { type: Date, default: Date.now },
  },
  enrolledDate: { type: Date, default: Date.now },
  lastAccessed: { type: Date, default: Date.now },
});

const studentSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    googleId: { type: String, required: false },
    email: { type: String, required: true, unique: true, trim: true },
    phone: { type: String, required: false, unique: true },
    password: { type: String, required: false },
    profileImage: { type: String, default: null },
    role: { type: String, enum: ["student"], default: "student" },
    enrolledCourses: [enrolledCourseSchema],
    wishlist: [{ type: mongoose.Schema.Types.ObjectId, ref: "Course" }],
    certifications: [
      {
        course: { type: mongoose.Schema.Types.ObjectId, ref: "Course" },
        issuedAt: { type: Date, default: Date.now },
      },
    ],
    bio: { type: String, trim: true },
    address: {
      street: { type: String, trim: true },
      city: { type: String, trim: true },
      state: { type: String, trim: true },
      postalCode: { type: String, trim: true },
      country: { type: String, trim: true },
    },
    dob: { type: Date },
    education: [
      {
        degree: { type: String, trim: true },
        institution: { type: String, trim: true },
        yearOfCompletion: { type: Number },
      },
    ],
  },
  { timestamps: true }
);

 


const Student = mongoose.model('Student', studentSchema);
export default Student;
