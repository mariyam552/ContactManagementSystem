export const CATEGORIES = ['Personal', 'Professional', 'Others'];
export const COUNTRY_CODES = ['+92', '+91', '+971', '+44', '+1'];

export const splitName = (full = '') => {
  const parts = full.trim().split(/\s+/).filter(Boolean);
  return { firstName: parts[0] || '', lastName: parts.slice(1).join(' ') };
};

export const fullName = (c = {}) =>
  [c.firstName, c.lastName].filter(Boolean).join(' ').trim();

export const splitPhone = (phone = '') => {
  const match = phone.match(/^(\+\d{1,4})\s+(.*)$/);
  if (match) return { code: match[1], number: match[2] };
  return { code: COUNTRY_CODES[0], number: phone };
};

export const joinPhone = (code, number) => {
  const clean = number.trim();
  return clean ? `${code} ${clean}` : '';
};

export const initials = (c = {}) => {
  const name = fullName(c) || c.email || '?';
  const parts = name.split(/\s+/).filter(Boolean);
  return ((parts[0]?.[0] || '') + (parts[1]?.[0] || '')).toUpperCase() || '?';
};

export const categoryOf = (c = {}) =>
  CATEGORIES.includes(c.category) ? c.category : 'Others';

export const categoryClass = (category) => {
  switch (category) {
    case 'Personal':
      return 'badge-personal';
    case 'Professional':
      return 'badge-professional';
    default:
      return 'badge-others';
  }
};

export const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/* ---------- CSV helpers (used by Import / Export) ---------- */

export const parseCSV = (text) => {
  const rows = [];
  let row = [];
  let cell = '';
  let inQuotes = false;

  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (inQuotes) {
      if (ch === '"') {
        if (text[i + 1] === '"') {
          cell += '"';
          i++;
        } else {
          inQuotes = false;
        }
      } else {
        cell += ch;
      }
    } else if (ch === '"') {
      inQuotes = true;
    } else if (ch === ',') {
      row.push(cell);
      cell = '';
    } else if (ch === '\n' || ch === '\r') {
      if (ch === '\r' && text[i + 1] === '\n') i++;
      row.push(cell);
      rows.push(row);
      row = [];
      cell = '';
    } else {
      cell += ch;
    }
  }
  if (cell || row.length) {
    row.push(cell);
    rows.push(row);
  }
  return rows.filter((r) => r.some((c) => c.trim() !== ''));
};

const normalizeHeader = (h) => h.toLowerCase().replace(/[^a-z]/g, '');

/** Turns CSV text into contact-shaped objects. Accepts name / first+last columns. */
export const csvToContacts = (text) => {
  const rows = parseCSV(text);
  if (rows.length < 2) return [];
  const headers = rows[0].map(normalizeHeader);
  const idx = (...names) => headers.findIndex((h) => names.includes(h));

  const iName = idx('name', 'fullname');
  const iFirst = idx('firstname', 'first');
  const iLast = idx('lastname', 'last');
  const iEmail = idx('email');
  const iPhone = idx('phone', 'phonenumber');
  const iAddress = idx('address');
  const iCategory = idx('category');
  const iNotes = idx('notes', 'note');

  const get = (row, i) => (i >= 0 && row[i] ? row[i].trim() : '');

  return rows.slice(1).map((row) => {
    const name =
      iName >= 0
        ? splitName(get(row, iName))
        : { firstName: get(row, iFirst), lastName: get(row, iLast) };
    return {
      firstName: name.firstName,
      lastName: name.lastName,
      email: get(row, iEmail),
      emailLabel: 'Work',
      phone: get(row, iPhone),
      phoneLabel: 'Work',
      address: get(row, iAddress),
      category: CATEGORIES.includes(get(row, iCategory)) ? get(row, iCategory) : 'Others',
      notes: get(row, iNotes),
    };
  });
};

const csvCell = (value = '') => {
  const s = String(value ?? '');
  return /[",\n\r]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
};

export const contactsToCSV = (contacts) => {
  const header = ['Name', 'Email', 'Phone', 'Address', 'Category', 'Notes'];
  const lines = contacts.map((c) =>
    [fullName(c), c.email, c.phone, c.address, categoryOf(c), c.notes]
      .map(csvCell)
      .join(',')
  );
  return [header.join(','), ...lines].join('\r\n');
};

export const downloadFile = (filename, content, type = 'text/csv;charset=utf-8') => {
  const blob = new Blob([content], { type });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
};
