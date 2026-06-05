const authForm = document.querySelector('#authForm');
const appointmentForm = document.querySelector('#appointmentForm');
const appointmentsEl = document.querySelector('#appointments');
const statusMessage = document.querySelector('#statusMessage');
const showSignup = document.querySelector('#showSignup');
const showSignin = document.querySelector('#showSignin');
const nameField = document.querySelector('#nameField');
const authSubmit = document.querySelector('#authSubmit');
const refreshAppointments = document.querySelector('#refreshAppointments');

let mode = 'signup';
let token = localStorage.getItem('appointmentBookerToken') || '';

const setStatus = (message) => {
  statusMessage.textContent = message;
};

const toApiDate = (value) => new Date(value).toISOString();

const setDefaultTimes = () => {
  const start = new Date();
  start.setDate(start.getDate() + 1);
  start.setMinutes(0, 0, 0);

  const end = new Date(start);
  end.setMinutes(end.getMinutes() + 30);

  document.querySelector('#startsAt').value = start.toISOString().slice(0, 16);
  document.querySelector('#endsAt').value = end.toISOString().slice(0, 16);
};

const request = async(path, options = {}) => {
  const response = await fetch(path, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...options.headers,
    },
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.error || data.message || 'Something went wrong');
  }

  return data;
};

const setMode = (nextMode) => {
  mode = nextMode;
  showSignup.classList.toggle('active', mode === 'signup');
  showSignin.classList.toggle('active', mode === 'signin');
  nameField.style.display = mode === 'signup' ? 'grid' : 'none';
  authSubmit.textContent = mode === 'signup' ? 'Create account' : 'Sign in';
};

const renderAppointments = (appointments) => {
  if (!appointments.length) {
    appointmentsEl.innerHTML = '<p class="appointment-meta">No appointments booked yet.</p>';
    return;
  }

  appointmentsEl.innerHTML = appointments.map((appointment) => `
    <article class="appointment-card">
      <strong>${appointment.service}</strong>
      <span>${appointment.clientName} &lt;${appointment.clientEmail}&gt;</span>
      <span class="appointment-meta">${new Date(appointment.startsAt).toLocaleString()} to ${new Date(appointment.endsAt).toLocaleTimeString()}</span>
      <span class="appointment-meta">Status: ${appointment.status}</span>
      ${appointment.notes ? `<span>${appointment.notes}</span>` : ''}
    </article>
  `).join('');
};

const loadAppointments = async() => {
  if (!token) {
    renderAppointments([]);
    setStatus('Sign up or sign in first.');
    return;
  }

  const result = await request('/api/v1/appointments');
  renderAppointments(result.data);
  setStatus('Appointments loaded.');
};

authForm.addEventListener('submit', async(event) => {
  event.preventDefault();

  const body = mode === 'signup'
    ? {
        name: document.querySelector('#name').value,
        email: document.querySelector('#email').value,
        password: document.querySelector('#password').value,
      }
    : {
        email: document.querySelector('#email').value,
        password: document.querySelector('#password').value,
      };

  try {
    const path = mode === 'signup' ? '/api/v1/auth/sign-up' : '/api/v1/auth/sign-in';
    const result = await request(path, {
      method: 'POST',
      body: JSON.stringify(body),
    });

    token = result.data.token;
    localStorage.setItem('appointmentBookerToken', token);
    setStatus(`${mode === 'signup' ? 'Account created' : 'Signed in'} as ${result.data.user.email}.`);
    await loadAppointments();
  } catch (error) {
    setStatus(error.message);
  }
});

appointmentForm.addEventListener('submit', async(event) => {
  event.preventDefault();

  try {
    await request('/api/v1/appointments', {
      method: 'POST',
      body: JSON.stringify({
        clientName: document.querySelector('#clientName').value,
        clientEmail: document.querySelector('#clientEmail').value,
        service: document.querySelector('#service').value,
        startsAt: toApiDate(document.querySelector('#startsAt').value),
        endsAt: toApiDate(document.querySelector('#endsAt').value),
        notes: document.querySelector('#notes').value,
      }),
    });

    setStatus('Appointment booked.');
    await loadAppointments();
  } catch (error) {
    setStatus(error.message);
  }
});

showSignup.addEventListener('click', () => setMode('signup'));
showSignin.addEventListener('click', () => setMode('signin'));
refreshAppointments.addEventListener('click', () => loadAppointments().catch((error) => setStatus(error.message)));

setDefaultTimes();
setMode('signup');
loadAppointments().catch((error) => setStatus(error.message));
