import React from 'react';
import { createBrowserRouter, Navigate } from 'react-router-dom';
import MainLayout from './layouts/MainLayout';
import AuthLayout from './layouts/AuthLayout';
import Login from './pages/Login';
import Signup from './pages/Signup';
import Dashboard from './pages/Dashboard';
import Settings from './pages/admin/Settings';
import Employees from './pages/admin/Employees';
import CalendarPage from './pages/CalendarPage';
import RequestsPage from './pages/RequestsPage';
import useAuthStore from './store/useAuthStore';

// Protected Route Wrapper
const ProtectedRoute = ({ children }) => {
    const { isAuthenticated } = useAuthStore();
    if (!isAuthenticated) {
        return <Navigate to="/login" replace />;
    }
    return children;
};

// Public Route Wrapper (redirects to dashboard if already logged in)
const PublicRoute = ({ children }) => {
    const { isAuthenticated } = useAuthStore();
    if (isAuthenticated) {
        return <Navigate to="/" replace />;
    }
    return children;
};

export const router = createBrowserRouter([
    {
        path: '/login',
        element: (
            <PublicRoute>
                <AuthLayout />
            </PublicRoute>
        ),
        children: [
            {
                path: '',
                element: <Login />,
            },
        ],
    },
    {
        path: '/signup',
        element: (
            <PublicRoute>
                <AuthLayout />
            </PublicRoute>
        ),
        children: [
            {
                path: '',
                element: <Signup />,
            },
        ],
    },
    {
        path: '/',
        element: (
            <ProtectedRoute>
                <MainLayout />
            </ProtectedRoute>
        ),
        children: [
            {
                path: '',
                element: <Dashboard />,
            },
            {
                path: 'calendar',
                element: <CalendarPage />,
            },
            {
                path: 'requests',
                element: <RequestsPage />,
            },
            {
                path: 'admin/employees',
                element: <Employees />,
            },
            {
                path: 'admin/settings',
                element: <Settings />,
            },
        ],
    },
]);
