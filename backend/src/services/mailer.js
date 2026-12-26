/**
 * Optional SMTP email forwarding service.
 * Activates automatically when SMTP_HOST, SMTP_USER, SMTP_PASS and `nodemailer` are configured.
 * Never logs secrets or crashes the enquiry save flow if SMTP isn't configured yet.
 */
async function sendEnquiryNotification(enquiry, recipientEmail) {
  const to = (recipientEmail || process.env.BUSINESS_EMAIL || '').trim()
  const host = (process.env.SMTP_HOST || '').trim()
  const user = (process.env.SMTP_USER || '').trim()
  const pass = (process.env.SMTP_PASS || '').trim()

  if (!to || !host || !user || !pass) {
    return { sent: false, reason: 'smtp_not_configured', recipient: to }
  }

  let nodemailer
  try {
    nodemailer = require('nodemailer')
  } catch {
    return { sent: false, reason: 'nodemailer_not_installed', recipient: to }
  }

  try {
    const transporter = nodemailer.createTransport({
      host,
      port: Number(process.env.SMTP_PORT || 587),
      secure: Number(process.env.SMTP_PORT || 587) === 465,
      auth: { user, pass },
    })

    const subject = `[Kumar Center] New ${enquiry.enquiryType.toUpperCase()} Enquiry from ${enquiry.name}`
    const text = [
      `New enquiry received on the Kumar Center website`,
      `Type: ${enquiry.enquiryType}`,
      `Name: ${enquiry.name}`,
      `Phone: ${enquiry.phone}`,
      enquiry.email ? `Customer Email: ${enquiry.email}` : null,
      enquiry.productOrCategory ? `Product / Category: ${enquiry.productOrCategory}` : null,
      enquiry.quantity ? `Quantity: ${enquiry.quantity}` : null,
      `Preferred Contact: ${enquiry.preferredContact || 'whatsapp'}`,
      `Message: ${enquiry.message}`,
      `Submitted: ${enquiry.createdAt}`,
    ]
      .filter(Boolean)
      .join('\n')

    await transporter.sendMail({
      from: process.env.SMTP_FROM || user,
      to,
      replyTo: enquiry.email || undefined,
      subject,
      text,
    })

    return { sent: true, recipient: to }
  } catch (err) {
    console.warn('[MAIL] Notification could not be sent:', err.message)
    return { sent: false, reason: 'smtp_send_error', recipient: to }
  }
}

module.exports = { sendEnquiryNotification }
