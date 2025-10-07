import { Routes, Route, Navigate, Link } from 'react-router-dom'
import Home from './pages/Home.jsx'
import Login from './pages/Login.jsx'
import Signup from './pages/Signup.jsx'
import PatientDashboard from './pages/PatientDashboard.jsx'
import DoctorDashboard from './pages/DoctorDashboard.jsx'
import AdminDashboard from './pages/AdminDashboard.jsx'
import { AuthProvider, useAuth } from './context/AuthContext.jsx'

function ProtectedRoute({ children, role }) {
  const { user } = useAuth()
  if (!user) return <Navigate to="/login" replace />
  if (role && user.role !== role) return <Navigate to="/" replace />
  return children
}

function Nav() {
  const { user, logout } = useAuth()
  return (
    <nav className="nav">
      <Link to="/" className="logo">VeerCare</Link>
      <div className="grow" />
      <Link to="/">Home</Link>
      {!user && (<>
        <Link to="/login">Login</Link>
        <Link to="/signup" className="btn">Sign up</Link>
      </>)}
      {user && (<>
        {user.role === 'admin' && <Link to="/admin">Admin</Link>}
        {user.role === 'doctor' && <Link to="/doctor">Doctor</Link>}
        {user.role === 'patient' && <Link to="/dashboard">Dashboard</Link>}
        <button className="btn" onClick={logout}>Logout</button>
      </>)}
    </nav>
  )
}

export default function App() {
  return (
    <AuthProvider>
      <Nav />
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/login" element={<Login />} />
        <Route path="/signup" element={<Signup />} />
        <Route path="/dashboard" element={<ProtectedRoute><PatientDashboard /></ProtectedRoute>} />
        <Route path="/admin" element={<ProtectedRoute role="admin"><AdminDashboard /></ProtectedRoute>} />
        <Route path="/doctor" element={<ProtectedRoute role="doctor"><DoctorDashboard /></ProtectedRoute>} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </AuthProvider>
  )
}


