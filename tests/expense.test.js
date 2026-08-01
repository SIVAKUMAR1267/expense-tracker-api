const request = require('supertest');
const path = require('path');
const fs = require('fs');
const app = require('../src/app');
const { setDataFile } = require('../src/utils/fileStorage');

const TEST_DATA_FILE = path.join(__dirname, 'test-expenses.json');

beforeAll(() => {
  setDataFile(TEST_DATA_FILE);
});

beforeEach(() => {
  fs.writeFileSync(TEST_DATA_FILE, '[]');
});

afterAll(() => {
  if (fs.existsSync(TEST_DATA_FILE)) {
    fs.unlinkSync(TEST_DATA_FILE);
  }
});

// Helper to seed the standard 3-expense test data
async function seedTestData() {
  await request(app)
    .post('/expenses')
    .send({ title: 'Lunch', amount: 250, category: 'Food', date: '2026-08-01' });
  await request(app)
    .post('/expenses')
    .send({ title: 'Movie', amount: 500, category: 'Entertainment', date: '2026-08-01' });
  await request(app)
    .post('/expenses')
    .send({ title: 'Dinner', amount: 350, category: 'Food', date: '2026-08-02' });
}

describe('POST /expenses', () => {
  it('should create a valid expense', async () => {
    const expense = {
      title: 'Lunch',
      amount: 250,
      category: 'Food',
      date: '2026-07-31',
    };

    const res = await request(app).post('/expenses').send(expense);

    expect(res.status).toBe(201);
    expect(res.body).toHaveProperty('id');
    expect(res.body.title).toBe('Lunch');
    expect(res.body.amount).toBe(250);
    expect(res.body.category).toBe('Food');
    expect(res.body.date).toBe('2026-07-31');
  });

  it('should auto-assign today\'s date when date is omitted', async () => {
    const res = await request(app)
      .post('/expenses')
      .send({ title: 'Lunch', amount: 100, category: 'Food' });

    expect(res.status).toBe(201);
    expect(res.body).toHaveProperty('date');

    const today = new Date().toISOString().split('T')[0];
    expect(res.body.date).toBe(today);
  });

  it('should use custom date when provided', async () => {
    const res = await request(app)
      .post('/expenses')
      .send({ title: 'Lunch', amount: 100, category: 'Food', date: '2026-07-15' });

    expect(res.status).toBe(201);
    expect(res.body.date).toBe('2026-07-15');
  });

  it('should reject missing title', async () => {
    const res = await request(app)
      .post('/expenses')
      .send({ amount: 100, category: 'Food', date: '2026-07-31' });

    expect(res.status).toBe(400);
    expect(res.body.error).toBe('Title is required');
  });

  it('should reject empty title', async () => {
    const res = await request(app)
      .post('/expenses')
      .send({ title: '   ', amount: 100, category: 'Food', date: '2026-07-31' });

    expect(res.status).toBe(400);
    expect(res.body.error).toBe('Title is required');
  });

  it('should reject missing amount', async () => {
    const res = await request(app)
      .post('/expenses')
      .send({ title: 'Lunch', category: 'Food', date: '2026-07-31' });

    expect(res.status).toBe(400);
    expect(res.body.error).toBe('Amount is required');
  });

  it('should reject non-numeric amount', async () => {
    const res = await request(app)
      .post('/expenses')
      .send({ title: 'Lunch', amount: 'abc', category: 'Food', date: '2026-07-31' });

    expect(res.status).toBe(400);
    expect(res.body.error).toBe('Amount must be a number');
  });

  it('should reject zero amount', async () => {
    const res = await request(app)
      .post('/expenses')
      .send({ title: 'Lunch', amount: 0, category: 'Food', date: '2026-07-31' });

    expect(res.status).toBe(400);
    expect(res.body.error).toBe('Amount must be greater than zero');
  });

  it('should reject negative amount', async () => {
    const res = await request(app)
      .post('/expenses')
      .send({ title: 'Lunch', amount: -50, category: 'Food', date: '2026-07-31' });

    expect(res.status).toBe(400);
    expect(res.body.error).toBe('Amount must be greater than zero');
  });

  it('should reject missing category', async () => {
    const res = await request(app)
      .post('/expenses')
      .send({ title: 'Lunch', amount: 100, date: '2026-07-31' });

    expect(res.status).toBe(400);
    expect(res.body.error).toBe('Category is required');
  });

  it('should reject invalid date format', async () => {
    const res = await request(app)
      .post('/expenses')
      .send({ title: 'Lunch', amount: 100, category: 'Food', date: '31-07-2026' });

    expect(res.status).toBe(400);
    expect(res.body.error).toBe('Invalid date format. Use YYYY-MM-DD');
  });

  it('should reject invalid date value', async () => {
    const res = await request(app)
      .post('/expenses')
      .send({ title: 'Lunch', amount: 100, category: 'Food', date: '2026-02-30' });

    expect(res.status).toBe(400);
    expect(res.body.error).toBe('Invalid date');
  });

  it('should trim title and category', async () => {
    const res = await request(app)
      .post('/expenses')
      .send({ title: '  Lunch  ', amount: 100, category: '  Food  ', date: '2026-07-31' });

    expect(res.status).toBe(201);
    expect(res.body.title).toBe('Lunch');
    expect(res.body.category).toBe('Food');
  });

  it('should return expense in expected JSON format', async () => {
    const res = await request(app)
      .post('/expenses')
      .send({ title: 'Lunch', amount: 250, category: 'Food', date: '2026-08-01' });

    expect(res.status).toBe(201);
    expect(res.headers['content-type']).toMatch(/json/);
    expect(Object.keys(res.body)).toEqual(
      expect.arrayContaining(['id', 'title', 'amount', 'category', 'date'])
    );
  });
});

describe('GET /expenses', () => {
  it('should return empty array when no expenses', async () => {
    const res = await request(app).get('/expenses');

    expect(res.status).toBe(200);
    expect(res.body).toEqual([]);
  });

  it('should return all expenses', async () => {
    await seedTestData();

    const res = await request(app).get('/expenses');

    expect(res.status).toBe(200);
    expect(res.body).toHaveLength(3);
  });

  it('should return expenses in expected JSON format', async () => {
    await request(app)
      .post('/expenses')
      .send({ title: 'Lunch', amount: 250, category: 'Food', date: '2026-08-01' });

    const res = await request(app).get('/expenses');

    expect(res.status).toBe(200);
    expect(res.headers['content-type']).toMatch(/json/);
    expect(res.body[0]).toHaveProperty('id');
    expect(res.body[0]).toHaveProperty('title');
    expect(res.body[0]).toHaveProperty('amount');
    expect(res.body[0]).toHaveProperty('category');
    expect(res.body[0]).toHaveProperty('date');
  });

  it('should filter by category', async () => {
    await seedTestData();

    const res = await request(app).get('/expenses?category=Food');

    expect(res.status).toBe(200);
    expect(res.body).toHaveLength(2);
    res.body.forEach((expense) => {
      expect(expense.category).toBe('Food');
    });
  });

  it('should filter by category (case-insensitive)', async () => {
    await seedTestData();

    const res = await request(app).get('/expenses?category=food');

    expect(res.status).toBe(200);
    expect(res.body).toHaveLength(2);
    expect(res.body[0].category).toBe('Food');
  });

  it('should preserve original category value in response', async () => {
    await seedTestData();

    const res = await request(app).get('/expenses?category=FOOD');

    expect(res.status).toBe(200);
    expect(res.body).toHaveLength(2);
    res.body.forEach((expense) => {
      expect(expense.category).toBe('Food');
    });
  });

  it('should trim whitespace from category query parameter', async () => {
    await seedTestData();

    const res = await request(app).get('/expenses?category=%20Food%20');

    expect(res.status).toBe(200);
    expect(res.body).toHaveLength(2);
  });

  it('should return empty array for non-matching category', async () => {
    await seedTestData();

    const res = await request(app).get('/expenses?category=Travel');

    expect(res.status).toBe(200);
    expect(res.body).toEqual([]);
  });

  it('should return single category (Entertainment)', async () => {
    await seedTestData();

    const res = await request(app).get('/expenses?category=Entertainment');

    expect(res.status).toBe(200);
    expect(res.body).toHaveLength(1);
    expect(res.body[0].title).toBe('Movie');
  });

  it('should not modify stored data when filtering', async () => {
    await seedTestData();

    await request(app).get('/expenses?category=Food');

    const allRes = await request(app).get('/expenses');
    expect(allRes.body).toHaveLength(3);
  });
});

describe('GET /expenses/total', () => {
  it('should return zero total when no expenses', async () => {
    const res = await request(app).get('/expenses/total');

    expect(res.status).toBe(200);
    expect(res.body).toEqual({ total: 0 });
  });

  it('should return a numeric total property', async () => {
    await seedTestData();

    const res = await request(app).get('/expenses/total');

    expect(res.status).toBe(200);
    expect(typeof res.body.total).toBe('number');
  });

  it('should return overall total', async () => {
    await seedTestData();

    const res = await request(app).get('/expenses/total');

    expect(res.status).toBe(200);
    expect(res.body).toEqual({ total: 1100 });
  });

  it('should return category total for Food', async () => {
    await seedTestData();

    const res = await request(app).get('/expenses/total?category=Food');

    expect(res.status).toBe(200);
    expect(res.body).toEqual({ category: 'Food', total: 600 });
  });

  it('should return category total for Entertainment', async () => {
    await seedTestData();

    const res = await request(app).get('/expenses/total?category=Entertainment');

    expect(res.status).toBe(200);
    expect(res.body).toEqual({ category: 'Entertainment', total: 500 });
  });

  it('should calculate category total case-insensitively', async () => {
    await seedTestData();

    const res = await request(app).get('/expenses/total?category=food');

    expect(res.status).toBe(200);
    expect(res.body.total).toBe(600);
  });

  it('should return zero total for non-matching category', async () => {
    await seedTestData();

    const res = await request(app).get('/expenses/total?category=Travel');

    expect(res.status).toBe(200);
    expect(res.body).toEqual({ category: 'Travel', total: 0 });
  });

  it('should correctly exclude other categories from total', async () => {
    await seedTestData();

    const foodTotal = await request(app).get('/expenses/total?category=Food');
    const entertainmentTotal = await request(app).get('/expenses/total?category=Entertainment');
    const overallTotal = await request(app).get('/expenses/total');

    expect(foodTotal.body.total + entertainmentTotal.body.total).toBe(overallTotal.body.total);
  });
});

describe('DELETE /expenses/:id', () => {
  it('should delete an existing expense', async () => {
    const createRes = await request(app)
      .post('/expenses')
      .send({ title: 'Lunch', amount: 250, category: 'Food', date: '2026-07-31' });

    const id = createRes.body.id;
    const deleteRes = await request(app).delete(`/expenses/${id}`);

    expect(deleteRes.status).toBe(204);
    expect(deleteRes.body).toEqual({});
  });

  it('should verify expense is removed after deletion', async () => {
    const createRes = await request(app)
      .post('/expenses')
      .send({ title: 'Lunch', amount: 250, category: 'Food', date: '2026-07-31' });

    const id = createRes.body.id;
    await request(app).delete(`/expenses/${id}`);

    const getRes = await request(app).get('/expenses');
    expect(getRes.body).toHaveLength(0);
  });

  it('should return 404 for non-existent expense', async () => {
    const res = await request(app).delete('/expenses/non-existent-id');

    expect(res.status).toBe(404);
    expect(res.body.error).toBe('Expense not found');
  });

  it('should return 404 with consistent JSON error format', async () => {
    const res = await request(app).delete('/expenses/non-existent-id');

    expect(res.status).toBe(404);
    expect(res.headers['content-type']).toMatch(/json/);
    expect(res.body).toHaveProperty('error');
    expect(typeof res.body.error).toBe('string');
  });
});

describe('Error Handling', () => {
  it('should return 400 with JSON error for invalid request body', async () => {
    const res = await request(app)
      .post('/expenses')
      .send({});

    expect(res.status).toBe(400);
    expect(res.headers['content-type']).toMatch(/json/);
    expect(res.body).toHaveProperty('error');
  });

  it('should return consistent error format across validation failures', async () => {
    const missingTitle = await request(app)
      .post('/expenses')
      .send({ amount: 100, category: 'Food' });
    const badAmount = await request(app)
      .post('/expenses')
      .send({ title: 'Lunch', amount: -1, category: 'Food' });
    const missingCategory = await request(app)
      .post('/expenses')
      .send({ title: 'Lunch', amount: 100 });

    [missingTitle, badAmount, missingCategory].forEach((res) => {
      expect(res.status).toBe(400);
      expect(res.body).toHaveProperty('error');
      expect(typeof res.body.error).toBe('string');
    });
  });

  it('should return correct status codes for each scenario', async () => {
    // 201 Created
    const created = await request(app)
      .post('/expenses')
      .send({ title: 'Lunch', amount: 100, category: 'Food' });
    expect(created.status).toBe(201);

    // 200 OK
    const listed = await request(app).get('/expenses');
    expect(listed.status).toBe(200);

    const total = await request(app).get('/expenses/total');
    expect(total.status).toBe(200);

    // 204 No Content
    const deleted = await request(app).delete(`/expenses/${created.body.id}`);
    expect(deleted.status).toBe(204);

    // 404 Not Found
    const notFound = await request(app).delete('/expenses/fake-id');
    expect(notFound.status).toBe(404);

    // 400 Bad Request
    const badRequest = await request(app)
      .post('/expenses')
      .send({});
    expect(badRequest.status).toBe(400);
  });
});
