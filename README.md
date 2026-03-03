# Employee Management System

A full-stack web application for managing employees and tasks, built with Angular and Node.js.

## 🚀 Features

- **Authentication**: Secure login/register with JWT tokens
- **Employee Management**: Complete CRUD operations for employees
- **Task Management**: Create, assign, and track tasks
- **Dashboard**: Analytics and visualizations
- **Role-based Access**: Admin, Manager, and Employee roles
- **Responsive Design**: Works on desktop and mobile

## 🛠️ Tech Stack

### Frontend
- Angular 17
- Angular Material
- TypeScript
- Chart.js (for dashboard graphs)

### Backend
- Node.js
- Express.js
- TypeScript
- MongoDB
- JWT Authentication
- bcryptjs

## 📋 Prerequisites

- Node.js (v18 or higher)
- MongoDB (installed and running)
- npm or yarn

## 🚀 Installation

### 1. Clone the repository
```bash
git clone <repository-url>
cd employee-management-system
```

### 2. Install Backend Dependencies
```bash
cd backend
npm install
```

### 3. Install Frontend Dependencies
```bash
cd ../frontend
npm install
```

### 4. Environment Setup

#### Backend Environment
Create a `.env` file in the `backend` directory:
```env
# Server Configuration
PORT=3000
NODE_ENV=development

# Database
MONGODB_URI=mongodb://localhost:27017/employee_management

# JWT
JWT_SECRET=your_super_secret_jwt_key_here_change_in_production
JWT_EXPIRES_IN=7d

# CORS
FRONTEND_URL=http://localhost:4200
```

#### Frontend Environment
The frontend is configured to connect to `http://localhost:3000/api` by default.

### 5. Start MongoDB
Make sure MongoDB is running on your system:
```bash
# For Windows
net start MongoDB

# For macOS/Linux
sudo systemctl start mongod
```

## 🏃‍♂️ Running the Application

### Start Backend Server
```bash
cd backend
npm run dev
```
The backend will run on `http://localhost:3000`

### Start Frontend Development Server
Open a new terminal:
```bash
cd frontend
npm start
```
The frontend will run on `http://localhost:4200`

## 📱 Usage

### Default Admin Account
After starting the application, you can register a new user with admin role or create one directly in the database.

### Accessing the Application
1. Open your browser and go to `http://localhost:4200`
2. Register a new account or login
3. Navigate through the dashboard, employees, and tasks sections

## 🏗️ Project Structure

```
employee-management-system/
├── backend/                 # Node.js + Express
│   ├── src/
│   │   ├── controllers/     # Route logic
│   │   ├── models/          # Database models
│   │   ├── routes/          # API endpoints
│   │   ├── middleware/      # Auth, validation
│   │   ├── config/          # DB configuration
│   │   └── utils/           # Helper functions
│   ├── package.json
│   └── .env
├── frontend/                # Angular
│   ├── src/
│   │   ├── app/
│   │   │   ├── auth/        # Login/Register
│   │   │   ├── employees/   # Employee management
│   │   │   ├── tasks/       # Task management
│   │   │   ├── dashboard/   # Analytics
│   │   │   ├── shared/      # Shared components
│   │   │   └── core/        # Services, guards
│   │   └── assets/
│   ├── package.json
│   └── angular.json
└── README.md
```

## 🔐 API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user
- `GET /api/auth/me` - Get current user

### Employees
- `GET /api/employees` - Get all employees
- `GET /api/employees/:id` - Get employee by ID
- `POST /api/employees` - Create employee (Admin/Manager)
- `PUT /api/employees/:id` - Update employee (Admin/Manager)
- `DELETE /api/employees/:id` - Delete employee (Admin only)

### Tasks
- `GET /api/tasks` - Get all tasks
- `GET /api/tasks/:id` - Get task by ID
- `POST /api/tasks` - Create task (Admin/Manager)
- `PUT /api/tasks/:id` - Update task (Admin/Manager)
- `PATCH /api/tasks/:id/status` - Update task status
- `DELETE /api/tasks/:id` - Delete task (Admin only)

### Dashboard
- `GET /api/dashboard/stats` - Get dashboard statistics
- `GET /api/dashboard/performance` - Get employee performance
- `GET /api/dashboard/trends` - Get task trends

## 🎨 UI Components

The application uses Angular Material for consistent and professional UI components including:
- Navigation and layout
- Forms and inputs
- Tables and data display
- Charts and visualizations
- Notifications and dialogs

## 🔧 Development

### Adding New Features
1. Backend: Add routes in `/backend/src/routes/`
2. Frontend: Create components in respective feature modules
3. Update models and services as needed

### Building for Production
```bash
# Backend
cd backend
npm run build

# Frontend
cd frontend
npm run build
```

## 🐛 Troubleshooting

### Common Issues

1. **MongoDB Connection Error**
   - Ensure MongoDB is running
   - Check connection string in `.env` file

2. **CORS Issues**
   - Verify `FRONTEND_URL` in backend `.env`
   - Check if frontend is running on correct port

3. **JWT Token Issues**
   - Clear browser localStorage
   - Check JWT_SECRET in backend `.env`

4. **Port Conflicts**
   - Change PORT in backend `.env` if 3000 is occupied
   - Angular CLI will automatically find available port for frontend

## 📝 License

This project is licensed under the MIT License.

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Commit your changes
4. Push to the branch
5. Create a Pull Request

## 📞 Support

For any issues or questions, please create an issue in the repository.
