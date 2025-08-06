import HireWithUs from "../models/hiremodel.js";

// Add a hiring request
export const addHiringRequest = async (req, res) => {
    try {
      const { name, companyName, email, phone, requirements } = req.body;
  
      // Check for duplicate email or phone
      const existingRequest = await HireWithUs.findOne({
        $or: [{ email }, { phone }],
      });
  
      if (existingRequest) {
        return res
          .status(400)
          .json({ success: false, message: "Email or phone already exists." });
      }
  
      // Create a new hiring request
      const newRequest = await HireWithUs.create({
        name,
        companyName,
        email,
        phone,
        requirements,
      });
  
      res
        .status(201)
        .json({
          success: true,
          message: "Request submitted successfully",
          data: newRequest,
        });
    } catch (error) {
      console.error("Error adding hiring request:", error);
      res
        .status(500)
        .json({ success: false, message: "Internal server error" });
    }
  };
  


export const getHiringRequests = async (req, res) => {
  try {
    const requests = await HireWithUs.find().sort({ createdAt: -1 });
    res.status(200).json({ success: true, data: requests });
  } catch (error) {
    console.error("Error fetching hiring requests:", error);
    res.status(500).json({ success: false, message: "Internal server error" });
  }
};


export const changeHiringRequestStatus = async (req, res) => {
    try {
      const { id } = req.params;  
      const { status } = req.body;   
  
      // Validate status
      if (!["pending", "in_progress", "completed", "closed"].includes(status)) {
        return res.status(400).json({ success: false, message: "Invalid status." });
      }
  
      // Update the status
      const updatedRequest = await HireWithUs.findByIdAndUpdate(
        id,
        { status },
        { new: true }
      );
  
      if (!updatedRequest) {
        return res
          .status(404)
          .json({ success: false, message: "Hiring request not found." });
      }
  
      res
        .status(200)
        .json({ success: true, message: "Status updated successfully.", data: updatedRequest });
    } catch (error) {
      console.error("Error updating status:", error);
      res.status(500).json({ success: false, message: "Internal server error" });
    }
  };

  
  export const deleteHiringRequest = async (req, res) => {
    try {
      const { id } = req.params; // Hiring request ID
  
      // Delete the request
      const deletedRequest = await HireWithUs.findByIdAndDelete(id);
  
      if (!deletedRequest) {
        return res
          .status(404)
          .json({ success: false, message: "Hiring request not found." });
      }
  
      res
        .status(200)
        .json({ success: true, message: "Hiring request deleted successfully." });
    } catch (error) {
      console.error("Error deleting hiring request:", error);
      res.status(500).json({ success: false, message: "Internal server error" });
    }
  };
  