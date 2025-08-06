import mongoose from "mongoose";

const leadSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true }, // Mandatory
    email: { type: String,  unique: true, trim: true }, // Mandatory
    mobile: { type: String, required: true, unique: true }, // Mandatory
    state: { type: String, required: true, trim: true }, // Mandatory
    preferredCourse: { type: String, trim: true },  
    education: { type: String, trim: true },  
    reasonForApplying: { type: String, trim: true },  
    howDidYouHearAboutUs: { type: String, trim: true },  
    resume: { type: String, trim: true },  
    scholarshipReason: { type: String, trim: true }, 
    status: {
      type: String,
      enum: ["new", "contacted", "converted", "lost"],
      default: "new",
    },
    createdAt: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

const Lead = mongoose.model("LMSLead", leadSchema);

export default Lead;
