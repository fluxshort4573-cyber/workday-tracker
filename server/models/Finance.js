import mongoose from 'mongoose';

const financeSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  type: { type: String, enum: ['expense', 'saving'], required: true },
  amount: { type: Number, required: true },
  category: { type: String, default: 'general' },
  description: { type: String, default: '' },
  date: { type: Date, required: true }
}, { timestamps: true });

export default mongoose.model('Finance', financeSchema);
