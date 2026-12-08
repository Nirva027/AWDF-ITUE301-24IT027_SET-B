function DoctorPanel() {
  return (
    <section className="page-section">
      <div className="page-heading">
        <div>
          <p className="eyebrow">CLINIC WORKSPACE</p>
          <h1>Doctor panel</h1>
          <p className="muted-copy">
            Review your patients and update their visit status.
          </p>
        </div>
        <span className="heading-icon" aria-hidden="true">✚</span>
      </div>
      <div className="empty-state">
        <h2>Status updates</h2>
        <p>Appointment status controls will appear here.</p>
      </div>
    </section>
  )
}

export default DoctorPanel
