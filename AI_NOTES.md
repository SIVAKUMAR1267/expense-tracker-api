# AI Assistance Notes

## Overview

AI was used as a development assistant throughout this assignment to accelerate implementation, review design decisions, and improve documentation. Every AI-generated suggestion was reviewed, integrated, and validated before being included in the final solution.

The goal was not to rely on AI for a finished product, but to use it as a productivity tool while ensuring the final implementation met the assignment requirements.

---

## How AI Was Used

### Project Architecture

AI helped design a simple layered architecture consisting of:

* Routes
* Controllers
* Services
* Validation middleware
* File storage utilities

This structure keeps request handling, business logic, validation, and persistence separate, making the project easier to maintain and test.

---

### API Implementation

AI assisted in generating the initial implementation of the REST endpoints.

The generated code was reviewed and adapted to ensure it matched the assignment requirements and followed consistent API design.

Implemented endpoints include:

* Create an expense
* Retrieve all expenses
* Filter expenses by category
* Calculate total expenses
* Delete an expense

---

### Validation

AI suggested the initial validation logic, which was refined to improve correctness and user experience.

Changes made include:

* Required validation for `title`, `amount`, and `category`
* Positive numeric validation for `amount`
* Support for an optional `date`
* Validation of custom dates when supplied
* Additional checks to reject invalid calendar dates (for example, `2026-02-30`)

---

### Automatic Date Handling

AI suggested allowing the `date` field to be optional.

The implementation was modified so that:

* If no date is supplied, today's date is automatically assigned.
* If a custom date is supplied, it is validated before being stored.

This keeps the API easy to use while still allowing historical expenses to be recorded.

---

### Filtering and Total Calculation

AI assisted with implementing:

* Category filtering
* Total expense calculation

The implementation was refined to:

* Perform case-insensitive category matching
* Ignore leading and trailing whitespace
* Reuse filtering logic when calculating totals instead of duplicating code

---

### Swagger Documentation

AI helped generate the initial OpenAPI documentation.

The documentation was then expanded to include:

* Request schemas
* Response schemas
* Query parameters
* Example requests
* Example responses
* Status codes

The documentation was verified using Swagger UI.

---

### Testing

AI helped draft the initial Jest and Supertest integration tests.

The test suite was then expanded and refined to improve coverage and verify application behavior across common and edge-case scenarios.

The final suite covers:

* Expense creation
* Automatic date assignment
* Custom dates
* Validation failures
* Category filtering
* Total calculation
* Deletion
* Error responses

---

## Manual Review and Validation

Before submission, the following checks were performed manually:

* Verified all API endpoints return the expected HTTP status codes.
* Confirmed data persists correctly in the local JSON file.
* Tested automatic date assignment when the date field is omitted.
* Tested custom date validation using valid and invalid dates.
* Verified category filtering is case-insensitive.
* Verified total calculations for all expenses and individual categories.
* Confirmed deletion removes the correct expense.
* Executed the complete Jest test suite successfully.
* Reviewed the Swagger documentation to ensure every endpoint, parameter, and response is documented correctly.

---

## AI Suggestions That Were Not Used

Several AI suggestions were intentionally rejected because they added unnecessary complexity for this assignment.

These include:

* Database integration (MongoDB/PostgreSQL)
* Authentication and authorization
* Logging frameworks
* Rate limiting
* CORS configuration
* Environment variable management
* Validation libraries such as Joi or express-validator

The assignment explicitly allows JSON file storage and focuses on implementing a small REST API. Keeping the solution lightweight makes it easier to understand while remaining fully compliant with the requirements.

---

## Final Notes

AI significantly accelerated development by assisting with implementation, testing, and documentation. However, all generated code was reviewed, integrated, and validated before submission. The final solution reflects deliberate implementation choices to keep the project simple, maintainable, and aligned with the assignment specification rather than including unnecessary features.
