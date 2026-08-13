const monthLabel = document.getElementById('monthLabel');
const calendarGrid = document.getElementById('calendarGrid');
const bookingForm = document.getElementById('bookingForm');
const appointmentsList = document.getElementById('appointmentsList');
const totalPrice = document.getElementById('totalPrice');
const windowCount = document.getElementById('windowCount');

const today = new Date();
let selectedDate = new Date(today.getFullYear(), today.getMonth(), today.getDate());
let currentMonth = new Date(today.getFullYear(), today.getMonth(), 1);

const defaultAppointments = [
  { date: '2026-08-04', time: '09:00 AM', name: 'Harbor View House', service: 'Residential Window Wash', address: '18 Harbor View' },
  { date: '2026-08-06', time: '11:30 AM', name: 'Oak & Co. Offices', service: 'Commercial Glass Cleaning', address: '210 Oak Avenue' },
  { date: '2026-08-08', time: '02:15 PM', name: 'Maya Thompson', service: 'Screen & Track Cleaning', address: '82 Willow Creek' },
  { date: '2026-08-12', time: '10:00 AM', name: 'The Glass Loft', service: 'Exterior Detailing', address: '40 West End Rd' },
  { date: '2026-08-16', time: '01:00 PM', name: 'Cedar Family Home', service: 'Residential Window Wash', address: '13 Cedar Lane' },
  { date: '2026-08-18', time: '03:30 PM', name: 'Modern Studio', service: 'Commercial Glass Cleaning', address: '300 Market Street' },
  { date: '2026-08-23', time: '09:45 AM', name: 'Lakeside Residence', service: 'Residential Window Wash', address: '85 Lake Side Dr' }
];

let appointments = [...defaultAppointments];

function formatDateKey(date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function getPriceForService() {
  const count = Number(windowCount.value) || 1;
  const basePrices = {
    'Residential Window Wash': 18,
    'Commercial Glass Cleaning': 26,
    'Screen & Track Cleaning': 14,
    'Exterior Detailing': 22
  };

  const service = document.getElementById('serviceType').value;
  return count * (basePrices[service] || 18);
}

function renderPrice() {
  totalPrice.textContent = `$${getPriceForService()}`;
}

windowCount.addEventListener('input', renderPrice);
document.getElementById('serviceType').addEventListener('change', renderPrice);

function renderAppointments() {
  const selectedKey = formatDateKey(selectedDate);
  const items = appointments.filter((item) => item.date === selectedKey);

  if (!items.length) {
    appointmentsList.innerHTML = '<li><div class="appointment-meta"><strong>No bookings</strong><span>Selected date is open for scheduling.</span></div><div class="appointment-time">Open</div></li>';
    return;
  }

  appointmentsList.innerHTML = items
    .map(
      (item) => `
        <li>
          <div class="appointment-meta">
            <strong>${item.name}</strong>
            <span>${item.service} • ${item.address}</span>
          </div>
          <div class="appointment-time">
            <div>${item.time}</div>
          </div>
        </li>
      `
    )
    .join('');
}

function generateCalendar() {
  const year = currentMonth.getFullYear();
  const month = currentMonth.getMonth();
  monthLabel.textContent = currentMonth.toLocaleString('en-US', { month: 'long', year: 'numeric' });

  const firstDay = new Date(year, month, 1);
  const lastDay = new Date(year, month + 1, 0);
  const startWeekday = firstDay.getDay();
  const daysInMonth = lastDay.getDate();
  const prevMonthLastDay = new Date(year, month, 0).getDate();

  const cells = [];

  for (let i = 0; i < startWeekday; i += 1) {
    const dayNumber = prevMonthLastDay - startWeekday + i + 1;
    cells.push({ day: dayNumber, muted: true, currentMonth: false });
  }

  for (let day = 1; day <= daysInMonth; day += 1) {
    cells.push({ day, muted: false, currentMonth: true });
  }

  while (cells.length % 7 !== 0) {
    cells.push({ day: cells.length % 7 + 1, muted: true, currentMonth: false });
  }

  calendarGrid.innerHTML = cells
    .map(({ day, muted, currentMonth }) => {
      const cellDate = new Date(year, month, day);
      if (!currentMonth) {
        cellDate.setMonth(month + (day > 15 ? -1 : 1));
      }

      const key = formatDateKey(cellDate);
      const isSelected = formatDateKey(selectedDate) === key;
      const eventItems = appointments.filter((item) => item.date === key);
      const eventTag = eventItems.length
        ? `<span class="day-tag ${eventItems.length > 2 ? 'purple' : eventItems.length > 1 ? 'orange' : 'green'}">${eventItems.length} job${eventItems.length > 1 ? 's' : ''}</span>`
        : '';

      return `
        <button class="day-cell ${muted ? 'muted' : ''} ${isSelected ? 'active' : ''}" data-date="${key}" type="button">
          <span class="day-number">${day}</span>
          ${eventTag}
        </button>
      `;
    })
    .join('');

  document.querySelectorAll('.day-cell').forEach((button) => {
    button.addEventListener('click', () => {
      const date = new Date(button.dataset.date + 'T00:00:00');
      selectedDate = date;
      document.getElementById('bookingDate').value = formatDateKey(date);
      generateCalendar();
      renderAppointments();
    });
  });
}

document.getElementById('prevMonth').addEventListener('click', () => {
  currentMonth = new Date(currentMonth.getFullYear(), currentMonth.getMonth() - 1, 1);
  generateCalendar();
});

document.getElementById('nextMonth').addEventListener('click', () => {
  currentMonth = new Date(currentMonth.getFullYear(), currentMonth.getMonth() + 1, 1);
  generateCalendar();
});

bookingForm.addEventListener('submit', (event) => {
  event.preventDefault();

  const name = document.getElementById('clientName').value.trim();
  const service = document.getElementById('serviceType').value;
  const address = document.getElementById('address').value.trim();
  const date = document.getElementById('bookingDate').value;
  const time = document.getElementById('bookingTime').value;

  if (!name || !date || !address) {
    return;
  }

  const newAppointment = {
    date,
    time,
    name,
    service,
    address
  };

  appointments.push(newAppointment);
  selectedDate = new Date(`${date}T00:00:00`);
  currentMonth = new Date(selectedDate.getFullYear(), selectedDate.getMonth(), 1);
  generateCalendar();
  renderAppointments();
  bookingForm.reset();
  document.getElementById('windowCount').value = 12;
  document.getElementById('bookingDate').value = date;
  renderPrice();
});

const defaultSelected = formatDateKey(selectedDate);
document.getElementById('bookingDate').value = defaultSelected;
renderPrice();
generateCalendar();
renderAppointments();
