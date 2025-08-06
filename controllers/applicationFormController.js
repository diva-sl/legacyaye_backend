import Application from "../models/applicationForm.js";

// Create a new application
export const createApplication = async (req, res) => {
  try {
    const {
      fullName,
      age,
      education,
      location,
      jobPosition,
      resume,
      coverLetter,
      linkedin,
      agreePrivacyPolicy,
    } = req.body;

 
    if (!agreePrivacyPolicy ) {
      return res.status(400).json({
        success: false,
        message: "You must agree to the Privacy Policy and Equal Opportunity Disclaimer.",
      });
    }

    // Create a new application
    const newApplication = await Application.create({
      fullName,
      age,
      qualification:education,
      location,
      jobPosition,
      resume,
      coverLetter,
      linkedin,
      privacyPolicy:agreePrivacyPolicy,
    });

    res.status(201).json({
      success: true,
      message: "Application submitted successfully.",
      data: newApplication,
    });
  } catch (error) {
    console.error("Error creating application:", error);
    res.status(500).json({
      success: false,
      message: "Internal server error.",
    });
  }
};

// List all applications
export const getAllApplications = async (req, res) => {
  try {
    const applications = await Application.find().sort({ createdAt: -1 });
    res.status(200).json({ success: true, data: applications });
  } catch (error) {
    console.error("Error fetching applications:", error);
    res.status(500).json({ success: false, message: "Internal server error." });
  }
};
