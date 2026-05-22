// frontend/src/router/index.jsx
import { createBrowserRouter, Navigate } from 'react-router-dom';
import Login from '../views/Login';
import Register from '../views/Register';
import StudentDashboard from '../views/StudentDashboard';
import TeacherDashboard from '../views/TeacherDashboard';

export const router = createBrowserRouter([
  { path: "/login", element: <Login /> },
  { path: "/register", element: <Register /> },
  {
    path: "/student",
    element: localStorage.getItem('role') === 'student' ? <StudentDashboard /> : <Navigate to="/login" />
  },
  {
    path: "/teacher",
    element: localStorage.getItem('role') === 'teacher' ? <TeacherDashboard /> : <Navigate to="/login" />
  }
]);

