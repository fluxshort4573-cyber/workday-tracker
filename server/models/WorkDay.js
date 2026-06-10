import mongoose from 'mongoose';

const workDaySchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  date: { type: Date, required: true },
  status: { type: String, enum: ['worked', 'missed', 'holiday'], required: true },
  missedReason: {
    type: String,
    enum: ['sick', 'vacation', 'personal', 'other', ''],
    default: ''
  },
  note: { type: String, default: '' }
}, { timestamps: true });

workDaySchema.index({ userId: 1, date: 1 }, { unique: true });

export default mongoose.model('WorkDay', workDaySchema);
