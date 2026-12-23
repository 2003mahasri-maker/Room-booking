const nodemailer = require('nodemailer');

const createTransporter = () => {
  if (!process.env.SMTP_HOST || !process.env.SMTP_USER || !process.env.SMTP_PASS) {
    return null;
  }
  return nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: Number(process.env.SMTP_PORT || 587),
    secure: Number(process.env.SMTP_PORT) === 465,
    auth: {
      user: process.env.SMTP_USER,
      pass: process.env.SMTP_PASS,
    },
  });
};

const sendEmail = async ({ to, subject, html, text }) => {
  const transporter = createTransporter();
  if (!transporter) {
    console.log(`[EMAIL PREVIEW] To: ${to} | Subject: ${subject}`);
    return { sent: false, preview: true };
  }

  const info = await transporter.sendMail({
    from: `"MAHALAKSHMI Luxury Hotel" <${process.env.EMAIL_FROM || process.env.SMTP_USER}>`,
    to,
    subject,
    text,
    html,
  });

  return { sent: true, messageId: info.messageId };
};

const sendBookingConfirmationEmail = async (booking) => {
  const checkIn = new Date(booking.checkIn).toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
  const checkOut = new Date(booking.checkOut).toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });

  const html = `
    <div style="font-family: Georgia, serif; background:#0d0b09; color:#f8f4ec; padding:32px; max-width:640px; margin:0 auto; border:1px solid #d4af37;">
      <div style="text-align:center; border-bottom:1px solid rgba(212,175,55,0.35); padding-bottom:18px; margin-bottom:24px;">
        <h1 style="color:#d4af37; letter-spacing:5px; margin:0; font-size:28px;">MAHALAKSHMI</h1>
        <p style="color:#a89a84; letter-spacing:2px; font-size:11px; margin:6px 0 0;">LUXURY HOTEL &amp; RESIDENCES</p>
      </div>
      <h2 style="color:#f5d98c; font-weight:normal;">Booking Request Received</h2>
      <p style="color:#ede5d8; line-height:1.6;">Dear ${booking.customerDetails.name},</p>
      <p style="color:#ede5d8; line-height:1.6;">Thank you for choosing <strong>MAHALAKSHMI</strong>. Your reservation request has been recorded with the following details:</p>
      <table style="width:100%; border-collapse:collapse; margin:20px 0; font-size:14px;">
        <tr><td style="padding:8px 0; color:#a89a84;">Booking ID</td><td style="padding:8px 0; color:#d4af37; font-weight:bold; text-align:right;">${booking.bookingId}</td></tr>
        <tr><td style="padding:8px 0; color:#a89a84;">Room</td><td style="padding:8px 0; color:#f8f4ec; text-align:right;">${booking.roomSnapshot?.roomName || ''} (${booking.roomSnapshot?.airConditioning || ''})</td></tr>
        <tr><td style="padding:8px 0; color:#a89a84;">Category</td><td style="padding:8px 0; color:#f8f4ec; text-align:right;">${booking.roomSnapshot?.category || ''}</td></tr>
        <tr><td style="padding:8px 0; color:#a89a84;">Check-in</td><td style="padding:8px 0; color:#f8f4ec; text-align:right;">${checkIn} (${booking.checkInTime})</td></tr>
        <tr><td style="padding:8px 0; color:#a89a84;">Check-out</td><td style="padding:8px 0; color:#f8f4ec; text-align:right;">${checkOut} (${booking.checkOutTime})</td></tr>
        <tr><td style="padding:8px 0; color:#a89a84;">Guests / Rooms</td><td style="padding:8px 0; color:#f8f4ec; text-align:right;">${booking.adults} Adults, ${booking.children} Children · ${booking.numberOfRooms} Room(s)</td></tr>
        <tr><td style="padding:8px 0; color:#a89a84;">Status</td><td style="padding:8px 0; color:#f5d98c; text-align:right;">${booking.bookingStatus}</td></tr>
        <tr style="border-top:1px solid rgba(212,175,55,0.4);"><td style="padding:12px 0; color:#f5d98c; font-size:16px;">Total Amount</td><td style="padding:12px 0; color:#d4af37; font-size:18px; font-weight:bold; text-align:right;">₹${Number(booking.totalPrice).toLocaleString('en-IN')}</td></tr>
      </table>
      <p style="color:#a89a84; font-size:12px; margin-top:24px; text-align:center;">Experience Luxury. Enjoy Comfort. Create Memories. — MAHALAKSHMI</p>
    </div>
  `;

  return sendEmail({
    to: booking.customerDetails.email,
    subject: `MAHALAKSHMI Booking Confirmation – ${booking.bookingId}`,
    html,
    text: `Your MAHALAKSHMI booking ${booking.bookingId} (${booking.roomSnapshot?.category}) from ${checkIn} to ${checkOut} is ${booking.bookingStatus}. Total: INR ${booking.totalPrice}.`,
  });
};

module.exports = { sendEmail, sendBookingConfirmationEmail };
