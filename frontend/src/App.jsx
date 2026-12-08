import { lazy, Suspense } from 'react'
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom'
import NavBar from './components/NavBar.jsx'
import ProtectedRoute from './components/ProtectedRoute.jsx'
import { AuthProvider } from './context/AuthContext.jsx'
import BookAppointmentPage from './pages/BookAppointmentPage.jsx'
import LoginPage from './pages/LoginPage.jsx'
import MyAppointmentsPage from './pages/MyAppointmentsPage.jsx'
import './App.css'

const DoctorPanel = lazy(() => import('./pages/DoctorPanel.jsx'))

function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <div className="app-shell">
          <NavBar />
          <main className="main-content">
            <Routes>
              <Route path="/" element={<LoginPage />} />
              <Route
                path="/book"
                element={
                  <ProtectedRoute>
                    <BookAppointmentPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/my-appointments"
                element={
                  <ProtectedRoute>
                    <MyAppointmentsPage />
                  </ProtectedRoute>
                }
              />
              <Route
                path="/doctor"
                element={
                  <ProtectedRoute
                    allowedRole="doctor"
                    redirectTo="/my-appointments"
                  >
                    <Suspense
                      fallback={
                        <div className="notice" role="status">
                          Loading doctor tools…
                        </div>
                      }
                    >
                      <DoctorPanel />
                    </Suspense>
                  </ProtectedRoute>
                }
              />
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </main>
          <footer className="site-footer">
            MediSlot Clinic · Care made easier
          </footer>
        </div>
      </BrowserRouter>
    </AuthProvider>
  )
}

export default App
