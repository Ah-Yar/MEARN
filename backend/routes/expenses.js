const express = require('express');
const Expense = require('../models/Expense');
const { protect } = require('../middleware/auth');

const router = express.Router();

// All expense routes require authentication
router.use(protect);

// ── GET /api/expenses ─────────────────────────────────────────────────────────
// Query params: category, type, startDate, endDate, page, limit, sort
router.get('/', async (req, res, next) => {
  try {
    const {
      category,
      type,
      startDate,
      endDate,
      page = 1,
      limit = 20,
      sort = '-date',
    } = req.query;

    // Base filter: always scope to the authenticated user
    const filter = { userId: req.user._id };

    if (category) filter.category = category;
    if (type) filter.type = type;

    if (startDate || endDate) {
      filter.date = {};
      if (startDate) filter.date.$gte = new Date(startDate);
      if (endDate) filter.date.$lte = new Date(endDate);
    }

    const skip = (Number(page) - 1) * Number(limit);

    const [expenses, total] = await Promise.all([
      Expense.find(filter)
        .sort(sort)
        .skip(skip)
        .limit(Number(limit)),
      Expense.countDocuments(filter),
    ]);

    res.json({
      expenses,
      pagination: {
        total,
        page: Number(page),
        pages: Math.ceil(total / Number(limit)),
        limit: Number(limit),
      },
    });
  } catch (error) {
    next(error);
  }
});

// ── GET /api/expenses/summary ─────────────────────────────────────────────────
// Returns totals for the current month
router.get('/summary', async (req, res, next) => {
  try {
    const now = new Date();
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
    const endOfMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0, 23, 59, 59);

    const summary = await Expense.aggregate([
      {
        $match: {
          userId: req.user._id,
          date: { $gte: startOfMonth, $lte: endOfMonth },
        },
      },
      {
        $group: {
          _id: '$type',
          total: { $sum: '$amount' },
          count: { $sum: 1 },
        },
      },
    ]);

    // Category breakdown for current month (expenses only)
    const categoryBreakdown = await Expense.aggregate([
      {
        $match: {
          userId: req.user._id,
          type: 'expense',
          date: { $gte: startOfMonth, $lte: endOfMonth },
        },
      },
      {
        $group: {
          _id: '$category',
          total: { $sum: '$amount' },
          count: { $sum: 1 },
        },
      },
      { $sort: { total: -1 } },
    ]);

    const income = summary.find((s) => s._id === 'income')?.total || 0;
    const expenses = summary.find((s) => s._id === 'expense')?.total || 0;

    res.json({
      monthlyIncome: income,
      monthlyExpenses: expenses,
      balance: income - expenses,
      categoryBreakdown,
      month: now.toLocaleString('default', { month: 'long', year: 'numeric' }),
    });
  } catch (error) {
    next(error);
  }
});

// ── POST /api/expenses ────────────────────────────────────────────────────────
router.post('/', async (req, res, next) => {
  try {
    const { title, amount, type, category, date, note, tags } = req.body;

    const expense = await Expense.create({
      userId: req.user._id, // Always attach the authenticated user
      title,
      amount,
      type,
      category,
      date,
      note,
      tags,
    });

    res.status(201).json({ expense });
  } catch (error) {
    if (error.name === 'ValidationError') {
      const messages = Object.values(error.errors).map((e) => e.message);
      return res.status(400).json({ message: messages.join(', ') });
    }
    next(error);
  }
});

// ── GET /api/expenses/:id ─────────────────────────────────────────────────────
router.get('/:id', async (req, res, next) => {
  try {
    const expense = await Expense.findOne({
      _id: req.params.id,
      userId: req.user._id, // Ownership check
    });

    if (!expense) {
      return res.status(404).json({ message: 'Expense not found.' });
    }

    res.json({ expense });
  } catch (error) {
    next(error);
  }
});

// ── PUT /api/expenses/:id ─────────────────────────────────────────────────────
router.put('/:id', async (req, res, next) => {
  try {
    const { title, amount, type, category, date, note, tags } = req.body;

    const expense = await Expense.findOneAndUpdate(
      { _id: req.params.id, userId: req.user._id }, // Ownership check
      { title, amount, type, category, date, note, tags },
      { new: true, runValidators: true }
    );

    if (!expense) {
      return res.status(404).json({ message: 'Expense not found.' });
    }

    res.json({ expense });
  } catch (error) {
    if (error.name === 'ValidationError') {
      const messages = Object.values(error.errors).map((e) => e.message);
      return res.status(400).json({ message: messages.join(', ') });
    }
    next(error);
  }
});

// ── DELETE /api/expenses/:id ──────────────────────────────────────────────────
router.delete('/:id', async (req, res, next) => {
  try {
    const expense = await Expense.findOneAndDelete({
      _id: req.params.id,
      userId: req.user._id, // Ownership check
    });

    if (!expense) {
      return res.status(404).json({ message: 'Expense not found.' });
    }

    res.json({ message: 'Expense deleted successfully.' });
  } catch (error) {
    next(error);
  }
});

module.exports = router;
