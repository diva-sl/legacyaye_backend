import mongoose from "mongoose";

const hireWithUsSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    companyName: { type: String, required: true },
    email: { type: String, required: true },
    phone: { type: String, required: true },
    requirements: { type: String, required: true },
    status: { 
      type: String, 
      enum: ["pending", "in_progress", "completed", "closed"], 
      default: "Pending" 
    },
  },
  { timestamps: true }
);

const HireWithUs = mongoose.model("HireWithUs", hireWithUsSchema);

export default HireWithUs;
