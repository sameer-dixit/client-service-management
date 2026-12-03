# Client & Service Management System

A full-stack web application for managing client service requests, tracking request statuses, monitoring dashboard statistics, and controlling access through role-based authentication.

## Project Overview

The Client & Service Management System provides a centralized interface for managing client information and service requests.

The application supports two user roles:

- **Admin:** Can create, view, update, and delete service requests.
- **Staff:** Can create, view, and update service requests but cannot delete them.

The application uses JWT-based authentication with HTTP-only cookies to protect API endpoints and maintain user sessions.

## Technology Stack

| Layer | Technologies |
|---|---|
| Frontend | Next.js 16, React 19, JavaScript |
| Styling | Tailwind CSS 4, Custom CSS |
| Backend | Node.js, Express.js 5 |
| Database | MySQL |
| Authentication | JWT, bcryptjs, HTTP-only cookies |
| API Communication | REST API, Fetch API |
| Icons | Lucide React |
| Version Control | Git, GitHub |

## Features

### 1. Authentication and Authorization
- Login using email and password.
- Password verification using bcrypt.
- JWT-based authentication.
- HTTP-only cookie-based session management.
- Persistent login across page refreshes.
- Logout functionality.
- Protected frontend routes.
- Backend authentication middleware.
- Role-based access control.

### 2. Dashboard
- Overview of service request statistics.
- Total service requests.
- Pending requests.
- In-progress requests.
- Completed requests.
- Search service requests.
- Filter by status.
- Paginated request listing.
- Sort requests by creation date or due date.
- Export service request records to CSV.

### 3. Service Request Management
- Create new service requests.
- View individual request details.
- Update existing requests.
- Delete requests (Admin only).
- Client information management.
- Service type selection.
- Priority management.
- Request status management.
- Due date validation.
- Email format validation.
- Required-field validation.

### 4. Role-Based Permissions

| Operation | Admin | Staff |
|---|:---:|:---:|
| Login | Yes | Yes |
| View Dashboard | Yes | Yes |
| View Requests | Yes | Yes |
| Create Request | Yes | Yes |
| Edit Request | Yes | Yes |
| Delete Request | Yes | No |
| Search and Filter | Yes | Yes |
| Pagination and Sorting | Yes | Yes |
| Export CSV | Yes | Yes |

Permissions are enforced on the backend through authentication and role-authorization middleware. Hiding restricted UI actions is an additional frontend measure, not the security boundary.

## Application Architecture

The project follows a frontend/backend architecture.

```text
client-service-management/
│
├── frontend/
│   ├── app/
│   │   ├── login/
│   │   │   └── page.js
│   │   ├── requests/
│   │   │   ├── new/
│   │   │   │   └── page.js
│   │   │   └── [id]/
│   │   │       ├── page.js
│   │   │       └── edit/
│   │   │           └── page.js
│   │   ├── layout.js
│   │   ├── page.js
│   │   └── globals.css
│   │
│   ├── components/
│   ├── services/
│   │   └── requestApi.js
│   ├── public/
│   └── package.json
│
├── backend/
│   ├── config/
│   │   └── db.js
│   ├── controllers/
│   │   ├── authController.js
│   │   ├── dashboardController.js
│   │   └── requestController.js
│   ├── middleware/
│   │   ├── authMiddleware.js
│   │   └── errorHandler.js
│   ├── routes/
│   │   ├── authRoutes.js
│   │   ├── dashboardRoutes.js
│   │   └── requestRoutes.js
│   ├── server.js
│   └── package.json
│
└── README.md
```

## Database Schema

The application uses two primary tables: `users` and `service_requests`.

### 1. Users Table

Stores authentication and role information.

| Column | Data Type | Description |
|---|---|---|
| id | INT | Primary key, auto-increment |
| name | VARCHAR(100) | User's name |
| email | VARCHAR(150) | Unique email address |
| password_hash | VARCHAR(255) | Bcrypt password hash |
| role | ENUM('Admin', 'Staff') | User role |
| created_at | TIMESTAMP | Account creation timestamp |

SQL:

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

### 2. Service Requests Table

Stores client and service request information.

| Column | Description |
|---|---|
| id | Unique request identifier |
| client_name | Client's name |
| email | Client's email address |
| company_name | Client's company |
| service_type | Requested service |
| description | Service request description |
| priority | Low, Medium, or High |
| status | Pending, In Progress, or Completed |
| due_date | Request due date |
| created_at | Request creation timestamp |

Reference SQL structure:

```sql
CREATE TABLE service_requests (
    id INT AUTO_INCREMENT PRIMARY KEY,
    client_name VARCHAR(150) NOT NULL,
    email VARCHAR(150) NOT NULL,
    company_name VARCHAR(150) NOT NULL,
    service_type VARCHAR(100) NOT NULL,
    description TEXT NOT NULL,
    priority ENUM('Low', 'Medium', 'High')
        DEFAULT 'Medium',
    status ENUM('Pending', 'In Progress', 'Completed')
        DEFAULT 'Pending',
    due_date DATE NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

The above is a reference schema for the implemented fields. Use the actual table definition from the development database as the authoritative schema when restoring or migrating existing data.

## API Documentation

Base URL:

```text
http://localhost:5000/api
```

### Authentication APIs

| Method | Endpoint | Description | Access |
|---|---|---|---|
| POST | /auth/login | Authenticate user | Public |
| POST | /auth/logout | Logout user | Public |
| GET | /auth/me | Get current user | Authenticated |

Login request:

```json
{
  "email": "admin@example.com",
  "password": "Admin@123"
}
```

### Service Request APIs

| Method | Endpoint | Description | Access |
|---|---|---|---|
| GET | /requests | Get all requests | Admin, Staff |
| GET | /requests/:id | Get request details | Admin, Staff |
| POST | /requests | Create a request | Admin, Staff |
| PUT | /requests/:id | Update a request | Admin, Staff |
| DELETE | /requests/:id | Delete a request | Admin only |

### Dashboard API

| Method | Endpoint | Description | Access |
|---|---|---|---|
| GET | /dashboard | Retrieve dashboard statistics | Admin, Staff |

### Request Listing Query Parameters

The requests API supports:

| Parameter | Description |
|---|---|
| search | Search requests |
| status | Filter by request status |
| service_type | Filter by service type |
| page | Current page number |
| limit | Number of records per page |
| sortBy | Sort by created_at or due_date |
| sortOrder | asc or desc |

Example:

```text
GET /api/requests?page=1&limit=5&status=Pending&sortBy=due_date&sortOrder=asc
```

The response includes request records, pagination metadata, and sorting information.

## Authentication and Security

- Passwords are stored as bcrypt hashes.
- JWT tokens are signed using a server-side secret.
- Authentication tokens are stored in HTTP-only cookies.
- Protected routes verify JWT tokens using middleware.
- Role authorization is checked on the backend.
- SQL queries use parameterized statements.
- CORS is configured to allow the frontend origin.
- Sensitive configuration values are stored in environment variables.

## Local Setup Instructions

### Prerequisites

Install:

- Node.js
- npm
- MySQL Server
- Git

### 1. Clone the Repository

```bash
git clone https://github.com/sameer-dixit/client-service-management.git

cd client-service-management
```

### 2. Configure the Database

Create the database:

```sql
CREATE DATABASE client_service_db;

USE client_service_db;
```

Create the `users` and `service_requests` tables using the schema above.

If you have an existing database export, import it to preserve the original sample records.

### 3. Configure Backend Environment Variables

Create a `.env` file inside the `backend` folder.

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

FRONTEND_URL=http://localhost:3000
```

Use your own database credentials and a strong random JWT secret. Never commit `.env` to GitHub.

### 4. Start the Backend

```bash
cd backend

npm install

npm run dev
```

Backend URL:

```text
http://localhost:5000
```

Health check:

```text
http://localhost:5000/
```

### 5. Start the Frontend

Open another terminal:

```bash
cd frontend

npm install

npm run dev
```

Frontend URL:

```text
http://localhost:3000
```

Open the frontend URL in your browser and sign in.

## Test Credentials

The following development test accounts were used during implementation:

| Role | Email | Password |
|---|---|---|
| Admin | admin@example.com | Admin@123 |
| Staff | staff@example.com | Staff@123 |

These accounts must exist in the database for login to work. Their passwords must be stored as bcrypt hashes, not plain text.

For a public or production deployment, create separate review accounts and change their passwords.

## Testing Performed

The following functionality was tested during development:

- Backend MySQL connectivity.
- Authentication using Postman.
- Successful and unsuccessful login.
- JWT cookie handling.
- Current-user authentication endpoint.
- Logout functionality.
- Protected API access.
- Admin and Staff role permissions.
- Service request CRUD operations.
- Search and status filtering.
- Server-side pagination.
- Sorting by due date.
- Dashboard statistics.
- CSV export.
- Frontend authentication redirects.
- Session persistence after refresh.
- Admin and Staff dashboard access.
- Request details and edit pages.
- New service request form.
- Production frontend build using `npm run build`.

## Production Build Verification

The frontend production build was successfully verified using:

```bash
cd frontend
npm run build
```

The Next.js build completed, generated all application pages, and finished page optimization successfully.

## Deployment Status

The project has been pushed to GitHub:

**Repository:**  
https://github.com/sameer-dixit/client-service-management

Current status:

- Frontend: Production build verified locally.
- Backend: Functional locally.
- Database: Local MySQL.
- Cloud database: Not configured yet.
- Production backend hosting: Pending.
- Netlify frontend deployment: Pending.

A live production URL will be added after deployment and end-to-end verification.

## Author

**Sameer Dixit**

GitHub: https://github.com/sameer-dixit


---

*Client & Service Management System — Full-Stack Development Assignment.*
