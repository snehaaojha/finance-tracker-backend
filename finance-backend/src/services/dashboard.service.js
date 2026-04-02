const mongoose = require('mongoose');
const Record = require('../models/record.model');

/**
 * Builds the base match stage.
 * Regular users are scoped to their own records; admin sees everything.
 */
const buildMatchStage = (reqUser) => {
  if (reqUser.role === 'admin') return {};
  return { user: new mongoose.Types.ObjectId(reqUser.id) };
};

const getSummary = async (reqUser) => {
  const matchStage = buildMatchStage(reqUser);

  // ── 1. Totals: income, expense, net balance ──────────────────────────────
  const totalsPromise = Record.aggregate([
    { $match: matchStage },
    {
      $group: {
        _id: '$type',
        total: { $sum: '$amount' },
      },
    },
  ]);

  // ── 2. Category breakdown ────────────────────────────────────────────────
  const categoryPromise = Record.aggregate([
    { $match: matchStage },
    {
      $group: {
        _id: { category: '$category', type: '$type' },
        total: { $sum: '$amount' },
      },
    },
    { $sort: { total: -1 } },
  ]);

  // ── 3. Recent transactions (last 5) ─────────────────────────────────────
  const recentPromise = Record.find(matchStage)
    .sort({ date: -1 })
    .limit(5)
    .populate('user', 'name email')
    .lean();

  // ── 4. Monthly trends ────────────────────────────────────────────────────
  const monthlyPromise = Record.aggregate([
    { $match: matchStage },
    {
      $group: {
        _id: {
          year: { $year: '$date' },
          month: { $month: '$date' },
          type: '$type',
        },
        total: { $sum: '$amount' },
      },
    },
    { $sort: { '_id.year': 1, '_id.month': 1 } },
  ]);

  // Run all in parallel
  const [totalsRaw, categoryRaw, recentTransactions, monthlyRaw] =
    await Promise.all([totalsPromise, categoryPromise, recentPromise, monthlyPromise]);

  // ── Shape totals ─────────────────────────────────────────────────────────
  const totalsMap = totalsRaw.reduce((acc, { _id, total }) => {
    acc[_id] = total;
    return acc;
  }, {});

  const totalIncome = totalsMap['income'] || 0;
  const totalExpense = totalsMap['expense'] || 0;
  const netBalance = totalIncome - totalExpense;

  // ── Shape category breakdown ─────────────────────────────────────────────
  const categoryBreakdown = categoryRaw.map(({ _id, total }) => ({
    category: _id.category,
    type: _id.type,
    total,
  }));

  // ── Shape monthly trends ─────────────────────────────────────────────────
  // Merge income + expense into one entry per year/month
  const monthlyMap = {};
  for (const { _id, total } of monthlyRaw) {
    const key = `${_id.year}-${String(_id.month).padStart(2, '0')}`;
    if (!monthlyMap[key]) {
      monthlyMap[key] = { year: _id.year, month: _id.month, period: key, income: 0, expense: 0 };
    }
    monthlyMap[key][_id.type] = total;
  }

  const monthlyTrends = Object.values(monthlyMap).sort(
    (a, b) => a.year - b.year || a.month - b.month
  );

  return {
    totalIncome,
    totalExpense,
    netBalance,
    categoryBreakdown,
    recentTransactions,
    monthlyTrends,
  };
};

module.exports = { getSummary };
