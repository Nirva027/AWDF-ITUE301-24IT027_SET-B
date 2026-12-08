const statusColors = {
  booked: 'blue',
  'checked-in': 'teal',
  'in-consultation': 'orange',
  completed: 'green',
  cancelled: 'grey',
}

function formatDate(value) {
  const dateValue = String(value ?? '')
  if (!dateValue) {
    return ''
  }

  const dateOnly = dateValue.match(/^(\d{4})-(\d{2})-(\d{2})/)

  if (dateOnly) {
    return `${dateOnly[3]}/${dateOnly[2]}/${dateOnly[1]}`
  }

  const parsedDate = new Date(value)
  if (Number.isNaN(parsedDate.getTime())) {
    return dateValue
  }

  return new Intl.DateTimeFormat('en-GB', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  }).format(parsedDate)
}

function AppointmentCard({
  appointmentNo,
  doctorName,
  date,
  timeSlot,
  visitType,
  status,
  fee,
  onCancel,
}) {
  const color = statusColors[status] || 'grey'

  return (
    <article className="appointment-card">
      <div className="appointment-card-top">
        <div>
          <p className="eyebrow">Appointment {appointmentNo}</p>
          <h3>Dr. {doctorName}</h3>
        </div>
        <span className={`status-pill status-${color}`}>{status}</span>
      </div>
      <dl className="appointment-details">
        <div><dt>Date</dt><dd>{formatDate(date)}</dd></div>
        <div><dt>Time</dt><dd>{timeSlot}</dd></div>
        <div>
          <dt>Visit type</dt>
          <dd>
            {visitType === 'video' && <span className="video-tag">VIDEO</span>}
            {visitType === 'video' ? 'Video consultation' : 'In-person'}
          </dd>
        </div>
        <div><dt>Fee</dt><dd>₹{fee}</dd></div>
      </dl>
      {status === 'booked' && (
        <button
          className="button button-danger"
          onClick={() => onCancel(appointmentNo)}
          type="button"
        >
          Cancel
        </button>
      )}
    </article>
  )
}

export default AppointmentCard
