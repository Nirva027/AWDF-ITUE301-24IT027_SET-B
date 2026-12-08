import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { apiRequest } from '../api.js'
import AppointmentCard from '../components/AppointmentCard.jsx'
import useAuth from '../context/useAuth.js'

const appointmentStatuses = [
  'booked',
  'checked-in',
  'in-consultation',
  'completed',
  'cancelled',
]

function MyAppointmentsPage() {
  const { token, logout } = useAuth()
  const navigate = useNavigate()
  const [appointments, setAppointments] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [statusFilter, setStatusFilter] = useState('All')
  const [visitTypeFilter, setVisitTypeFilter] = useState('All')

  useEffect(() => {
    let active = true
    apiRequest('/appointments/my', { token })
      .then((result) => {
        if (!Array.isArray(result)) {
          throw new Error('The appointments response must be an array.')
        }
        if (active) {
          setAppointments(result)
        }
      })
      .catch((requestError) => {
        if (!active) {
          return
        }
        if (requestError.status === 401) {
          logout()
          navigate('/', { replace: true })
          return
        }
        setError('Unable to load your appointments. Please try again.')
      })
      .finally(() => {
        if (active) {
          setLoading(false)
        }
      })

    return () => {
      active = false
    }
  }, [token, logout, navigate])

  async function cancelAppointment(appointmentNo) {
    const appointment = appointments.find(
      (item) => item.appointmentNo === appointmentNo,
    )
    if (!appointment?._id) {
      setError('Unable to cancel this appointment. Please try again.')
      return
    }

    setError('')
    try {
      const result = await apiRequest(
        `/appointments/${encodeURIComponent(appointment._id)}/cancel`,
        { method: 'PATCH', token },
      )
      const updatedAppointment = result.appointment ?? result
      if (!updatedAppointment || typeof updatedAppointment !== 'object') {
        throw new Error('The cancellation response is invalid.')
      }
      setAppointments((current) =>
        current.map((item) =>
          item._id === appointment._id
            ? { ...item, ...updatedAppointment }
            : item,
        ),
      )
    } catch (requestError) {
      if (requestError.status === 401) {
        logout()
        navigate('/', { replace: true })
        return
      }
      setError(requestError.message)
    }
  }

  const filteredAppointments = appointments.filter(
    (appointment) =>
      (statusFilter === 'All' || appointment.status === statusFilter) &&
      (visitTypeFilter === 'All' || appointment.visitType === visitTypeFilter),
  )

  return (
    <section className="page-section">
      <div className="page-heading">
        <div>
          <p className="eyebrow">YOUR CARE, ALL IN ONE PLACE</p>
          <h1>My appointments</h1>
          <p className="muted-copy">Review upcoming and past clinic visits.</p>
        </div>
      </div>
      <div className="appointment-filters">
        <label>
          Status
          <select
            onChange={(event) => setStatusFilter(event.target.value)}
            value={statusFilter}
          >
            <option>All</option>
            {appointmentStatuses.map((status) => (
              <option key={status} value={status}>{status}</option>
            ))}
          </select>
        </label>
        <label>
          Visit type
          <select
            onChange={(event) => setVisitTypeFilter(event.target.value)}
            value={visitTypeFilter}
          >
            <option>All</option>
            <option value="in-person">in-person</option>
            <option value="video">video</option>
          </select>
        </label>
      </div>
      {loading && (
        <div className="notice" role="status">Loading your appointments…</div>
      )}
      {error && <p className="error-message" role="alert">{error}</p>}
      {!loading && !error && appointments.length === 0 && (
        <div className="empty-state">
          <span className="empty-icon" aria-hidden="true">＋</span>
          <h2>No appointments yet</h2>
          <p>Book a visit with one of our specialists to see it here.</p>
        </div>
      )}
      {!loading && !error && appointments.length > 0 &&
        filteredAppointments.length === 0 && (
          <div className="empty-state">
            <h2>No matching appointments</h2>
            <p>Try changing one or both filters.</p>
          </div>
        )}
      <div className="appointment-list">
        {filteredAppointments.map((appointment) => (
          <AppointmentCard
            key={appointment._id || appointment.appointmentNo}
            appointmentNo={appointment.appointmentNo}
            date={appointment.date}
            doctorName={
              appointment.doctorName || appointment.doctorId?.name || ''
            }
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
