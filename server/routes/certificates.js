import express from 'express';
import Certificate from '../models/Certificate.js';
import { auth } from '../middleware/auth.js';

const router = express.Router();
router.use(auth);

router.get('/', async (req, res) => {
  try {
    const certs = await Certificate.find({ userId: req.user.id }).sort({ obtainedDate: -1 });
    res.json(certs);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.post('/', async (req, res) => {
  try {
    const cert = await Certificate.create({
      ...req.body,
      userId: req.user.id,
      obtainedDate: new Date(req.body.obtainedDate),
      expiryDate: req.body.expiryDate ? new Date(req.body.expiryDate) : undefined
    });
    res.status(201).json(cert);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.put('/:id', async (req, res) => {
  try {
    const cert = await Certificate.findOneAndUpdate(
      { _id: req.params.id, userId: req.user.id },
      req.body,
      { new: true }
    );
    res.json(cert);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

router.delete('/:id', async (req, res) => {
  try {
    await Certificate.findOneAndDelete({ _id: req.params.id, userId: req.user.id });
    res.json({ message: 'Silindi' });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

export default router;
