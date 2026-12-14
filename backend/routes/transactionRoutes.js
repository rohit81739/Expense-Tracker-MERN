import { Router } from 'express';
import mongoose from 'mongoose';
import Transaction from '../models/Transaction.js';
import { requireAuth } from '../middleware/requireAuth.js';

const router = Router();
router.use(requireAuth);

router.get('/', async (req, res, next) => {
  try {
    const transactions = await Transaction.find({ user: req.session.userId }).sort({ date: -1, createdAt: -1 });
    res.json({ transactions });
  } catch (error) { next(error); }
});

router.post('/', async (req, res, next) => {
  try {
    const { title, amount, type, category, date, note } = req.body;
    if (!title?.trim() || !category?.trim() || !['income', 'expense'].includes(type) || !Number.isFinite(Number(amount)) || Number(amount) <= 0) {
      return res.status(400).json({ message: 'Please provide a title, valid amount, type and category.' });
    }
    const transaction = await Transaction.create({
      user: req.session.userId, title: title.trim(), amount: Number(amount), type,
      category: category.trim(), date: date || new Date(), note: note || ''
    });
    res.status(201).json({ transaction });
  } catch (error) { next(error); }
});

router.put('/:id', async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) return res.status(400).json({ message: 'Invalid transaction ID.' });
    const { title, amount, type, category, date, note } = req.body;
    if (!title?.trim() || !category?.trim() || !['income', 'expense'].includes(type) || !Number.isFinite(Number(amount)) || Number(amount) <= 0) {
      return res.status(400).json({ message: 'Please provide valid transaction details.' });
    }
    const transaction = await Transaction.findOneAndUpdate(
      { _id: req.params.id, user: req.session.userId },
      { title: title.trim(), amount: Number(amount), type, category: category.trim(), date, note: note || '' },
      { new: true, runValidators: true }
    );
    if (!transaction) return res.status(404).json({ message: 'Transaction not found.' });
    res.json({ transaction });
  } catch (error) { next(error); }
});

router.delete('/:id', async (req, res, next) => {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) return res.status(400).json({ message: 'Invalid transaction ID.' });
    const transaction = await Transaction.findOneAndDelete({ _id: req.params.id, user: req.session.userId });
    if (!transaction) return res.status(404).json({ message: 'Transaction not found.' });
    res.json({ message: 'Transaction deleted successfully.' });
  } catch (error) { next(error); }
});

export default router;
