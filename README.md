# Online Library Management System

A complete full-stack library management system with role-based access control, book management, issue/return tracking, and fine calculation.

## Tech Stack

### Frontend
- React 18
- Tailwind CSS
- React Router DOM
- Axios
- React Toastify

### Backend
- Node.js
- Express.js
- MySQL
- JWT (JSON Web Tokens)
- bcryptjs
- CORS

## Features

### Authentication
- User registration and login
- JWT-based authentication
- Role-based access control (Admin/User)
- Protected routes

### Admin Features
- Dashboard with statistics (total books, users, issued books, overdue books, fine collection)
- Book management (CRUD operations)
- User management (view, edit, delete users, change passwords)
- View active book issues
- View overdue books
- Category management

### User Features
- Browse and search books with filters and pagination
- Issue books (maximum 5 active books per user)
- Return books with automatic fine calculation
- View borrowed books with due dates
- View borrow history
- View and pay fines
- User dashboard with borrowed books, fines, and history

### Book Management
- Add, edit, delete books
- Book details: title, author, ISBN, category, quantity, cover image, description, publisher, publication year
- Search by title, author, or ISBN
- Filter by category
- Sort by various criteria
- Pagination

### Fine Calculation
- Automatic fine calculation for overdue returns
- Fine rate: ₹5 per day
- Fine payment tracking

## Project Structure

```
library-management-system/
├── backend/
│   ├── database/
│   │   └── schema.sql
│   ├── src/
│   │   ├── config/
│   │   │   └── database.js
│   │   ├── controllers/
│   │   │   ├── authController.js
│   │   │   ├── bookController.js
│   │   │   ├── userController.js
│   │   │   ├── issueController.js
│   │   │   └── dashboardController.js
│   │   ├── middleware/
│   │   │   ├── auth.js
│   │   │   └── errorHandler.js
│   │   ├── routes/
│   │   │   ├── authRoutes.js
│   │   │   ├── bookRoutes.js
│   │   │   ├── userRoutes.js
│   │   │   ├── issueRoutes.js
│   │   │   └── dashboardRoutes.js
│   │   ├── utils/
│   │   │   └── validation.js
│   │   └── server.js
│   ├── .env
│   ├── .env.example
│   └── package.json
└── frontend/
    ├── public/
    │   └── index.html
    ├── src/
    │   ├── components/
    │   │   └── Navbar.js
    │   ├── context/
    │   │   └── AuthContext.js
    │   ├── pages/
    │   │   ├── Login.js
    │   │   ├── Register.js
    │   │   ├── AdminDashboard.js
    │   │   ├── UserDashboard.js
    │   │   ├── Books.js
    │   │   ├── BookManagement.js
    │   │   └── UserManagement.js
    │   ├── services/
    │   │   └── api.js
    │   ├── App.js
    │   ├── index.css
    │   └── index.js
    ├── package.json
    ├── tailwind.config.js
    └── postcss.config.js
```

## Setup Instructions

### Prerequisites
- Node.js (v14 or higher)
- MySQL (v5.7 or higher)
- npm or yarn

### Database Setup

1. Create a MySQL database:
```sql
CREATE DATABASE library_management;
```

2. Import the database schema:
```bash
mysql -u root -p library_management < backend/database/schema.sql
```

Or run the SQL file manually in your MySQL client.

### Backend Setup

1. Navigate to the backend directory:
```bash
cd backend
```

2. Install dependencies:
```bash
npm install
```

3. Configure environment variables:
- Copy `.env.example` to `.env`
- Update the following values in `.env`:
```
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=your_mysql_password
DB_NAME=library_management
JWT_SECRET=your_jwt_secret_key
```

4. Start the backend server:
```bash
npm start
```

For development with auto-reload:
```bash
npm run dev
```

The backend will run on `http://localhost:5000`

### Frontend Setup

1. Navigate to the frontend directory:
```bash
cd frontend
```

2. Install dependencies:
```bash
npm install
```

3. Start the React development server:
```bash
npm start
```

The frontend will run on `http://localhost:3000`

## Default Credentials

### Admin User
- Email: `admin@library.com`
- Password: `admin123`

**Important:** Change the default admin password after first login for security.

## API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user
- `GET /api/auth/profile` - Get user profile (protected)
- `PUT /api/auth/profile` - Update user profile (protected)

### Books
- `GET /api/books` - Get all books with search, filter, sort, pagination
- `GET /api/books/:id` - Get single book by ID
- `POST /api/books` - Create new book (admin only)
- `PUT /api/books/:id` - Update book (admin only)
- `DELETE /api/books/:id` - Delete book (admin only)
- `GET /api/books/categories` - Get all categories
- `POST /api/books/categories` - Create category (admin only)

### Users (Admin Only)
- `GET /api/users` - Get all users
- `GET /api/users/:id` - Get single user
- `PUT /api/users/:id` - Update user
- `DELETE /api/users/:id` - Delete user
- `PUT /api/users/:id/password` - Change user password

### Issues
- `POST /api/issues/issue` - Issue a book (protected)
- `POST /api/issues/return` - Return a book (protected)
- `GET /api/issues/my-books` - Get user's borrowed books (protected)
- `GET /api/issues/history` - Get user's borrow history (protected)
- `GET /api/issues/fines` - Get user's fine status (protected)
- `POST /api/issues/pay-fine` - Pay fine (protected)
- `GET /api/issues/active` - Get all active issues (admin only)
- `GET /api/issues/overdue` - Get overdue books (admin only)

### Dashboard (Admin Only)
- `GET /api/dashboard/stats` - Get dashboard statistics
- `GET /api/dashboard/monthly-stats` - Get monthly statistics
- `GET /api/dashboard/category-stats` - Get category statistics

## Usage

### For Admins
1. Login with admin credentials
2. Access admin dashboard to view statistics
3. Manage books (add, edit, delete)
4. Manage users (view, edit, delete, change passwords)
5. View active issues and overdue books

### For Users
1. Register a new account or login
2. Browse books with search and filters
3. Issue books (max 5 at a time)
4. View borrowed books and due dates
5. Return books before due date to avoid fines
6. Pay any accumulated fines
7. View borrow history

## Fine Calculation

- Fine is calculated when a book is returned after the due date
- Fine rate: ₹5 per day
- Fine = (days overdue) × ₹5
- Users can view and pay fines from their dashboard

## Security Features

- Password hashing with bcrypt
- JWT token-based authentication
- Protected routes with middleware
- Role-based access control
- Input validation
- SQL injection prevention with parameterized queries
- CORS configuration

## Development

### Backend
- Express.js for server
- MySQL2 for database connection
- JWT for authentication
- bcryptjs for password hashing

### Frontend
- React for UI
- Tailwind CSS for styling
- React Router for navigation
- Axios for API calls
- Context API for state management

## License

This project is for educational purposes.

## Support

For issues or questions, please refer to the code comments or contact the development team.
