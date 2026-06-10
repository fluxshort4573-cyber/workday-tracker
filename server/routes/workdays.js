import express from 'express';
import WorkDay from '../models/WorkDay.js';
import { auth } from '../middleware/auth.js';

const router = express.Router();
router.use(auth);

router.get('/', async (req, res) => {
  try {
    const { start, end } = req.query;
    const filter = { userId: req.user.id };
    if (start && end) {
      filter.date = { $gte: new Date(start), $lte: new Date(end) };
    }
    const days = await WorkDay.find(filter).sort({ date: -1 });
    res.json(days);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.post('/', async (req, res) => {
  try {
    const { date, status, missedReason, note } = req.body;
    const day = await WorkDay.findOneAndUpdate(
      { userId: req.user.id, date: new Date(date) },
      { status, missedReason: missedReason || '', note: note || '' },
      { upsert: true, new: true }
    );
    res.json(day);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.delete('/:id', async (req, res) => {
  try {
    await WorkDay.findOneAndDelete({ _id: req.params.id, userId: req.user.id });
    res.json({ message: 'Silindi' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

export default router;
