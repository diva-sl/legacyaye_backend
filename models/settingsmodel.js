import mongoose from 'mongoose';

const settingsSchema = new mongoose.Schema(
  {
    privacyPolicy: { type: String, default: '' },
    termsOfService: { type: String, default: '' },
    aboutUs: { type: String, default: '' },
  },
  { timestamps: true }
);

const Settings = mongoose.model('Settings', settingsSchema);
export default Settings;
