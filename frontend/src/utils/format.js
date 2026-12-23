export const formatCurrency = (amount, symbol = '₹') => {
  const num = Number(amount || 0);
  return `${symbol}${num.toLocaleString('en-IN', { maximumFractionDigits: 0 })}`;
};

export const formatDate = (dateStr) => {
  if (!dateStr) return '—';
  const d = new Date(dateStr);
  if (Number.isNaN(d.getTime())) return '—';
  return d.toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
};

export const toDateInputValue = (date) => {
  const d = date ? new Date(date) : new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
};

export const addDays = (dateStr, days) => {
  const d = new Date(dateStr);
  d.setDate(d.getDate() + days);
  return toDateInputValue(d);
};

export const buildWhatsAppUrl = (number, details = {}) => {
  const cleanNumber = String(number || '919876543210').replace(/[^0-9]/g, '');
  const lines = [
    `Hello ${details.hotelName || 'MAHALAKSHMI'} Luxury Hotel!`,
    details.bookingId ? `Booking ID: ${details.bookingId}` : null,
    details.roomName ? `Room: ${details.roomName}` : null,
    details.airConditioning ? `Type: ${details.airConditioning}` : null,
    details.checkIn ? `Check-in: ${details.checkIn}` : null,
    details.checkOut ? `Check-out: ${details.checkOut}` : null,
    details.guests ? `Guests: ${details.guests}` : null,
    details.numberOfRooms ? `Rooms: ${details.numberOfRooms}` : null,
    details.price ? `Estimated Price: ${formatCurrency(details.price)}` : null,
    details.message || 'I would like to enquire about room availability and booking.',
  ].filter(Boolean);
  return `https://wa.me/${cleanNumber}?text=${encodeURIComponent(lines.join('\n'))}`;
};

export const downloadBookingReceipt = (booking, settings) => {
  const hotelName = settings?.hotelName || 'MAHALAKSHMI';
  const address = settings?.address || 'No. 18, Royal Heritage Avenue, Anna Salai, Chennai';
  const phone = settings?.contact || '+91 98765 43210';
  const email = settings?.email || 'reservations@mahalakshmihotel.com';

  const receiptHtml = `<!doctype html>
<html>
<head>
  <meta charset="utf-8" />
  <title>${hotelName} Booking Confirmation - ${booking.bookingId}</title>
  <style>
    body { font-family: Georgia, serif; background: #faf6ef; color: #1d1610; margin: 0; padding: 32px; }
    .card { max-width: 720px; margin: 0 auto; background: #fff; border: 2px solid #c9a24d; padding: 36px; border-radius: 10px; }
    .head { text-align: center; border-bottom: 1px solid #d9c597; padding-bottom: 18px; margin-bottom: 24px; }
    .brand { font-size: 32px; letter-spacing: 6px; color: #9c7a24; margin: 0; }
    .sub { font-size: 11px; letter-spacing: 3px; color: #6e5f48; margin: 6px 0 0; }
    .meta { display: flex; justify-content: space-between; margin-bottom: 22px; font-size: 14px; }
    table { width: 100%; border-collapse: collapse; margin: 18px 0; font-size: 14px; }
    td, th { padding: 9px 6px; border-bottom: 1px solid #eee4d2; text-align: left; }
    .right { text-align: right; }
    .total td { font-size: 18px; font-weight: bold; color: #8c6a23; border-top: 2px solid #c9a24d; border-bottom: none; padding-top: 14px; }
    .status { display: inline-block; padding: 4px 12px; border-radius: 99px; background: #f3e8ce; color: #8c6a23; font-size: 12px; font-weight: bold; }
    .foot { margin-top: 28px; text-align: center; font-size: 12px; color: #7a6b55; }
    @media print { .no-print { display: none; } body { background: #fff; padding: 0; } }
  </style>
</head>
<body>
  <div class="card">
    <div class="head">
      <h1 class="brand">${hotelName}</h1>
      <p class="sub">LUXURY HOTEL &amp; RESIDENCES</p>
      <p style="font-size:12px;color:#6e5f48;margin-top:8px;">${address}<br/>${phone} · ${email}</p>
    </div>
    <div class="meta">
      <div>
        <strong>Booking ID:</strong> ${booking.bookingId}<br/>
        <strong>Guest:</strong> ${booking.customerDetails?.name}<br/>
        <strong>Email:</strong> ${booking.customerDetails?.email}<br/>
        <strong>Phone:</strong> ${booking.customerDetails?.phone}
      </div>
      <div style="text-align:right;">
        <span class="status">${booking.bookingStatus}</span><br/><br/>
        <strong>Payment:</strong> ${booking.paymentStatus} (${booking.paymentMethod || 'Pay at Hotel'})<br/>
        <strong>Issued:</strong> ${formatDate(booking.createdAt)}
      </div>
    </div>
    <table>
      <tr><th>Stay Details</th><th class="right">Information</th></tr>
      <tr><td>Room Name</td><td class="right">${booking.roomSnapshot?.roomName || '—'}</td></tr>
      <tr><td>Room Category</td><td class="right">${booking.roomSnapshot?.category || '—'} (${booking.roomSnapshot?.airConditioning || ''})</td></tr>
      <tr><td>Check-in</td><td class="right">${formatDate(booking.checkIn)} at ${booking.checkInTime || '14:00'}</td></tr>
      <tr><td>Check-out</td><td class="right">${formatDate(booking.checkOut)} at ${booking.checkOutTime || '11:00'}</td></tr>
      <tr><td>Duration &amp; Rooms</td><td class="right">${booking.numberOfNights} Night(s) · ${booking.numberOfRooms} Room(s)</td></tr>
      <tr><td>Guests</td><td class="right">${booking.adults} Adult(s), ${booking.children} Child(ren)</td></tr>
    </table>
    <table>
      <tr><th>Price Breakdown</th><th class="right">Amount</th></tr>
      <tr><td>Room Charges</td><td class="right">${formatCurrency(booking.roomTotal)}</td></tr>
      ${booking.extraBedTotal ? `<tr><td>Extra Bed Charges</td><td class="right">${formatCurrency(booking.extraBedTotal)}</td></tr>` : ''}
      ${booking.breakfastTotal ? `<tr><td>Breakfast Charges</td><td class="right">${formatCurrency(booking.breakfastTotal)}</td></tr>` : ''}
      ${booking.lunchTotal ? `<tr><td>Lunch Charges</td><td class="right">${formatCurrency(booking.lunchTotal)}</td></tr>` : ''}
      ${booking.dinnerTotal ? `<tr><td>Dinner Charges</td><td class="right">${formatCurrency(booking.dinnerTotal)}</td></tr>` : ''}
      ${booking.serviceTotal ? `<tr><td>Additional Services</td><td class="right">${formatCurrency(booking.serviceTotal)}</td></tr>` : ''}
      ${booking.discount ? `<tr><td>Discounts</td><td class="right">- ${formatCurrency(booking.discount)}</td></tr>` : ''}
      <tr><td>Applicable Taxes (${booking.taxRate || 12}%)</td><td class="right">${formatCurrency(booking.tax)}</td></tr>
      <tr class="total"><td>Total Amount</td><td class="right">${formatCurrency(booking.totalPrice)}</td></tr>
    </table>
    <div class="foot">
      <p><em>Experience Luxury. Enjoy Comfort. Create Memories.</em></p>
      <p class="no-print"><button onclick="window.print()" style="padding:10px 22px;background:#9c7a24;color:#fff;border:none;border-radius:99px;cursor:pointer;">Print / Save as PDF</button></p>
    </div>
  </div>
</body>
</html>`;

  const win = window.open('', '_blank', 'width=820,height=920');
  if (win) {
    win.document.write(receiptHtml);
    win.document.close();
  }
};
