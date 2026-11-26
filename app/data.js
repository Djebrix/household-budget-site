// data.js — seed data and local state for the Hartono household budget.
// Everything here is invented sample data for a fictional household; no real
// person's finances. The store keeps one month of transactions, the category
// budgets, the recurring bills and the savings goals, and persists edits in
// localStorage so the site remembers what the household changes.

export const HOUSEHOLD = {
  name: 'The Hartono Household',
  members: ['Maya Hartono', 'Daniel Hartono', 'Leo Hartono (age 7)'],
  month: 'November 2026',
  currency: 'USD',
};

export const INCOME = [
  { source: 'Maya — salary (marketing)', amount: 2900 },
  { source: 'Daniel — salary (teacher)', amount: 1450 },
  { source: 'Daniel — weekend tutoring', amount: 450 },
];

export const CATEGORIES = [
  { id: 'housing', label: 'Housing', color: '#2f6f5e', budget: 1450 },
  { id: 'groceries', label: 'Groceries', color: '#4a9b6d', budget: 620 },
  { id: 'transport', label: 'Transport', color: '#3e7ca6', budget: 340 },
  { id: 'utilities', label: 'Utilities', color: '#7a6aa8', budget: 260 },
  { id: 'dining', label: 'Dining out', color: '#c07a2e', budget: 220 },
  { id: 'entertainment', label: 'Entertainment', color: '#b34a6b', budget: 150 },
  { id: 'health', label: 'Health', color: '#5a8a8a', budget: 180 },
  { id: 'kids', label: 'Kids', color: '#8a6d3b', budget: 200 },
  { id: 'savings', label: 'Savings', color: '#2f6f5e', budget: 600 },
  { id: 'other', label: 'Other', color: '#8a8f98', budget: 120 },
];

export const SEED_TRANSACTIONS = [
  { id: 't01', date: '2026-11-01', description: 'Rent — Maple Court Apt 4B', category: 'housing', amount: 1450, type: 'expense' },
  { id: 't02', date: '2026-11-01', description: 'Maya salary', category: 'savings', amount: 2900, type: 'income' },
  { id: 't03', date: '2026-11-02', description: 'GreenMart weekly shop', category: 'groceries', amount: 142.60, type: 'expense' },
  { id: 't04', date: '2026-11-03', description: 'Bus passes — Maya & Daniel', category: 'transport', amount: 96.00, type: 'expense' },
  { id: 't05', date: '2026-11-04', description: 'Electric bill — City Power', category: 'utilities', amount: 118.40, type: 'expense' },
  { id: 't06', date: '2026-11-05', description: 'Daniel salary', category: 'savings', amount: 1450, type: 'income' },
  { id: 't07', date: '2026-11-06', description: 'Pizza night with Leo', category: 'dining', amount: 38.50, type: 'expense' },
  { id: 't08', date: '2026-11-07', description: 'Leo — soccer boots', category: 'kids', amount: 54.99, type: 'expense' },
  { id: 't09', date: '2026-11-08', description: 'GreenMart weekly shop', category: 'groceries', amount: 167.25, type: 'expense' },
  { id: 't10', date: '2026-11-09', description: 'Internet — FiberHome', category: 'utilities', amount: 59.00, type: 'expense' },
  { id: 't11', date: '2026-11-10', description: 'Petrol — Shell Station', category: 'transport', amount: 42.30, type: 'expense' },
  { id: 't12', date: '2026-11-11', description: 'Pharmacy — flu medicine', category: 'health', amount: 23.80, type: 'expense' },
  { id: 't13', date: '2026-11-12', description: 'Cinema — family movie', category: 'entertainment', amount: 41.00, type: 'expense' },
  { id: 't14', date: '2026-11-13', description: 'Tutoring income — Daniel', category: 'savings', amount: 225.00, type: 'income' },
  { id: 't15', date: '2026-11-14', description: 'GreenMart weekly shop', category: 'groceries', amount: 129.90, type: 'expense' },
  { id: 't16', date: '2026-11-15', description: 'Transfer to emergency fund', category: 'savings', amount: 400.00, type: 'expense' },
  { id: 't17', date: '2026-11-16', description: 'Lunch with colleagues', category: 'dining', amount: 27.40, type: 'expense' },
  { id: 't18', date: '2026-11-18', description: 'Water bill', category: 'utilities', amount: 46.75, type: 'expense' },
  { id: 't19', date: '2026-11-19', description: 'Leo — school books', category: 'kids', amount: 38.20, type: 'expense' },
  { id: 't20', date: '2026-11-20', description: 'Streaming — Streamly', category: 'entertainment', amount: 14.99, type: 'expense' },
  { id: 't21', date: '2026-11-21', description: 'GreenMart weekly shop', category: 'groceries', amount: 154.35, type: 'expense' },
  { id: 't22', date: '2026-11-22', description: 'Dentist check-up — Maya', category: 'health', amount: 85.00, type: 'expense' },
  { id: 't23', date: '2026-11-23', description: 'Takeaway — Thai Garden', category: 'dining', amount: 44.60, type: 'expense' },
  { id: 't24', date: '2026-11-24', description: 'Tutoring income — Daniel', category: 'savings', amount: 225.00, type: 'income' },
  { id: 't25', date: '2026-11-25', description: 'Petrol — Shell Station', category: 'transport', amount: 38.90, type: 'expense' },
  { id: 't26', date: '2026-11-26', description: 'Birthday gift — Grandma', category: 'other', amount: 35.00, type: 'expense' },
  { id: 't27', date: '2026-11-26', description: 'GreenMart — milk & bread top-up', category: 'groceries', amount: 28.45, type: 'expense' },
  { id: 't28', date: '2026-11-27', description: 'Leo — library book fine', category: 'kids', amount: 4.50, type: 'expense' },
];

export const SEED_BILLS = [
  { id: 'b01', name: 'Rent — Maple Court Apt 4B', amount: 1450, dueDay: 1, category: 'housing', paid: true, autopay: true },
  { id: 'b02', name: 'Electric — City Power', amount: 118.40, dueDay: 5, category: 'utilities', paid: true, autopay: true },
  { id: 'b03', name: 'Internet — FiberHome', amount: 59.00, dueDay: 9, category: 'utilities', paid: true, autopay: true },
  { id: 'b04', name: 'Mobile — Maya & Daniel', amount: 72.00, dueDay: 12, category: 'utilities', paid: true, autopay: false },
  { id: 'b05', name: 'Water — City Water', amount: 46.75, dueDay: 18, category: 'utilities', paid: true, autopay: true },
  { id: 'b06', name: 'Car insurance — SafeDrive', amount: 94.00, dueDay: 22, category: 'transport', paid: false, autopay: false },
  { id: 'b07', name: 'Streaming — Streamly', amount: 14.99, dueDay: 20, category: 'entertainment', paid: true, autopay: true },
  { id: 'b08', name: 'Gym — FitLife family', amount: 58.00, dueDay: 28, category: 'health', paid: false, autopay: false },
];

export const SEED_GOALS = [
  { id: 'g01', name: 'Emergency fund', target: 6000, saved: 4150, note: 'Three months of essential spending, kept in a separate savings account.' },
  { id: 'g02', name: 'Summer holiday — beach trip', target: 2400, saved: 980, note: 'Flights and a week by the sea for the three of us.' },
  { id: 'g03', name: 'New car down payment', target: 8000, saved: 2300, note: 'Replace the 2013 hatchback before it gives up.' },
];

const STORAGE_KEY = 'hartono-budget-v1';

function freshState() {
  return {
    transactions: structuredClone(SEED_TRANSACTIONS),
    bills: structuredClone(SEED_BILLS),
    goals: structuredClone(SEED_GOALS),
    budgets: Object.fromEntries(CATEGORIES.map((c) => [c.id, c.budget])),
  };
}

export function loadState() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return freshState();
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed.transactions) || !Array.isArray(parsed.bills)) return freshState();
    return parsed;
  } catch {
    return freshState();
  }
}

export function saveState(state) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Storage full or unavailable (private mode): the site still works in memory.
  }
}

export function resetState() {
  try {
    localStorage.removeItem(STORAGE_KEY);
  } catch { /* ignore */ }
  return freshState();
}

export function totalIncome(state) {
  return state.transactions
    .filter((t) => t.type === 'income')
    .reduce((sum, t) => sum + t.amount, 0);
}

// What the household expects to earn in a full month, from the income table
// (not from transactions recorded so far, which grow through the month).
export function plannedIncome() {
  return INCOME.reduce((sum, i) => sum + i.amount, 0);
}

export function totalSpent(state) {
  return state.transactions
    .filter((t) => t.type === 'expense')
    .reduce((sum, t) => sum + t.amount, 0);
}

export function spentByCategory(state) {
  const out = Object.fromEntries(CATEGORIES.map((c) => [c.id, 0]));
  for (const t of state.transactions) {
    if (t.type === 'expense' && t.category in out) out[t.category] += t.amount;
  }
  return out;
}

export function categoryLabel(id) {
  return CATEGORIES.find((c) => c.id === id)?.label ?? id;
}

export function categoryColor(id) {
  return CATEGORIES.find((c) => c.id === id)?.color ?? '#8a8f98';
}

export function money(n) {
  return '$' + n.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
}

export function money0(n) {
  return '$' + Math.round(n).toLocaleString('en-US');
}

export function nextId(prefix, items) {
  let n = items.length + 1;
  while (items.some((i) => i.id === prefix + String(n).padStart(2, '0'))) n += 1;
  return prefix + String(n).padStart(2, '0');
}
