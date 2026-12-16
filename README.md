# Library & Book Rental Management System

The application allows users to browse books, search and filter the catalog, create accounts and add books to a rental cart.

## Technology Stack

### Frontend
- React
- Vite
- Tailwind CSS
- React Router
- Axios
- React Context API

### Backend
- Node.js
- Express.js
- MongoDB
- Mongoose
- JWT
- bcrypt
- Multer
- MongoDB GridFS
- Nodemailer

## Implemented Features

### Backend

- User registration and login.
- Password hashing using bcrypt.
- JWT-based authentication and protected API routes.
- Book catalog with 20 seeded books.
- Book cover image upload and retrieval using Multer and MongoDB GridFS.
- Book search by title, author and description.
- Combined category, format and availability filters.
- Pagination.
- User-specific rental cart.
- Cart item addition, quantity updates and removal.
- Guest cart merging API.
- Mock checkout with inventory validation.
- MongoDB transactions for checkout.
- Rental order creation and retrieval.
- Rental confirmation emails using Nodemailer.

### Frontend

- User registration and login pages.
- Authentication state management.
- Protected routes.
- Book catalog page.
- Search, filtering and pagination.
- Individual book details page.
- Book format and quantity selection.
- Rental fee calculation.
- Guest cart using localStorage.
- Authenticated cart using backend APIs.
- Dynamic cart quantity in the navigation bar.

## Prerequisites

- Node.js
- npm
- MongoDB configured as a replica set
- SMTP credentials for testing email functionality

MongoDB replica set configuration is required because the checkout functionality uses database transactions.

## Installation and Setup

### 1. Clone the repository

```bash
git clone <repository-url>
cd <repository-folder>
```

### 2. Configure the backend

```bash
cd backend
npm install
cp .env.example .env
```

Update the `.env` file with the appropriate MongoDB connection string, JWT secret and SMTP credentials.

A JWT secret can be generated using:

```bash
openssl rand -hex 32
```

### 3. Configure MongoDB

Ensure MongoDB is running with replica set support.

For a new local MongoDB installation, start MongoDB with a replica set named `rs0` and initialize it once using the MongoDB shell:

```javascript
rs.initiate({
  _id: "rs0",
  members: [
    { _id: 0, host: "localhost:27017" }
  ]
})
```

The example MongoDB connection string is:

```env
MONGODB_URI=mongodb://127.0.0.1:27017/book_rental?replicaSet=rs0
```

An existing compatible MongoDB replica set can also be used.

### 4. Seed the book catalog

From the backend directory:

```bash
npm run seed
```

This populates the database with 20 sample books and stores their cover images in MongoDB GridFS.

### 5. Start the backend

```bash
npm run dev
```
**OR**
```bash
npm server.js
```


The backend runs at:

```text
http://localhost:8000
```

### 6. Configure and start the frontend

Open another terminal from the project root:

```bash
cd frontend
npm install
cp .env.example .env
npm run dev
```

Ensure the frontend environment variable points to the backend API:

```env
VITE_API_URL=http://localhost:8000/api
```

Open the frontend using the URL displayed by Vite, typically:

```text
http://localhost:5173
```

Protected endpoints require a JWT in the Authorization header:

```text
Authorization: Bearer <token>
```

### Book Catalog Query Example

```text
GET /api/books?search=code&category=Academic&format=Paperback&availability=available&page=1&limit=10
```

### Add to Cart Request Example

```json
{
  "bookId": "<book-id>",
  "format": "Paperback",
  "quantity": 1
}
```

## Rental Business Rules

- Flat rental fee: LKR 200 per copy.
- Rental period: 14 days.
- Rental quantities must be positive integers.
- Rental quantities cannot exceed available inventory.
- Inventory is reduced only after successful checkout.
- The authenticated user's cart is cleared after successful checkout.
- Checkout is simulated and does not process real payments.

## Email Configuration

Nodemailer is used to generate rental confirmation emails following successful checkout.

Ethereal Email is used for development and testing. Test messages can be viewed using the preview URL logged in the backend terminal.

Ethereal Email does not deliver messages to actual recipient inboxes.

## Current Project Status

The backend functionality has been implemented, and the frontend supports authentication, catalog browsing, book details and adding books to the rental cart.

The following frontend features remain incomplete:

- Rental cart page with quantity updates and item removal.
- Automatic guest cart merging after login.
- Checkout page integration.
- Rental order history page.

The corresponding backend APIs are implemented and can be tested independently using an API client such as Postman or curl.

Full end-to-end integration testing remains pending.