import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';

const userSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  phone: { type: String, default: '' },
  monthlySalary: { type: Number, default: 0 },
  workDaysPerMonth: { type: Number, default: 22 },
  theme: { type: String, enum: ['light', 'dark'], default: 'light' },
  notifications: {
    workdayReminder: { type: Boolean, default: true },
    salaryAlert: { type: Boolean, default: true },
    reminderTime: { type: String, default: '09:00' }
  }
}, { timestamps: true });

userSchema.pre('save', async function (next) {
  if (!this.isModified('password')) return next();
  this.password = await bcrypt.hash(this.password, 10);
  next();
});

userSchema.methods.comparePassword = function (candidate) {
  return bcrypt.compare(candidate, this.password);
};

export default mongoose.model('User', userSchema);
