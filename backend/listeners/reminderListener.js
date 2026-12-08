const appointmentEvents = require('../events/appointmentEvents')

function delay(milliseconds) {
  return new Promise((resolve) => setTimeout(resolve, milliseconds))
}

async function sendReminder(appointment) {
  const appointmentDetails =
    `appointmentNo=${appointment.appointmentNo} ` +
    `doctor=${appointment.doctorName} date=${appointment.date} ` +
    `timeSlot=${appointment.timeSlot}`

  console.log(
    `[REMINDER] start ${new Date().toISOString()} ${appointmentDetails}`,
  )
  await delay(2000)
  console.log(
    `[REMINDER] done ${new Date().toISOString()} ${appointmentDetails}`,
  )
}

appointmentEvents.on('appointment-booked', (appointment) => {
  sendReminder(appointment).catch((error) => {
    console.error(
      `[REMINDER] error ${new Date().toISOString()}: ${error.message}`,
    )
  })
})
