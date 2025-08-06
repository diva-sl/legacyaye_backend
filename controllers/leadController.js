import Lead from "../models/leadModel.js";
import { PutObjectCommand } from "@aws-sdk/client-s3";
import AWS from "aws-sdk";

// Configure AWS S3
const s3 = new AWS.S3({
  accessKeyId: process.env.AWS_ACCESS_KEY_ID,
  secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY,
  region: process.env.AWS_REGION,
});

// Upload PDF File
export const uploadResume = async (req, res) => {
  try {
    const file = req.file;

    if (!file) {
      return res.status(400).json({ message: "No file provided" });
    }

    // Define the S3 bucket parameters
    const params = {
      Bucket: process.env.S3_BUCKET_NAME, 
      Key: `resumes/${Date.now()}-${file.originalname}`,  
      Body: file.buffer, // File buffer
      ContentType: file.mimetype, // File type
    };

    // Upload the file to S3
    const uploadResult = await s3.upload(params).promise();

    res.status(201).json({
      success: true,
      message: "Resume uploaded successfully",
      url: uploadResult.Location, // URL to access the uploaded file
    });
  } catch (error) {
    console.error("Error uploading resume:", error);
    res.status(500).json({ message: "Failed to upload resume", error: error.message });
  }
};

export const cleanupResume = async (resumeUrl) => {
  try {
    if (!resumeUrl) return;

    const key = resumeUrl.split(".amazonaws.com/")[1]; // Extract S3 key
    await s3
      .deleteObject({
        Bucket: process.env.S3_BUCKET_NAME,
        Key: key,
      })
      .promise();
  } catch (error) {
    console.error("Error deleting resume from S3:", error);
  }
};

export const createLead = async (req, res) => {
  const {
    name,
    email,
    mobile,
    state,
    preferredCourse,
    education,
    reasonForApplying,
    howDidYouHearAboutUs,
    scholarshipReason,
    resume,  
  } = req.body;

  try {
    // Validate required fields
    const requiredFields = { name, mobile,state };
    const missingFields = Object.entries(requiredFields).filter(
      ([key, value]) => !value?.trim()
    );

    if (missingFields.length > 0) {
      return res.status(400).json({
        message: "Missing required fields",
        missingFields: missingFields.map(([key]) => key),
      });
    }

    // Validate mobile number
    if (!/^\d{10}$/.test(mobile)) {
      return res.status(400).json({
        message: "Invalid mobile number. Must be a 10-digit number.",
      });
    }

    // Validate email (optional field)
    if (email && !/\S+@\S+\.\S+/.test(email)) {
      return res.status(400).json({ message: "Invalid email address." });
    }

    // Check for duplicates based on email or mobile (if email exists)
    const duplicateQuery = email
      ? { $or: [{ email }, { mobile }] }
      : { mobile };
    const existingLead = await Lead.findOne(duplicateQuery);

    if (existingLead) {
      return res.status(400).json({
        message: "User with this email or mobile already exists",
      });
    }

    // Create a new lead
    const lead = new Lead({
      name: name?.trim(),
      email: email?.trim() || "", 
      mobile: mobile?.trim(),
      state: state?.trim(),
      preferredCourse: preferredCourse?.trim(),
      education: education?.trim(),
      reasonForApplying: reasonForApplying?.trim() || "", 
      howDidYouHearAboutUs: howDidYouHearAboutUs?.trim() || "", 
      resume: resume?.trim() || "", 
      scholarshipReason: scholarshipReason?.trim() || "", 
    });

    await lead.save();
    res.status(201).json({ message: "Details submitted successfully", lead });
  } catch (error) {
    console.error("Error creating lead:", error);
    res.status(500).json({ message: "Failed to create lead", error: error.message });
  }
};

// Get All Leads with Resumes
export const getAllLeads = async (req, res) => {
  const { status } = req.query;

  try {
    const query = status ? { status } : {};
    const leads = await Lead.find(query);

   
    res.status(200).json({ message: "Leads fetched successfully", leads: leads });
  } catch (error) {
    console.error("Error fetching leads:", error);
    res.status(500).json({ message: "Failed to fetch leads", error: error.message });
  }
};


export const downloadResume=async (req, res) => {
  const { key } = req.body;
console.log(key.split("resumes/")[1])
  try {
    const params = {
      Bucket: process.env.S3_BUCKET_NAME,
      Key: `resumes/${key.split("resumes/")[1]}`,  
    };

    const signedUrl = await s3.getSignedUrlPromise("getObject", params);
console.log(signedUrl)
   
    res.redirect(signedUrl);
  } catch (error) {
    console.error("Error fetching file:", error);
    res.status(500).json({ message: "Failed to fetch the file." });
  }
}
export const updateLeadStatus = async (req, res) => {
  const { id } = req.params;
  const { status } = req.body;

  try {
    const lead = await Lead.findById(id);

    if (!lead) {
      return res.status(404).json({ message: "Lead not found" });
    }

    lead.status = status || lead.status;
    await lead.save();

    res.status(200).json({ message: "Lead status updated successfully", lead });
  } catch (error) {
    res.status(500).json({ message: "Failed to update lead status", error: error.message });
  }
};

// Update Lead Details
export const updateLeadDetails = async (req, res) => {
  const { id } = req.params;
  const updates = req.body;

  try {
    const lead = await Lead.findByIdAndUpdate(id, updates, { new: true });

    if (!lead) {
      return res.status(404).json({ message: "Lead not found" });
    }

    res.status(200).json({ message: "Lead updated successfully", lead });
  } catch (error) {
    res.status(500).json({ message: "Failed to update lead details", error: error.message });
  }
};

// Delete Lead
export const deleteLead = async (req, res) => {
  const { id } = req.params;

  try {
    const lead = await Lead.findByIdAndDelete(id);

    if (!lead) {
      return res.status(404).json({ message: "Lead not found" });
    }

    // Delete resume from S3 if exists
    if (lead.resume) {
      await cleanupResume(lead.resume);
    }

    res.status(200).json({ message: "Lead deleted successfully" });
  } catch (error) {
    console.error("Error deleting lead:", error);
    res.status(500).json({ message: "Failed to delete lead", error: error.message });
  }
};
