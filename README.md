# Client & Service Request Management System

A full-stack web application for managing client service requests, tracking request status, and managing access through role-based authentication.

## 1. Project Overview

The Client & Service Request Management System allows authorized users to create, view, search, filter, update, and manage client service requests.

The application supports two roles:

- **Admin:** Full access to service requests, including deleting records.
- **Staff:** Can view, create, and update service requests but cannot delete them.

The application uses JWT authentication with HTTP-only cookies to maintain user sessions.

## 2. Live Application

| Component | Platform | URL |
|---|---|---|
| Frontend | Netlify | https://clientservicemanagementfinlotax.netlify.app/ |
| Backend API | Render | https://client-service-api.onrender.com/ |
| Source Code | GitHub | https://github.com/sameer-dixit/client-service-management |
| Database | TiDB Cloud | MySQL-compatible cloud database |

**Production API Base URL:**

`https://client-service-api.onrender.com/api`

**Backend Health Check:**

https://client-service-api.onrender.com/

The Render free-tier service may spin down after inactivity. The first request after a period of inactivity may take longer to respond.

Note: Production authentication and cross-origin connectivity should be verified before relying on the live application for testing.

## 3. Technology Stack

### Frontend
- Next.js 16
- React 19
- JavaScript
- Tailwind CSS 4
- Lucide React

### Backend
- Node.js
- Express.js 5
- MySQL / TiDB Cloud
- mysql2
- JWT (JSON Web Tokens)
- bcryptjs
- cookie-parser
- CORS

## 4. Project Structure

```text
client-service-management/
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
│   ├── package.json
│   └── server.js
│
├── frontend/
│   ├── app/
│   ├── components/
│   ├── services/
│   ├── public/
│   └── package.json
│
├── database/
│   └── schema.sql
│
└── README.md
```

## 5. Implemented Features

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

## 6. Database Setup

The application uses MySQL-compatible database storage.

The production application uses TiDB Cloud. For local development, a local MySQL Server can be used.

### Database Information

- Database name: `client_service_db`
- Database engine: MySQL-compatible
- Production database: TiDB Cloud

### Create the Local Database

```sql
CREATE DATABASE client_service_db;
```

### Import the Database Schema

The database structure is provided separately in:

`database/schema.sql`

Import it into your local MySQL database:

```bash
mysql -u root -p client_service_db < database/schema.sql
```

The schema file contains table definitions only. It does not contain production database credentials or production user records.

## 7. Installation and Local Setup

### Prerequisites

Install the following:

- Node.js (LTS version recommended)
- npm
- MySQL Server
- Git

### Step 1: Clone the Repository

```bash
git clone https://github.com/sameer-dixit/client-service-management.git

cd client-service-management
```

### Step 2: Set Up the Database

1. Start your local MySQL Server.
2. Create the `client_service_db` database.
3. Import `database/schema.sql`.
4. Add demo users with bcrypt-hashed passwords if the schema does not already include seed data.

### Step 3: Configure the Backend

Navigate to the backend directory:

```bash
cd backend
npm install
```

Create a `.env` file inside the `backend` directory:

```env
PORT=5000

DB_HOST=localhost
DB_USER=root
DB_PASSWORD=your_mysql_password
DB_NAME=client_service_db
DB_PORT=3306

FRONTEND_URL=http://localhost:3000

NODE_ENV=development
JWT_SECRET=replace_with_a_secure_random_secret
```

Replace the database credentials and JWT secret with your local values.

Start the backend:

```bash
npm start
```

The backend runs at:

`http://localhost:5000`

Verify the backend by opening:

`http://localhost:5000/`

Expected response:

```json
{
  "message": "Client Service Management API is running"
}
```

### Step 4: Configure the Frontend

Open a second terminal and navigate to the frontend directory:

```bash
cd frontend
npm install
```

Create a `.env.local` file inside the `frontend` directory:

```env
NEXT_PUBLIC_API_URL=http://localhost:5000/api
```

Start the frontend:

```bash
npm run dev
```

The frontend runs at:

`http://localhost:3000`

Open the application in your browser:

http://localhost:3000

## 8. API Endpoints

Base URL:

`http://localhost:5000/api`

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

## 9. Role-Based Access Control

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

## Demo Login Credentials

The following accounts are available for reviewers to test the application.

| Role | Email | Password |
|---|---|---|
| Admin | admin@example.com | Admin@123 |
| Staff | staff@example.com | Staff@123 |

### Role-Based Access

- **Admin:** Full access to dashboard, service requests, creation, editing, deletion, and administrative operations.
- **Staff:** Access to service request management with restricted administrative permissions.


## 10. Validation and Security

- Passwords are stored as bcrypt hashes.
- JWT authentication uses HTTP-only cookies.
- Protected API routes require authentication.
- Role permissions are enforced on the backend.
- SQL queries use parameterized statements.
- Sorting columns are restricted using an allowlist.
- Request data is validated before database operations.
- CORS is configured to allow the frontend origin.
- Environment variables are used for sensitive configuration.

Never commit `.env`, `.env.local`, database passwords, JWT secrets, or production database records to GitHub.

## 11. Testing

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

## 12. Deployment Architecture

The application follows a separated frontend/backend deployment architecture.

1. Next.js frontend is hosted on Netlify.
2. Express backend is hosted on Render.
3. MySQL-compatible database is hosted on TiDB Cloud.
4. The frontend communicates with the backend through REST APIs.
5. Backend environment variables configure database access, JWT authentication, and CORS.
6. Frontend environment variables configure the production API URL.

## 13. Implementation Approach

1. The Next.js frontend provides the user interface and handles user interactions.
2. The frontend communicates with the Express backend through REST APIs.
3. Express routes forward requests to their respective controllers.
4. Authentication middleware verifies JWT cookies.
5. Authorization middleware checks user roles.
6. Controllers validate incoming data and execute parameterized MySQL queries.
7. The backend returns JSON responses to the frontend.
8. The frontend updates the UI based on API responses.


---

**GitHub Repository:**  
https://github.com/sameer-dixit/client-service-management

**Live Frontend:**  
https://clientservicemanagementfinlotax.netlify.app/

**Backend API:**  
https://client-service-api.onrender.com/
