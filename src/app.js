const express = require('express');
const expenseRoutes = require('./routes/expenses');
const { swaggerUi, specs } = require('./swagger');

const app = express();

app.use(express.json());

app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(specs));
app.use('/expenses', expenseRoutes);

module.exports = app;
