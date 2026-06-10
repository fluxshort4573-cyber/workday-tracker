import mongoose from 'mongoose';

const certificateSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  name: { type: String, required: true },
  organization: { type: String, default: '' },
  obtainedDate: { type: Date, required: true },
  expiryDate: { type: Date },
  completed: { type: Boolean, default: false },
  notes: { type: String, default: '' }
}, { timestamps: true });

export default mongoose.model('Certificate', certificateSchema);
