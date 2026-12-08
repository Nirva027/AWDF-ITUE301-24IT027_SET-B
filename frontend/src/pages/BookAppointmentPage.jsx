import { useEffect, useMemo, useState } from 'react'
import { apiRequest } from '../api.js'
import useAuth from '../context/useAuth.js'

const timeSlots = [
  '09:00',
  '09:30',
  '10:00',
  '10:30',
  '11:00',
  '11:30',
  '12:00',
  '12:30',
]

function BookAppointmentPage() {
  const { token } = useAuth()
  const [doctors, setDoctors] = useState([])
  const [loadingDoctors, setLoadingDoctors] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')
  const [appointment, setAppointment] = useState({
    doctorId: '',
    date: '',
    timeSlot: '',
    visitType: 'in-person',
  })

  useEffect(() => {
    let active = true
    apiRequest('/doctors')
      .then((result) => {
        if (active) {
          setDoctors(result)
        }
      })
      .catch((requestError) => {
        if (active) {
          setError(requestError.message)
        }
      })
      .finally(() => {
        if (active) {
          setLoadingDoctors(false)
        }
      })

    return () => {
      active = false
    }
  }, [])

  const selectedDoctor = useMemo(
    () => doctors.find((doctor) => doctor._id === appointment.doctorId),
    [doctors, appointment.doctorId],
  )
  const payableFee = selectedDoctor
    ? Math.round(
        selectedDoctor.consultationFee *
          (appointment.visitType === 'video' ? 0.8 : 1),
      )
    : null

  function handleChange(event) {
    const { name, value } = event.target
    setAppointment((current) => ({ ...current, [name]: value }))
    setMessage('')
  }

  async function handleSubmit(event) {
    event.preventDefault()
    setSubmitting(true)
    setError('')
    setMessage('')
    try {
      const result = await apiRequest('/appointments', {
        method: 'POST',
        token,
        body: JSON.stringify(appointment),
      })
      const appointmentNo =
        result.appointment?.appointmentNo ?? result.appointmentNo
      if (!appointmentNo) {
        throw new Error('The booking response is missing the appointment number.')
      }
      setMessage(`Appointment ${appointmentNo} booked successfully.`)
      setAppointment({
        doctorId: '',
        date: '',
        timeSlot: '',
        visitType: 'in-person',
      })
    } catch (requestError) {
      setError(requestError.message)
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <section className="page-section">
      <div className="page-heading">
        <div>
          <p className="eyebrow">PLAN YOUR VISIT</p>
          <h1>Book an appointment</h1>
          <p className="muted-copy">Choose a specialist and a time that works for you.</p>
        </div>
        <span className="heading-icon" aria-hidden="true">＋</span>
      </div>
      <form className="form-card booking-form" onSubmit={handleSubmit}>
        <label>
          Doctor
          <select
            disabled={loadingDoctors}
            name="doctorId"
            onChange={handleChange}
            required
            value={appointment.doctorId}
          >
            <option value="">
              {loadingDoctors ? 'Loading doctors…' : 'Select a doctor'}
            </option>
            {doctors.map((doctor) => (
              <option key={doctor._id} value={doctor._id}>
                Dr. {doctor.name} · {doctor.specialization} · ₹{doctor.consultationFee}
              </option>
            ))}
          </select>
        </label>
        <div className="form-row">
          <label>
            Date
            <input
              name="date"
              onChange={handleChange}
              required
              type="date"
              value={appointment.date}
            />
          </label>
          <label>
            Time slot
            <select
              name="timeSlot"
              onChange={handleChange}
              required
              value={appointment.timeSlot}
            >
              <option value="">Select a time</option>
              {timeSlots.map((timeSlot) => (
                <option key={timeSlot} value={timeSlot}>{timeSlot}</option>
              ))}
            </select>
          </label>
        </div>
        <fieldset className="visit-type-fieldset">
          <legend>Visit type</legend>
          <label className="radio-option">
            <input
              checked={appointment.visitType === 'in-person'}
              name="visitType"
              onChange={handleChange}
              type="radio"
              value="in-person"
            />
            <span><strong>In-person</strong><small>Visit the clinic</small></span>
          </label>
          <label className="radio-option">
            <input
              checked={appointment.visitType === 'video'}
              name="visitType"
              onChange={handleChange}
              type="radio"
              value="video"
            />
            <span><strong>Video</strong><small>Meet your doctor online</small></span>
          </label>
        </fieldset>
        <div className="fee-summary" aria-live="polite">
          <span>Payable fee: <strong>₹{payableFee ?? '—'}</strong></span>
          {appointment.visitType === 'video' && selectedDoctor && (
            <small>Video visits are charged at 80% of the consultation fee.</small>
          )}
        </div>
        {error && <p className="error-message" role="alert">{error}</p>}
        {message && <p className="success-message" role="status">{message}</p>}
        {doctors.length === 0 && !loadingDoctors && !error && (
          <p className="muted-copy">No doctors are currently available.</p>
        )}
        <button
          className="button button-primary button-full"
          disabled={submitting || loadingDoctors || doctors.length === 0}
          type="submit"
        >
          {submitting ? 'Booking appointment…' : 'Confirm appointment'}
        </button>
      </form>
    </section>
  )
}

export default BookAppointmentPage
