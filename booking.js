const visitForm = document.querySelector('#visit-request');
const visitDate = visitForm.elements.date;
const visitTime = visitForm.elements.time;
const consultationType = visitForm.elements.consultationType;
const bookingLeadTime = 24 * 60 * 60 * 1000;
const windows = {
  visit: { open: '14:00', close: '18:00', label: 'Monday–Saturday, 2 PM–6 PM · Sunday closed', note: 'Visit the clinic in person · Monday–Saturday, 2 PM–6 PM.', timeNote: 'India time (IST) · Clinic confirms' },
  online: { open: '20:00', close: '22:00', label: 'Monday–Saturday, 8 PM–10 PM · Sunday closed', note: 'Online consultation via WhatsApp video call · Monday–Saturday, 8 PM–10 PM.', timeNote: 'India time (IST) · We will WhatsApp video call you at this time' }
};
const getType = () => (consultationType.value === 'online' ? 'online' : 'visit');
const clinicParts = timestamp => new Date(timestamp + 330 * 60000).toISOString();
const validateVisitDay = () => {
  const type = getType();
  const win = windows[type];
  document.querySelector('#visit-type-note').textContent = win.note;
  document.querySelector('#visit-time-note').textContent = win.timeNote;
  const earliest = Date.now() + bookingLeadTime;
  const earliestParts = clinicParts(earliest);
  visitDate.min = earliestParts.slice(0,10);
  const sunday = visitDate.value && new Date(visitDate.value+'T12:00:00+05:30').getUTCDay() === 0;
  visitDate.setCustomValidity(sunday ? 'The clinic is closed on Sunday. Please choose Monday to Saturday.' : '');
  const rounded = clinicParts(Math.ceil(earliest / 60000) * 60000);
  const isEarliestDay = visitDate.value === rounded.slice(0,10);
  const sameDayMin = rounded.slice(11,16);
  visitTime.min = isEarliestDay && sameDayMin > win.open ? sameDayMin : win.open;
  visitTime.max = win.close;
  const selected = visitDate.value && visitTime.value ? Date.parse(visitDate.value+'T'+visitTime.value+':00+05:30') : NaN;
  const outsideHours = visitTime.value && (visitTime.value < visitTime.min || visitTime.value > win.close);
  visitTime.setCustomValidity(
    Number.isFinite(selected) && selected < earliest ? 'Please choose an appointment at least 24 hours from now (India time).' :
    outsideHours ? `Please choose a time between ${win.open} and ${win.close} (${type === 'online' ? 'online consultation' : 'clinic'} hours).` : ''
  );
  document.querySelector('#visit-day').textContent = sunday ? 'Sunday closed — choose another date' : visitDate.value ? new Date(visitDate.value+'T12:00:00+05:30').toLocaleDateString('en-IN',{weekday:'long',timeZone:'Asia/Kolkata'}) : win.label;
};
visitDate.addEventListener('input', validateVisitDay);
visitTime.addEventListener('input', validateVisitDay);
consultationType.forEach(radio => radio.addEventListener('change', validateVisitDay));
validateVisitDay();
visitForm.elements.phone.addEventListener('input', event => {event.target.value = event.target.value.replace(/[^0-9]/g,'').slice(0,10);});
visitForm.addEventListener('submit', async event => {
  event.preventDefault();
  validateVisitDay();
  if(!visitForm.reportValidity()) return;
  const name = visitForm.elements.name.value.trim();
  if (!name) { visitForm.elements.name.setCustomValidity('Please enter your name.'); visitForm.elements.name.reportValidity(); return; }
  const type = getType();
  const fields = new FormData(visitForm);
  const date = new Date(fields.get('date')+'T12:00:00').toLocaleDateString('en-IN',{weekday:'long',day:'numeric',month:'long',year:'numeric'});
  const message = [
    type === 'online' ? 'Hello Skin Haven, I would like to request an online consultation (WhatsApp video call).' : 'Hello Skin Haven, I would like to request an appointment at your Durg clinic.',
    'Doctor: Dr. Sampreeti Sendur',
    `Name: ${name}`,
    `Phone: ${fields.get('phone')}`,
    `Preferred day/date: ${date}`,
    `Preferred time (IST): ${fields.get('time')}`,
    fields.get('email') ? `Email: ${String(fields.get('email')).trim()}` : '',
    fields.get('message') ? `Message: ${String(fields.get('message')).trim()}` : '',
    'Booking requires at least 24 hours advance notice.',
    type === 'online' ? 'For the online consultation, the clinic will call you on WhatsApp video at the confirmed time.' : 'Please arrive at the clinic 30 minutes before your confirmed appointment time.',
    'Please confirm availability for my preferred date and time.'
  ].filter(Boolean).join('\n');
  const waUrl = `https://wa.me/916268327733?text=${encodeURIComponent(message)}`;
  const waWindow = window.open(waUrl, '_blank', 'noopener,noreferrer');
  if (typeof gtag === 'function') gtag('event', 'generate_lead', {method: 'whatsapp', source: 'appointment_form', consultation_type: type});
  const submit = visitForm.querySelector('button[type="submit"]');
  submit.disabled = true;
  let emailStatus;
  try {
    const response = await fetch('/api/appointments', {method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({...Object.fromEntries(fields),type}),signal:AbortSignal.timeout(20000)});
    const result = await response.json();
    emailStatus = result.message;
    if (typeof gtag === 'function') gtag('event', 'generate_lead', {method: 'form', source: 'appointment_form', consultation_type: type});
  } catch { emailStatus = 'Request could not be saved. Please use WhatsApp below.'; }
  finally { submit.disabled = false; }
  const link = document.createElement('a');
  link.href = waUrl;
  link.target = '_blank'; link.rel = 'noopener noreferrer';
  link.textContent = waWindow ? 'Reopen WhatsApp ↗' : 'Send on WhatsApp ↗';
  const reminder = document.createElement('p');
  reminder.textContent = emailStatus + (waWindow ? ' We opened WhatsApp with your request — please tap send there.' : ' Please use the WhatsApp link below to send your request.') + (type === 'online' ? ' Once the clinic confirms, we will WhatsApp video call you at the confirmed time.' : ' Once the clinic confirms your appointment, please arrive 30 minutes before your appointment time.');
  document.querySelector('.visit-request-status').replaceChildren(reminder, link);
  link.addEventListener('click', event => { validateVisitDay(); if (!visitForm.reportValidity()) { event.preventDefault(); document.querySelector('.visit-request-status').replaceChildren(); } });
});
visitForm.elements.name.addEventListener('input', () => visitForm.elements.name.setCustomValidity(''));
visitForm.addEventListener('input', () => document.querySelector('.visit-request-status').replaceChildren());
