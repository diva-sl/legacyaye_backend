import mongoose from 'mongoose';

const lectureSchema = new mongoose.Schema({
  title: { type: String, required: true }, // Title of the lecture
  description: { type: String }, // Optional description
  videoUrl: { type: String, required: true }, // URL for the video
  duration: { type: Number, required: true }, // Duration in minutes (required)
  materials: [{ type: String }], // URLs for additional materials
  requiresEnrollment: { type: Boolean, default: true }, // Whether the lecture requires enrollment to access
});

const sectionSchema = new mongoose.Schema({
  title: { type: String, required: true },
  lectures: [lectureSchema], // Array of lectures
});

const courseSchema = new mongoose.Schema(
  {
    title: { type: String, required: true }, // Course Name
    caption: { type: String }, // Brief course description or tagline
    description: { type: String, required: true }, // Detailed overview of the course
    category: { type: mongoose.Schema.Types.ObjectId, ref: 'Category', required: true },
    level: { 
      type: String, 
      enum: ['beginner', 'intermediate', 'advanced', 'expert'], 
      required: true 
    },  
    price: { type: Number, required: true }, // Original Price
    offerPrice: { type: Number }, // Discounted or promotional price
    thumbnail: { type: String }, // Thumbnail or image URL
    duration: { type: String }, // Course Duration (e.g., hours, days, weeks)
    lessons: { type: Number, default: 0 }, // Total number of lessons
    certifications: { type: Boolean, default: false }, // Whether certifications are provided
    graduation: { type: Number, default: 0 }, // Percentage required for graduation
    sections: [sectionSchema], // Course Curriculum (Topics and Sub-topics)
    requirements: [{ type: String }], // Prerequisites or tools required
    materialsIncluded: [{ type: String }], // Learning materials included
    toolsAndSoftware: [{ type: String }], // Tools & software required for the course
    benefits: [{ type: String }], // Benefits obtained from completing the course
    tags: [{ type: String }], // Keywords for the course (topics, industry, skills, etc.)
    studentsEnrolled: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }], // Enrolled students
    whatYouWillLearn: [{ type: String }], // Key skills and knowledge the student will acquire
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true }, // Instructor or course creator
  },
  { timestamps: true }
);

const Course = mongoose.model('Course', courseSchema);
const Lecture = mongoose.model('Lecture', lectureSchema);

export { Course, Lecture };
