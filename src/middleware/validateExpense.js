function validateExpense(req, res, next) {
  const { title, amount, category, date } = req.body;

  if (!title || typeof title !== 'string' || title.trim().length === 0) {
    return res.status(400).json({ error: 'Title is required' });
  }

  if (amount === undefined || amount === null) {
    return res.status(400).json({ error: 'Amount is required' });
  }

  if (typeof amount !== 'number' || isNaN(amount)) {
    return res.status(400).json({ error: 'Amount must be a number' });
  }

  if (amount <= 0) {
    return res.status(400).json({ error: 'Amount must be greater than zero' });
  }

  if (!category || typeof category !== 'string' || category.trim().length === 0) {
    return res.status(400).json({ error: 'Category is required' });
  }

  if (date !== undefined && date !== null) {
    const dateRegex = /^\d{4}-\d{2}-\d{2}$/;
    if (!dateRegex.test(date)) {
      return res.status(400).json({ error: 'Invalid date format. Use YYYY-MM-DD' });
    }

    const parsed = new Date(date);
    if (isNaN(parsed.getTime())) {
      return res.status(400).json({ error: 'Invalid date' });
    }

    // Verify the date components match (catches invalid dates like 2026-02-30)
    const [year, month, day] = date.split('-').map(Number);
    if (parsed.getUTCFullYear() !== year || parsed.getUTCMonth() + 1 !== month || parsed.getUTCDate() !== day) {
      return res.status(400).json({ error: 'Invalid date' });
    }
  }

  next();
}

module.exports = validateExpense;
