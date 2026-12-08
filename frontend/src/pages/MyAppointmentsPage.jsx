import { useEffect, useState } from 'react'
import { apiRequest } from '../api.js'
import AppointmentCard from '../components/AppointmentCard.jsx'
import useAuth from '../context/useAuth.js'

function MyAppointmentsPage() {
  const { token } = useAuth()
  const [appointments, setAppointments] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let active = true
    apiRequest('/appointments/mine', { token })
      .then((result) => {
        if (active) {
          setAppointments(result)
        }
      })
      .catch((requestError) => {
        if (active) {
          setError(requestError.message)
        }
      })
      .finally(() => {
        if (active) {
          setLoading(false)
        }
      })

    return () => {
      active = false
    }
  }, [token])

  async function cancelAppointment(appointmentNo) {
    setLoading(true)
    setError('')
    try {
      await apiRequest(`/appointments/${encodeURIComponent(appointmentNo)}`, {
        method: 'DELETE',
        token,
      })
      const result = await apiRequest('/appointments/mine', { token })
      setAppointments(result)
    } catch (requestError) {
      setError(requestError.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <section className="page-section">
      <div className="page-heading">
        <div>
          <p className="eyebrow">YOUR CARE, ALL IN ONE PLACE</p>
          <h1>My appointments</h1>
          <p className="muted-copy">Review upcoming and past clinic visits.</p>
        </div>
      </div>
      {loading && <div className="notice" role="status">Loading your appointments…</div>}
      {error && <p className="error-message" role="alert">{error}</p>}
      {!loading && !error && appointments.length === 0 && (
        <div className="empty-state">
          <span className="empty-icon" aria-hidden="true">＋</span>
          <h2>No appointments yet</h2>
          <p>Book a visit with one of our specialists to see it here.</p>
        </div>
      )}
      <div className="appointment-list">
        {appointments.map((appointment) => (
          <AppointmentCard
            key={appointment.appointmentNo}
            appointmentNo={appointment.appointmentNo}
            date={appointment.date}
            doctorName={appointment.doctorName}
            fee={appointment.fee}
            onCancel={cancelAppointment}
            status={appointment.status}
            timeSlot={appointment.timeSlot}
            visitType={appointment.visitType}
          />
        ))}
      </div>
    </section>
  )
}

export default MyAppointmentsPage
