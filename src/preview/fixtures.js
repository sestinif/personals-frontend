// Fake data for the local preview (no login). Not imported by the app build.

export const accounts = [
  { id: 1, name: 'Revolut', color: '#8B7BFF', icon: 'credit-card', total: 53.97 },
  { id: 2, name: 'Intesa Sanpaolo', color: '#0E2A1E', icon: 'building', total: 139.99 },
  { id: 3, name: 'American Express', color: '#0A2A4A', icon: 'credit-card', total: 156.99 },
  { id: 4, name: 'Hype', color: '#1E1430', icon: 'wallet', total: 21.98 },
]

export const expenses = [
  { id: 101, account_id: 1, name: 'Netflix', amount: 17.99, frequency: 'monthly', expense_type: 'subscription', renewal_day: '15', end_date: '' },
  { id: 102, account_id: 1, name: 'Spotify', amount: 10.99, frequency: 'monthly', expense_type: 'subscription', renewal_day: '3', end_date: '' },
  { id: 103, account_id: 1, name: 'iCloud+', amount: 2.99, frequency: 'monthly', expense_type: 'subscription', renewal_day: '1', end_date: '' },
  { id: 104, account_id: 1, name: 'ChatGPT Plus', amount: 22.00, frequency: 'monthly', expense_type: 'subscription', renewal_day: '8', end_date: '' },
  { id: 201, account_id: 2, name: 'Assicurazione auto', amount: 1080.00, frequency: 'yearly', expense_type: 'subscription', renewal_day: '', end_date: '' },
  { id: 202, account_id: 2, name: 'Palestra', amount: 49.99, frequency: 'monthly', expense_type: 'subscription', renewal_day: '5', end_date: '' },
  { id: 301, account_id: 3, name: 'MacBook Pro', amount: 126.00, frequency: 'monthly', expense_type: 'financing', renewal_day: '20', end_date: '2027-12-01' },
  { id: 302, account_id: 3, name: 'Adobe Creative Cloud', amount: 30.99, frequency: 'monthly', expense_type: 'subscription', renewal_day: '12', end_date: '' },
  { id: 401, account_id: 4, name: 'Offerta telefono', amount: 12.99, frequency: 'monthly', expense_type: 'subscription', renewal_day: '28', end_date: '' },
  { id: 402, account_id: 4, name: 'Disney+', amount: 8.99, frequency: 'monthly', expense_type: 'subscription', renewal_day: '28', end_date: '' },
]

// Long names, big figures, a financing that has ended, a renewal day written in words.
export const longAccounts = [
  ...accounts,
  { id: 9, name: 'Banca Popolare di Sondrio — Conto Corrente Cointestato Famiglia', color: '#333', icon: 'building' },
]

export const longExpenses = [
  ...expenses,
  { id: 901, account_id: 9, name: 'Assicurazione casa, auto e responsabilità civile del capofamiglia', amount: 12345.67, frequency: 'yearly', expense_type: 'subscription', renewal_day: '', end_date: '' },
  { id: 902, account_id: 9, name: 'X', amount: 0.99, frequency: 'monthly', expense_type: 'subscription', renewal_day: '31', end_date: '' },
  { id: 903, account_id: 9, name: 'Finanziamento cucina', amount: 9876.54, frequency: 'monthly', expense_type: 'financing', renewal_day: '1', end_date: '2031-06-01' },
  { id: 904, account_id: 9, name: 'Dentista a rate', amount: 210, frequency: 'monthly', expense_type: 'financing', renewal_day: '10', end_date: '2026-06-01' },
  { id: 905, account_id: 9, name: 'Quota condominio', amount: 145.5, frequency: 'monthly', expense_type: 'subscription', renewal_day: 'fine mese', end_date: '' },
  { id: 906, account_id: 9, name: 'Scooter', amount: 89.9, frequency: 'monthly', expense_type: 'financing', renewal_day: '27', end_date: '2027-01-27' },
]
