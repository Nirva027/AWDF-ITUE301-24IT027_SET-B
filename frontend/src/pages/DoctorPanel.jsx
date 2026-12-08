import { useEffect, useState } from 'react'
import { apiRequest } from '../api.js'
import AppointmentCard from '../components/AppointmentCard.jsx'
import useAuth from '../context/useAuth.js'

const nextStatus = {
  booked: ['checked-in', 'Check in'],
  'checked-in': ['in-consultation', 'Start consultation'],
  'in-consultation': ['completed', 'Complete visit'],
}

function DoctorPanel() {
  const { token } = useAuth()
  const [appointments, setAppointments] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    let active = true
    apiRequest('/appointments/doctor', { token })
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

  async function advanceAppointment(appointmentNo, status) {
    setLoading(true)
    setError('')
    try {
      await apiRequest(
        `/appointments/${encodeURIComponent(appointmentNo)}/status`,
        {
          method: 'PATCH',
          token,
          body: JSON.stringify({ status }),
        },
      )
      const appointments = await apiRequest('/appointments/doctor', { token })
      setAppointments(appointments)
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
          <p className="eyebrow">CLINIC WORKSPACE</p>
          <h1>Doctor panel</h1>
          <p className="muted-copy">Manage today’s patient visits and progress.</p>
        </div>
        <span className="heading-icon" aria-hidden="true">✚</span>
      </div>
      {loading && <div className="notice" role="status">Loading appointments…</div>}
      {error && <p className="error-message" role="alert">{error}</p>}
      {!loading && !error && appointments.length === 0 && (
        <div className="empty-state">
          <h2>Your schedule is clear</h2>
          <p>Appointments assigned to you will appear here.</p>
        </div>
      )}
      <div className="appointment-list">
        {appointments.map((appointment) => {
          const action = nextStatus[appointment.status]
          return (
            <div className="doctor-appointment" key={appointment.appointmentNo}>
              <AppointmentCard
                appointmentNo={appointment.appointmentNo}
                date={appointment.date}
                doctorName={appointment.doctorName}
                fee={appointment.fee}
                status={appointment.status}
                timeSlot={appointment.timeSlot}
                visitType={appointment.visitType}
              />
              <p className="patient-name">Patient: {appointment.patientName}</p>
              {action && (
                <button
                  className="button button-primary doctor-action"
                  onClick={() => advanceAppointment(appointment.appointmentNo, action[0])}
                  type="button"
                >
                  {action[1]}
                </button>
              )}
            </div>
          )
        })}
      </div>
    </section>
  )
}

export default DoctorPanel
