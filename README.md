# Smart Expense Tracker API

A clean, production-quality REST API for managing personal expenses. Built with Node.js and Express.js, using local JSON file storage for persistence.

## Features

- Create, read, and delete expenses
- Automatic date assignment (defaults to today) with optional custom date
- Filter expenses by category (case-insensitive)
- Calculate total expenses (overall or by category)
- Input validation with clear error messages
- OpenAPI/Swagger documentation

## Tech Stack

- **Runtime**: Node.js
- **Framework**: Express.js
- **Storage**: Local JSON file
- **Testing**: Jest + Supertest
- **Documentation**: Swagger UI + swagger-jsdoc
- **IDs**: UUID v4

## Installation

```bash
npm install
```

## Running the Server

```bash
npm start
```

The server starts on `http://localhost:3000` by default.

## Running Tests

```bash
npm test
```

## API Endpoints

| Method | Endpoint          | Description                        |
|--------|-------------------|-----------------------------------|
| POST   | /expenses         | Create a new expense               |
| GET    | /expenses         | Get all expenses (optional filter) |
| GET    | /expenses/total   | Get total (optional filter)        |
| DELETE | /expenses/:id     | Delete an expense by ID            |

---

### POST /expenses

Create a new expense. The `date` field is optional and defaults to today's date.

**Request Body:**

```json
{
  "title": "Lunch",
  "amount": 250,
  "category": "Food",
  "date": "2026-07-31"
}
```

**Response:** `201 Created`

```json
{
  "id": "550e8400-e29b-41d4-a716-446655440000",
  "title": "Lunch",
  "amount": 250,
  "category": "Food",
  "date": "2026-07-31"
}
```

---

### GET /expenses

Retrieve all stored expenses.

#### Query Parameters

| Parameter  | Required | Description                                                                 |
|------------|----------|-----------------------------------------------------------------------------|
| `category` | No       | Returns only expenses belonging to the specified category (case-insensitive). |

#### Examples

Retrieve all expenses:

```
GET /expenses
```

Filter by category:

```
GET /expenses?category=Food
```

#### Success Response

`200 OK`

```json
[
  {
    "id": "1",
    "title": "Lunch",
    "amount": 250,
    "category": "Food",
    "date": "2026-08-01"
  }
]
```

If no expenses match the category filter:

```json
[]
```

---

### GET /expenses/total

Calculate total expenses.

#### Query Parameters

| Parameter  | Required | Description                                                                    |
|------------|----------|--------------------------------------------------------------------------------|
| `category` | No       | Calculates the total only for the specified category (case-insensitive).        |

#### Examples

Overall total:

```
GET /expenses/total
```

Category total:

```
GET /expenses/total?category=Food
```

#### Overall Response

`200 OK`

```json
{
  "total": 5425
}
```

#### Category Response

```json
{
  "category": "Food",
  "total": 1820
}
```

#### Category with No Matching Expenses

```json
{
  "category": "Travel",
  "total": 0
}
```

---

### DELETE /expenses/:id

Delete an expense by its UUID.

**Response:** `204 No Content`

If not found: `404 Not Found`

```json
{
  "error": "Expense not found"
}
```

---

## Validation Rules

| Field    | Rules                                                        |
|----------|--------------------------------------------------------------|
| title    | Required, non-empty string                                   |
| amount   | Required, numeric, greater than zero                         |
| category | Required, non-empty string                                   |
| date     | Optional, valid date in YYYY-MM-DD format (defaults to today)|

Invalid requests return `400 Bad Request` with a descriptive error message.

## Error Responses

All errors return a consistent JSON format:

```json
{
  "error": "Description of the error"
}
```

| Status Code | Usage                          |
|-------------|--------------------------------|
| 200 OK      | Successful retrieval           |
| 201 Created | Expense created successfully   |
| 204 No Content | Expense deleted successfully|
| 400 Bad Request | Validation error            |
| 404 Not Found | Resource not found            |
| 500 Internal Server Error | Unexpected error   |

## Project Structure

```
expense-tracker-api/
│
├── README.md
├── AI_NOTES.md
├── package.json
├── expenses.json
│
├── src/
│   ├── app.js              # Express app configuration
│   ├── server.js           # Server entry point
│   ├── swagger.js          # Swagger/OpenAPI configuration
│   │
│   ├── routes/
│   │   └── expenses.js     # Route definitions
│   │
│   ├── controllers/
│   │   └── expenseController.js  # Request handlers
│   │
│   ├── services/
│   │   └── expenseService.js     # Business logic
│   │
│   ├── middleware/
│   │   └── validateExpense.js    # Input validation
│   │
│   └── utils/
│       └── fileStorage.js        # JSON file read/write
│
└── tests/
    └── expense.test.js     # Integration tests
```

## Bonus Feature: Swagger Documentation

Interactive API documentation is available at:

```
http://localhost:3000/api-docs
```

All endpoints are documented with request bodies, parameters, response schemas, and status codes.
