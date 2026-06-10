import express from 'express';
import Finance from '../models/Finance.js';
import { auth } from '../middleware/auth.js';

const router = express.Router();
router.use(auth);

router.get('/', async (req, res) => {
  try {
    const { start, end, type } = req.query;
    const filter = { userId: req.user.id };
    if (type) filter.type = type;
    if (start && end) {
      filter.date = { $gte: new Date(start), $lte: new Date(end) };
    }
    const items = await Finance.find(filter).sort({ date: -1 });
    res.json(items);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.post('/', async (req, res) => {
  try {
    const item = await Finance.create({ ...req.body, userId: req.user.id, date: new Date(req.body.date) });
    res.status(201).json(item);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.delete('/:id', async (req, res) => {
  try {
    await Finance.findOneAndDelete({ _id: req.params.id, userId: req.user.id });
    res.json({ message: 'Silindi' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

export default router;
