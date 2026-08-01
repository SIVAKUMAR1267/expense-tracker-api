const expenseService = require('../services/expenseService');

function createExpense(req, res) {
  try {
    const { title, amount, category, date } = req.body;
    const expense = expenseService.addExpense({ title, amount, category, date });
    return res.status(201).json(expense);
  } catch (err) {
    return res.status(500).json({ error: 'Internal server error' });
  }
}

function getAllExpenses(req, res) {
  try {
    const { category } = req.query;
    const expenses = expenseService.getExpenses(category);
    return res.status(200).json(expenses);
  } catch (err) {
    return res.status(500).json({ error: 'Internal server error' });
  }
}

function getTotalExpenses(req, res) {
  try {
    const { category } = req.query;
    const result = expenseService.getTotal(category);
    return res.status(200).json(result);
  } catch (err) {
    return res.status(500).json({ error: 'Internal server error' });
  }
}

function removeExpense(req, res) {
  try {
    const { id } = req.params;
    const deleted = expenseService.deleteExpense(id);

    if (!deleted) {
      return res.status(404).json({ error: 'Expense not found' });
    }

    return res.status(204).send();
  } catch (err) {
    return res.status(500).json({ error: 'Internal server error' });
  }
}

module.exports = { createExpense, getAllExpenses, getTotalExpenses, removeExpense };
