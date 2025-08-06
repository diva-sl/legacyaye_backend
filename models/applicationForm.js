import mongoose from "mongoose";

const applicationSchema = new mongoose.Schema(
  {
    fullName: {
      type: String,
      required: true,
    },
    age: {
      type: Number,
      required: true,
      min: 18, // Assuming minimum age for application
    },
    qualification: {
      type: String,
      required: true,
    },
    location: {
      type: String,
      required: true,
    },
    jobPosition: {
      type: String,
      required: true,
    },
    resume: {
      type: String, 
      required: true,
    },
    coverLetter: {
      type: String,  
    },
    linkedin: {
      type: String,  
      validate: {
        validator: function (v) {
          return /^(https?:\/\/)?(www\.)?linkedin\.com\/.*$/.test(v);
        },
        message: "Please enter a valid LinkedIn profile URL.",
      },
    },
    privacyPolicy: {
      type: Boolean,
      required: true,
      default: false,
    }
  
  },
  { timestamps: true }  
);
const Application=mongoose.model('Application', applicationSchema)
export  default Application;
