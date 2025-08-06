// WebinarRequestController.js
import WebinarRequest from '../models/webinarRequestModel.js';

// Add a webinar request
export const addWebinarRequest = async (req, res) => {
  try {
    const webinarRequest = await WebinarRequest.create(req.body);
    res.status(201).json({ success: true, message: 'Webinar request created successfully.', data: webinarRequest });
  } catch (error) {
    console.error('Error creating webinar request:', error);
    res.status(500).json({ success: false, message: 'Internal server error.' });
  }
};

// Get all webinar requests
export const getAllWebinarRequests = async (req, res) => {
  try {
    const webinarRequests = await WebinarRequest.find().sort({ createdAt: -1 });
    res.status(200).json({ success: true, data: webinarRequests });
  } catch (error) {
    console.error('Error fetching webinar requests:', error);
    res.status(500).json({ success: false, message: 'Internal server error.' });
  }
};

// Get a single webinar request by ID
export const getWebinarRequestById = async (req, res) => {
  try {
    const { id } = req.params;
    const webinarRequest = await WebinarRequest.findById(id);
    if (!webinarRequest) {
      return res.status(404).json({ success: false, message: 'Webinar request not found.' });
    }
    res.status(200).json({ success: true, data: webinarRequest });
  } catch (error) {
    console.error('Error fetching webinar request:', error);
    res.status(500).json({ success: false, message: 'Internal server error.' });
  }
};

// Delete a webinar request by ID
export const deleteWebinarRequest = async (req, res) => {
  try {
    const { id } = req.params;
    const deletedRequest = await WebinarRequest.findByIdAndDelete(id);
    if (!deletedRequest) {
      return res.status(404).json({ success: false, message: 'Webinar request not found.' });
    }
    res.status(200).json({ success: true, message: 'Webinar request deleted successfully.' });
  } catch (error) {
    console.error('Error deleting webinar request:', error);
    res.status(500).json({ success: false, message: 'Internal server error.' });
  }
};
