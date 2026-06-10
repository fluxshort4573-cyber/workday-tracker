const API = '/api';

const headers = (token) => ({
  'Content-Type': 'application/json',
  ...(token ? { Authorization: `Bearer ${token}` } : {})
});

const request = async (path, options = {}) => {
  const token = localStorage.getItem('token');
  const res = await fetch(`${API}${path}`, {
    ...options,
    headers: { ...headers(token), ...options.headers }
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.message || 'Bir hata oluştu');
  return data;
};

export const api = {
  register: (body) => request('/auth/register', { method: 'POST', body: JSON.stringify(body) }),
  login: (body) => request('/auth/login', { method: 'POST', body: JSON.stringify(body) }),
  getMe: () => request('/auth/me'),
  getSummary: () => request('/dashboard/summary'),
  getCharts: () => request('/dashboard/charts'),
  getReports: (start, end) => request(`/dashboard/reports?start=${start}&end=${end}`),
  getWorkDays: (start, end) => {
    const q = start && end ? `?start=${start}&end=${end}` : '';
    return request(`/workdays${q}`);
  },
  saveWorkDay: (body) => request('/workdays', { method: 'POST', body: JSON.stringify(body) }),
  deleteWorkDay: (id) => request(`/workdays/${id}`, { method: 'DELETE' }),
  getFinance: (params = '') => request(`/finance${params}`),
  addFinance: (body) => request('/finance', { method: 'POST', body: JSON.stringify(body) }),
  deleteFinance: (id) => request(`/finance/${id}`, { method: 'DELETE' }),
  getCertificates: () => request('/certificates'),
  addCertificate: (body) => request('/certificates', { method: 'POST', body: JSON.stringify(body) }),
  updateCertificate: (id, body) => request(`/certificates/${id}`, { method: 'PUT', body: JSON.stringify(body) }),
  deleteCertificate: (id) => request(`/certificates/${id}`, { method: 'DELETE' }),
  getSettings: () => request('/settings'),
  updateSettings: (body) => request('/settings', { method: 'PUT', body: JSON.stringify(body) })
};
