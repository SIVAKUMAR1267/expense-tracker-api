const express = require('express');
const router = express.Router();
const validateExpense = require('../middleware/validateExpense');
const {
  createExpense,
  getAllExpenses,
  getTotalExpenses,
  removeExpense,
} = require('../controllers/expenseController');

/**
 * @swagger
 * components:
 *   schemas:
 *     Expense:
 *       type: object
 *       required:
 *         - title
 *         - amount
 *         - category
 *         - date
 *       properties:
 *         id:
 *           type: string
 *           format: uuid
 *           description: Auto-generated UUID
 *           example: "550e8400-e29b-41d4-a716-446655440000"
 *         title:
 *           type: string
 *           description: Expense title
 *           example: "Lunch"
 *         amount:
 *           type: number
 *           description: Expense amount (must be greater than zero)
 *           example: 250
 *         category:
 *           type: string
 *           description: Expense category
 *           example: "Food"
 *         date:
 *           type: string
 *           format: date
 *           description: Expense date in YYYY-MM-DD format
 *           example: "2026-07-31"
 *     ExpenseInput:
 *       type: object
 *       required:
 *         - title
 *         - amount
 *         - category
 *       properties:
 *         title:
 *           type: string
 *           example: "Lunch"
 *         amount:
 *           type: number
 *           example: 250
 *         category:
 *           type: string
 *           example: "Food"
 *         date:
 *           type: string
 *           format: date
 *           description: "Optional. Defaults to today's date if omitted."
 *           example: "2026-07-31"
 *     TotalResponse:
 *       type: object
 *       properties:
 *         category:
 *           type: string
 *           description: Category name (only present when filtered by category)
 *           example: "Food"
 *         total:
 *           type: number
 *           description: Sum of expense amounts
 *           example: 5425
 *     CategoryTotalResponse:
 *       type: object
 *       properties:
 *         category:
 *           type: string
 *           description: The category that was filtered
 *           example: "Food"
 *         total:
 *           type: number
 *           description: Sum of expense amounts in this category
 *           example: 1820
 *     ErrorResponse:
 *       type: object
 *       properties:
 *         error:
 *           type: string
 *           example: "Title is required"
 */

/**
 * @swagger
 * /expenses:
 *   post:
 *     summary: Create a new expense
 *     tags: [Expenses]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             $ref: '#/components/schemas/ExpenseInput'
 *     responses:
 *       201:
 *         description: Expense created successfully
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Expense'
 *       400:
 *         description: Validation error
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *       500:
 *         description: Internal server error
 */
router.post('/', validateExpense, createExpense);

/**
 * @swagger
 * /expenses:
 *   get:
 *     summary: Retrieve all expenses or filter by category
 *     description: Returns every stored expense. When the optional category query parameter is supplied, only expenses belonging to that category are returned. Filtering is case-insensitive.
 *     tags: [Expenses]
 *     parameters:
 *       - in: query
 *         name: category
 *         required: false
 *         schema:
 *           type: string
 *         description: Filter expenses by category (case-insensitive).
 *         example: Food
 *     responses:
 *       200:
 *         description: List of expenses (empty array if no matches)
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 $ref: '#/components/schemas/Expense'
 *             examples:
 *               allExpenses:
 *                 summary: All expenses
 *                 value:
 *                   - id: "2f8b4f18-c9cb-4e0b-a0d6-5c97a9f13e2d"
 *                     title: "Lunch"
 *                     amount: 250
 *                     category: "Food"
 *                     date: "2026-08-01"
 *                   - id: "a1b2c3d4-e5f6-7890-abcd-ef1234567890"
 *                     title: "Movie"
 *                     amount: 500
 *                     category: "Entertainment"
 *                     date: "2026-08-01"
 *               filteredByCategory:
 *                 summary: Filtered by category=Food
 *                 value:
 *                   - id: "2f8b4f18-c9cb-4e0b-a0d6-5c97a9f13e2d"
 *                     title: "Lunch"
 *                     amount: 250
 *                     category: "Food"
 *                     date: "2026-08-01"
 *               emptyResult:
 *                 summary: No matching expenses
 *                 value: []
 *       500:
 *         description: Internal server error
 */
router.get('/', getAllExpenses);

/**
 * @swagger
 * /expenses/total:
 *   get:
 *     summary: Calculate total expenses
 *     description: Returns the total amount of all expenses. If a category query parameter is supplied, only expenses within that category are included in the calculation. Category matching is case-insensitive.
 *     tags: [Expenses]
 *     parameters:
 *       - in: query
 *         name: category
 *         required: false
 *         schema:
 *           type: string
 *         description: Calculate the total for a specific category.
 *         example: Food
 *     responses:
 *       200:
 *         description: Total expense amount
 *         content:
 *           application/json:
 *             schema:
 *               oneOf:
 *                 - $ref: '#/components/schemas/TotalResponse'
 *                 - $ref: '#/components/schemas/CategoryTotalResponse'
 *             examples:
 *               overallTotal:
 *                 summary: Overall total
 *                 value:
 *                   total: 5425
 *               categoryTotal:
 *                 summary: Category total
 *                 value:
 *                   category: "Food"
 *                   total: 1820
 *               noMatchingExpenses:
 *                 summary: Category with no expenses
 *                 value:
 *                   category: "Travel"
 *                   total: 0
 *       500:
 *         description: Internal server error
 */
router.get('/total', getTotalExpenses);

/**
 * @swagger
 * /expenses/{id}:
 *   delete:
 *     summary: Delete an expense
 *     tags: [Expenses]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *         description: Expense UUID
 *     responses:
 *       204:
 *         description: Expense deleted successfully
 *       404:
 *         description: Expense not found
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *       500:
 *         description: Internal server error
 */
router.delete('/:id', removeExpense);

module.exports = router;
