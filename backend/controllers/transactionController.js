const Transaction = require('../models/Transaction');

// @desc    Create transaction
// @route   POST /api/transactions
// @access  Private
const createTransaction = async (req, res) => {
  try {
    const {
      type,
      amount,
      category,
      date,
      notes,
      contractorId,
      workerId,
      projectId,
      invoiceId,
      hiringRequestId,
      description,
      status,
    } = req.body;

    if (!type || !amount || !category) {
      return res.status(400).json({
        success: false,
        message: 'Type, amount, and category are required',
      });
    }

    if (amount <= 0) {
      return res.status(400).json({
        success: false,
        message: 'Amount must be greater than 0',
      });
    }

    const transaction = await Transaction.create({
      userId: req.user._id,
      contractorId: contractorId || (req.user.role === 'contractor' || req.user.role === 'builder' ? req.user._id : null),
      workerId: workerId || (req.user.role === 'worker' ? req.user._id : null),
      projectId: projectId || '',
      invoiceId: invoiceId || null,
      hiringRequestId: hiringRequestId || null,
      description: description || notes || '',
      status: status || 'completed',
      type,
      amount,
      category,
      date: date || new Date().toISOString().split('T')[0],
      notes: notes || '',
    });

    res.status(201).json({
      success: true,
      message: 'Transaction saved',
      transaction,
    });
  } catch (error) {
    console.error('CreateTransaction error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error creating transaction',
    });
  }
};

// @desc    Get user's transactions
// @route   GET /api/transactions
// @access  Private
const getTransactions = async (req, res) => {
  try {
    const transactions = await Transaction.find({ userId: req.user._id })
      .sort({ createdAt: -1 });

    res.json({
      success: true,
      count: transactions.length,
      transactions,
    });
  } catch (error) {
    console.error('GetTransactions error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error',
    });
  }
};

// @desc    Get transaction stats
// @route   GET /api/transactions/stats
// @access  Private
const getTransactionStats = async (req, res) => {
  try {
    const transactions = await Transaction.find({ userId: req.user._id });

    const today = new Date().toISOString().split('T')[0];
    const now = new Date();
    const monthStart = new Date(now.getFullYear(), now.getMonth(), 1).toISOString().split('T')[0];

    let totalIncome = 0, totalExpense = 0;
    let todayIncome = 0, todayExpense = 0;
    let monthIncome = 0, monthExpense = 0;

    for (const txn of transactions) {
      const amt = Number(txn.amount) || 0;
      if (txn.type === 'income') {
        totalIncome += amt;
        if (txn.date === today) todayIncome += amt;
        if (txn.date >= monthStart) monthIncome += amt;
      } else {
        totalExpense += amt;
        if (txn.date === today) todayExpense += amt;
        if (txn.date >= monthStart) monthExpense += amt;
      }
    }

    res.json({
      success: true,
      stats: {
        totalBalance: totalIncome - totalExpense,
        todayIncome,
        todayExpense,
        monthIncome,
        monthExpense,
        totalIncome,
        totalExpense,
      },
    });
  } catch (error) {
    console.error('GetTransactionStats error:', error);
    res.status(500).json({
      success: false,
      message: 'Server error',
    });
  }
};

module.exports = { createTransaction, getTransactions, getTransactionStats };
