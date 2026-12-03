# Client & Service Request Management System

A full-stack web application for managing client service requests, tracking request status, and managing access through role-based authentication.

## 1. Project Overview

The Client & Service Request Management System allows authorized users to create, view, search, filter, update, and manage client service requests.

The application has two roles:

- **Admin:** Full access to service requests, including deleting records.
- **Staff:** Can view, create, and update service requests but cannot delete them.

The application uses JWT authentication with HTTP-only cookies to maintain secure user sessions.

## 2. Technology Stack

### Frontend
- Next.js 16
- React 19
- JavaScript
- Tailwind CSS 4
- Lucide React

### Backend
- Node.js
- Express.js 5
- MySQL
- mysql2
- JWT (JSON Web Tokens)
- bcryptjs
- cookie-parser
- CORS

## 3. Project Structure

```text
client-service-management/
│
├── backend/
│   ├── config/
│   │   └── db.js
│   │
│   ├── controllers/
│   │   ├── authController.js
│   │   ├── dashboardController.js
│   │   └── requestController.js
│   │
│   ├── middleware/
│   │   ├── authMiddleware.js
│   │   └── errorHandler.js
│   │
│   ├── routes/
│   │   ├── authRoutes.js
│   │   ├── dashboardRoutes.js
│   │   └── requestRoutes.js
│   │
│   ├── .env
│   ├── package.json
│   └── server.js
│
├── frontend/
│   ├── app/
│   │   ├── login/
│   │   ├── requests/
│   │   ├── page.js
│   │   ├── layout.js
│   │   └── globals.css
│   │
│   ├── components/
│   ├── services/
│   │   └── requestApi.js
│   ├── public/
│   └── package.json
│
└── README.md
```

## 4. Implemented Features

### Authentication and Authorization
- Login using email and password.
- Password verification using bcrypt.
- JWT-based authentication.
- JWT stored in an HTTP-only cookie.
- Session persistence after refreshing the page.
- Logout functionality.
- Protected frontend routes.
- Backend authentication middleware.
- Role-based access control for Admin and Staff.

### Dashboard
- Dashboard statistics.
- Total service request overview.
- Service request listing.
- Search by client name and company name.
- Filter by request status.
- Filter by service type.
- Server-side pagination.
- Sorting by creation date and due date.
- CSV export of service requests.

### Service Request Management
- Create a new service request.
- View service request details.
- Update an existing service request.
- Delete service requests (Admin only).
- Form validation.
- Email validation.
- Status and priority validation.
- Due date validation.

## 5. Database Setup

The application uses MySQL.

Create the database:

```sql
CREATE DATABASE client_service_db;

USE client_service_db;
```

### Users Table

Stores user credentials and role information.

```sql
CREATE TABLE users (
    id INT AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    email VARCHAR(150) NOT NULL UNIQUE,
    password_hash VARCHAR(255) NOT NULL,
    role ENUM('Admin', 'Staff') NOT NULL DEFAULT 'Staff',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

### Service Requests Table

Stores client service request information.

```sql
CREATE TABLE service_requests (
    id INT AUTO_INCREMENT PRIMARY KEY,
    client_name VARCHAR(150) NOT NULL,
    email VARCHAR(150) NOT NULL,
    company_name VARCHAR(150) NOT NULL,
    service_type ENUM(
        'Bookkeeping',
        'Payroll',
        'Tax Filing',
        'CFO Advisory',
        'Business Incorporation'
    ) NOT NULL,
    description TEXT NOT NULL,
    priority ENUM('Low', 'Medium', 'High') NOT NULL,
    status ENUM('Pending', 'In Progress', 'Completed') NOT NULL,
    due_date DATE NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

**Note:** These definitions document the application's expected database fields. If your existing MySQL tables use different column types or constraints, use the actual database definitions when recreating the database.

### Database Configuration

Create a `.env` file inside the `backend` directory:

```env
PORT=5000

DB_HOST=localhost
DB_USER=root
DB_PASSWORD=your_mysql_password
DB_NAME=client_service_db
DB_PORT=3306

JWT_SECRET=your_secure_random_secret
JWT_EXPIRES_IN=1d

NODE_ENV=development
```

Do not commit the `.env` file or expose database credentials.

## 6. Installation and Setup

### Prerequisites

Install the following:

- Node.js
- npm
- MySQL Server
- Git

### Step 1: Clone the Repository

```bash
git clone https://github.com/sameer-dixit/client-service-management.git

cd client-service-management
```

### Step 2: Set Up the Database

1. Start MySQL Server.
2. Create the `client_service_db` database.
3. Execute the two table creation scripts above.
4. Add the required Admin and Staff users with bcrypt-hashed passwords.
5. Add sample service request records if needed.

### Step 3: Start the Backend

```bash
cd backend

npm install

npm run dev
```

The backend runs at:

`http://localhost:5000`

Health check:

`http://localhost:5000/`

Expected response:

```json
{
  "message": "Client Service Management API is running"
}
```

### Step 4: Start the Frontend

Open another terminal:

```bash
cd frontend

npm install

npm run dev
```

The frontend runs at:

`http://localhost:3000`

Open the application in your browser:

`http://localhost:3000`

Unauthenticated users are redirected to the login page.

## 7. API Endpoints

Base URL: `http://localhost:5000/api`

### Authentication

| Method | Endpoint | Description |
|---|---|---|
| POST | `/auth/login` | Authenticate user |
| POST | `/auth/logout` | Logout user |
| GET | `/auth/me` | Get current authenticated user |

### Dashboard

| Method | Endpoint | Description |
|---|---|---|
| GET | `/dashboard` | Retrieve dashboard statistics |

### Service Requests

| Method | Endpoint | Description |
|---|---|---|
| GET | `/requests` | Retrieve service requests |
| GET | `/requests/:id` | Retrieve a request by ID |
| POST | `/requests` | Create a service request |
| PUT | `/requests/:id` | Update a service request |
| DELETE | `/requests/:id` | Delete a service request |

### Supported Query Parameters

The GET `/requests` endpoint supports:

| Parameter | Description |
|---|---|
| `search` | Search by client or company name |
| `status` | Filter by request status |
| `service_type` | Filter by service type |
| `page` | Page number |
| `limit` | Records per page |
| `sortBy` | `created_at` or `due_date` |
| `sortOrder` | `asc` or `desc` |

Example:

```text
GET /api/requests?page=1&limit=5&sortBy=due_date&sortOrder=asc
```

## 8. Role-Based Access Control

| Operation | Admin | Staff |
|---|---|---|
| Login | Yes | Yes |
| View dashboard | Yes | Yes |
| View requests | Yes | Yes |
| Create requests | Yes | Yes |
| Update requests | Yes | Yes |
| Delete requests | Yes | No |

Backend authorization is enforced through authentication and role-checking middleware.

Unauthenticated requests return HTTP 401, while unauthorized role actions return HTTP 403.

## 9. Validation and Security

- Passwords are stored as bcrypt hashes.
- JWT authentication uses HTTP-only cookies.
- Protected API routes require authentication.
- Role permissions are enforced on the backend.
- SQL queries use parameterized statements.
- Sorting columns are restricted using an allowlist.
- Request data is validated before database operations.
- CORS is configured to allow the frontend origin.

## 10. Testing Performed

The following functionality has been tested during local development:

- Admin and Staff login.
- Invalid login credentials.
- Authentication persistence after refresh.
- Logout and protected route redirection.
- Dashboard access for both roles.
- Service request CRUD operations.
- Staff deletion restriction.
- Admin deletion permission.
- Search and filtering.
- Server-side pagination.
- Sorting by due date.
- CSV export.
- Backend API testing using Postman.

## 11. Deployment Status

The source code is available on GitHub:

https://github.com/sameer-dixit/client-service-management

The frontend production build has been tested successfully using:

```bash
cd frontend
npm run build
```

The application currently uses a local MySQL database for development and testing.

A publicly accessible production deployment requires:
- A hosted MySQL database.
- A publicly hosted backend API.
- Production environment variables.
- Frontend API configuration pointing to the deployed backend.
- Production CORS and cookie configuration.

The live deployment is not yet configured.

## 12. Implementation Approach

The application follows a frontend/backend separation.

1. The Next.js frontend provides the user interface and handles user interactions.
2. The frontend communicates with the Express backend through REST APIs.
3. Express routes forward requests to their respective controllers.
4. Authentication middleware verifies JWT cookies.
5. Authorization middleware checks user roles.
6. Controllers validate incoming data and execute parameterized MySQL queries.
7. The backend returns JSON responses to the frontend.
8. The frontend updates the UI based on API responses.

This structure keeps presentation, routing, business logic, authentication, and database operations separated.

## 13. Future Improvements

- Production deployment with hosted MySQL.
- Improved automated testing.
- Enhanced audit logging.
- More advanced dashboard analytics.
- Additional user management functionality.

---

**Repository:** https://github.com/sameer-dixit/client-service-management

**Project:** Client & Service Request Management System
