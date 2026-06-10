import express from 'express';
import WorkDay from '../models/WorkDay.js';
import Finance from '../models/Finance.js';
import User from '../models/User.js';
import { auth } from '../middleware/auth.js';

const router = express.Router();
router.use(auth);

const monthRange = (year, month) => {
  const start = new Date(year, month, 1);
  const end = new Date(year, month + 1, 0, 23, 59, 59);
  return { start, end };
};

router.get('/summary', async (req, res) => {
  try {
    const now = new Date();
    const { start, end } = monthRange(now.getFullYear(), now.getMonth());
    const userId = req.user.id;

    const [workDays, expenses, savings, user] = await Promise.all([
      WorkDay.find({ userId, date: { $gte: start, $lte: end } }),
      Finance.find({ userId, type: 'expense', date: { $gte: start, $lte: end } }),
      Finance.find({ userId, type: 'saving', date: { $gte: start, $lte: end } }),
      User.findById(userId)
    ]);

    const workedDays = workDays.filter(d => d.status === 'worked').length;
    const missedDays = workDays.filter(d => d.status === 'missed').length;
    const dailySalary = user.workDaysPerMonth > 0 ? user.monthlySalary / user.workDaysPerMonth : 0;
    const expectedSalary = dailySalary * workedDays;
    const totalExpenses = expenses.reduce((s, e) => s + e.amount, 0);
    const totalSavings = savings.reduce((s, e) => s + e.amount, 0);

    res.json({
      workedDays,
      missedDays,
      expectedSalary,
      dailySalary,
      totalExpenses,
      totalSavings,
      monthlySalary: user.monthlySalary
    });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.get('/charts', async (req, res) => {
  try {
    const userId = req.user.id;
    const months = [];
    const now = new Date();

    for (let i = 5; i >= 0; i--) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const { start, end } = monthRange(d.getFullYear(), d.getMonth());
      const label = d.toLocaleDateString('tr-TR', { month: 'short', year: '2-digit' });

      const [workDays, expenses, savings] = await Promise.all([
        WorkDay.find({ userId, date: { $gte: start, $lte: end }, status: 'worked' }),
        Finance.find({ userId, type: 'expense', date: { $gte: start, $lte: end } }),
        Finance.find({ userId, type: 'saving', date: { $gte: start, $lte: end } })
      ]);

      months.push({
        label,
        workedDays: workDays.length,
        expenses: expenses.reduce((s, e) => s + e.amount, 0),
        savings: savings.reduce((s, e) => s + e.amount, 0)
      });
    }

    res.json(months);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.get('/reports', async (req, res) => {
  try {
    const { start, end } = req.query;
    const userId = req.user.id;
    const dateFilter = {
      $gte: new Date(start || new Date(new Date().getFullYear(), new Date().getMonth(), 1)),
      $lte: new Date(end || new Date())
    };

    const [workDays, expenses, savings] = await Promise.all([
      WorkDay.find({ userId, date: dateFilter }),
      Finance.find({ userId, type: 'expense', date: dateFilter }),
      Finance.find({ userId, type: 'saving', date: dateFilter })
    ]);

    res.json({ workDays, expenses, savings });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

export default router;
