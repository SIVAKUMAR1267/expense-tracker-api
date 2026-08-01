const { v4: uuidv4 } = require('uuid');
const { readExpenses, writeExpenses } = require('../utils/fileStorage');

function addExpense({ title, amount, category, date }) {
  const expenses = readExpenses();

  const expense = {
    id: uuidv4(),
    title: title.trim(),
    amount,
    category: category.trim(),
    date: date || new Date().toISOString().split('T')[0],
  };

  expenses.push(expense);
  writeExpenses(expenses);

  return expense;
}

function getExpenses(category) {
  const expenses = readExpenses();

  if (!category) {
    return expenses;
  }

  const trimmed = category.trim();
  return expenses.filter(
    (e) => e.category.toLowerCase() === trimmed.toLowerCase()
  );
}

function getTotal(category) {
  const expenses = getExpenses(category);
  const total = expenses.reduce((sum, e) => sum + e.amount, 0);

  if (category) {
    return { category, total };
  }

  return { total };
}

function deleteExpense(id) {
  const expenses = readExpenses();
  const index = expenses.findIndex((e) => e.id === id);

  if (index === -1) {
    return false;
  }

  expenses.splice(index, 1);
  writeExpenses(expenses);

  return true;
}

module.exports = { addExpense, getExpenses, getTotal, deleteExpense };
