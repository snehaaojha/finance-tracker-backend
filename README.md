# Finance Tracker (Full Stack)

A full-stack Finance Tracker application that allows users to manage income and expenses, and view financial insights through a dashboard.

---

## Features

### Authentication & Authorization

* User registration and login
* JWT-based authentication
* Role-based access control (admin, viewer)
* Protected routes using middleware

---

### Records Management

* Add income and expense records
* Update and delete records
* Filter by type, category, and date range
* Ownership enforcement (users can only access their own data)

---

### Dashboard

* Total income and expense
* Net balance calculation
* Category-wise breakdown
* Monthly trends
* Recent transactions (last 5)

---

### UI (Basic)

* Login page
* Add record form
* Dashboard view
* Built using HTML, CSS, and Vanilla JavaScript

---

## Tech Stack

### Backend

* Node.js
* Express.js
* MongoDB with Mongoose
* JWT Authentication

### Frontend

* HTML
* CSS
* JavaScript (Fetch API)

---

## Project Structure

```
zorvyn_assignment/
├── finance-backend/
├── frontend/
├── screenshot/
└── README.md
```

---

## Setup Instructions

### 1. Clone the repository

```
git clone https://github.com/snehaaojha/finance-tracker-backend.git
cd finance-tracker-backend
```

---

### 2. Backend Setup

```
cd finance-backend
npm install
```

Create a `.env` file:

```
PORT=5000
MONGO_URI=mongodb://localhost:27017/finance_db
JWT_SECRET=your_secret_key
JWT_EXPIRES_IN=7d
```

Run the backend:

```
npm run dev
```

---

### 3. Frontend Setup

```
cd frontend
npx serve .
```

Open:

```
http://localhost:3000
```

---

## API Endpoints

### Authentication

* POST /api/users/register
* POST /api/users/login

### Users

* GET /api/users (admin only)
* GET /api/users/:id

### Records

* POST /api/records
* GET /api/records
* PUT /api/records/:id
* DELETE /api/records/:id

### Dashboard

* GET /api/dashboard/summary

---

## Testing

* APIs tested using Postman
* Authentication via Bearer Token
* Role-based access verified

---

## Screenshots

### Dashboard

![Dashboard](./screenshot/dashboard.png)

---

## Key Highlights

* Clean backend architecture (MVC pattern)
* Separation of concerns (controllers, services, models)
* Efficient MongoDB aggregation pipelines
* Secure authentication and authorization
* Scalable backend design

---

## Author

Sneha Ojha

---
