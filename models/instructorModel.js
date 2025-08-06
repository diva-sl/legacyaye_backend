import mongoose from 'mongoose';

const instructorSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true }, // Full name of the instructor
    email: { type: String, required: true, unique: true, trim: true }, // Unique email
    password: { type: String, required: true }, // Encrypted password
    bio: { type: String, trim: true }, // Short biography or introduction
    profilePicture: { type: String, default: null }, // URL for the profile picture
    qualifications: [{ type: String }], // Array of qualifications or certifications
    courses: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Course' }], // List of courses created by the instructor
    socialLinks: {
      facebook: { type: String, default: null },
      twitter: { type: String, default: null },
      linkedin: { type: String, default: null },
      youtube: { type: String, default: null },
    }, // Social media links
    ratings: [
      {
        user: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
        rating: { type: Number, min: 1, max: 5 },
        comment: { type: String },
      },
    ], // Ratings given by students
    overallRating: {
      type: Number,
      default: 0,
    }, // Average rating calculated dynamically
    isVerified: { type: Boolean, default: false }, // Whether the instructor is verified by admin
  },
  { timestamps: true }
);

const Instructor = mongoose.model('Instructor', instructorSchema);
export default Instructor;
