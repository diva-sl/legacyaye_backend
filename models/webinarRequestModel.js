// WebinarRequestModel.js
import mongoose from 'mongoose';

const webinarRequestSchema = new mongoose.Schema(
  {
    fullName: { type: String, required: true },
    email: { type: String, required: true },
    phone: { type: String },
    college: { type: String, required: true },
    currentYear: { type: String, required: true },
    course: { type: String, required: true },
    reasonForRequest: { type: String, required: true },
    webinarTopic: { type: String, required: true },
    webinarDateTime: { type: Date, required: true },
    participantCount: { type: Number, required: true },
    contactPerson: { type: String },
    howDidYouHear: { type: String },
    agreeTerms: { type: Boolean, required: true },
    agreeCommunications: { type: Boolean, default: false },
  },
  { timestamps: true }
);

const WebinarRequest = mongoose.model('WebinarRequest', webinarRequestSchema);
export default WebinarRequest;

