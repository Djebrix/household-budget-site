// main.js — the Hartono household budget app: hash routing, six views,
// and every control on the page. No framework, no network: state lives in
// data.js and in localStorage, charts in charts.js.

import {
  HOUSEHOLD, CATEGORIES, loadState, saveState, resetState,
  totalIncome, plannedIncome, totalSpent, spentByCategory, categoryLabel, categoryColor,
  money, money0, nextId,
} from './data.js';
import { drawBarChart, drawDonut, drawTrendChart } from './charts.js';

let state = loadState();
let txFilter = { category: 'all', query: '' };
let editingTx = null;

const app = document.getElementById('app');
const ROUTES = [
  { hash: '#/dashboard', label: 'Dashboard' },
  { hash: '#/transactions', label: 'Transactions' },
  { hash: '#/budgets', label: 'Budgets' },
  { hash: '#/bills', label: 'Bills' },
  { hash: '#/goals', label: 'Goals' },
  { hash: '#/reports', label: 'Reports' },
];

function route() {
  const hash = location.hash || '#/dashboard';
  const match = ROUTES.find((r) => hash.startsWith(r.hash));
  return match ? match.hash.slice(2) : 'dashboard';
}

function nav(active) {
  return `<nav class="topnav" aria-label="Sections">${ROUTES.map((r) =>
    `<a href="${r.hash}" class="${r.hash.slice(2) === active ? 'active' : ''}">${r.label}</a>`).join('')}</nav>`;
}

function header(active, title, sub) {
  return `<header class="pagehead">
    <div class="brand"><span class="brand-mark">H</span><div>
      <strong>${HOUSEHOLD.name}</strong><span>${HOUSEHOLD.month} · ${HOUSEHOLD.members.join(' · ')}</span>
    </div></div>
    ${nav(active)}
    <div class="pagehead-title"><h1>${title}</h1><p>${sub}</p></div>
  </header>`;
}

function moneyClass(n) {
  return n < 0 ? 'neg' : 'pos';
}

function esc(s) {
  return String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

function render() {
  const view = route();
  const spent = spentByCategory(state);
  const income = totalIncome(state);
  const out = totalSpent(state);
  const left = income - out;
  const budgetTotal = Object.values(state.budgets).reduce((a, b) => a + b, 0);

  let html = '';
  if (view === 'dashboard') html = viewDashboard(spent, income, out, left, budgetTotal);
  else if (view === 'transactions') html = viewTransactions(spent);
  else if (view === 'budgets') html = viewBudgets(spent, budgetTotal);
  else if (view === 'bills') html = viewBills();
  else if (view === 'goals') html = viewGoals();
  else html = viewReports(spent, income, out);
  app.innerHTML = html;
  afterRender(view, spent, income, out);
  window.scrollTo(0, 0);
}

// ---------- Dashboard ----------

function viewDashboard(spent, income, out, left, budgetTotal) {
  const recent = [...state.transactions]
    .sort((a, b) => b.date.localeCompare(a.date)).slice(0, 6);
  const unpaid = state.bills.filter((b) => !b.paid);
  const unpaidTotal = unpaid.reduce((s, b) => s + b.amount, 0);
  const goal = state.goals[0];
  const goalPct = Math.round((goal.saved / goal.target) * 100);
  const rows = CATEGORIES.map((c) => ({
    label: c.label, value: spent[c.id], color: c.color, budget: state.budgets[c.id],
  })).sort((a, b) => b.value - a.value).slice(0, 7);

  return header('dashboard', 'Dashboard', 'Where the household stands this month — at a glance.') + `
  <main class="wrap">
    <section class="cards">
      <article class="card stat"><span>Income this month</span><strong class="pos">${money(income)}</strong><small>Planned ${money(plannedIncome())}</small></article>
      <article class="card stat"><span>Spent so far</span><strong class="neg">${money(out)}</strong><small>${money0(budgetTotal)} budgeted</small></article>
      <article class="card stat"><span>Left to spend</span><strong class="${moneyClass(left)}">${money(left)}</strong><small>${left >= 0 ? 'On track' : 'Over income — review spending'}</small></article>
      <article class="card stat"><span>Bills still unpaid</span><strong>${money(unpaidTotal)}</strong><small>${unpaid.length} bill${unpaid.length === 1 ? '' : 's'} due before month end</small></article>
    </section>
    <section class="grid2">
      <article class="card">
        <h2>Spending by category</h2>
        <p class="muted">Bars show what you spent; the dark tick marks the budget limit.</p>
        <canvas id="dash-bars" aria-label="Bar chart of spending by category"></canvas>
        <p class="legend-note">Top ${rows.length} categories shown. <a href="#/budgets">See all budgets →</a></p>
      </article>
      <article class="card">
        <h2>Coming up</h2>
        <ul class="upcoming">
          ${unpaid.map((b) => `<li><span>${esc(b.name)}</span><strong>${money(b.amount)}</strong><em>due ${b.dueDay} Nov</em></li>`).join('') || '<li>All bills paid — nice work.</li>'}
        </ul>
        <h2 class="sub">Top savings goal</h2>
        <p><strong>${esc(goal.name)}</strong> — ${money(goal.saved)} of ${money(goal.target)}</p>
        <div class="bar"><span style="width:${goalPct}%"></span></div>
        <p class="muted">${goalPct}% saved · <a href="#/goals">All goals →</a></p>
      </article>
    </section>
    <section class="card">
      <h2>Recent transactions</h2>
      <table class="tx"><thead><tr><th>Date</th><th>Description</th><th>Category</th><th class="num">Amount</th></tr></thead>
      <tbody>${recent.map((t) => `<tr><td>${t.date.slice(5)}</td><td>${esc(t.description)}</td><td>${categoryLabel(t.category)}</td><td class="num ${t.type === 'income' ? 'pos' : 'neg'}">${t.type === 'income' ? '+' : '−'}${money(t.amount)}</td></tr>`).join('')}</tbody></table>
      <p><a href="#/transactions">All transactions →</a></p>
    </section>
    <p class="fineprint">Sample household, invented figures. Edits you make are saved in this browser only.</p>
  </main>`;
}

// ---------- Transactions ----------

function viewTransactions() {
  const cats = [{ id: 'all', label: 'All categories' }, ...CATEGORIES];
  let list = [...state.transactions].sort((a, b) => b.date.localeCompare(a.date) || b.id.localeCompare(a.id));
  if (txFilter.category !== 'all') list = list.filter((t) => t.category === txFilter.category);
  if (txFilter.query) {
    const q = txFilter.query.toLowerCase();
    list = list.filter((t) => t.description.toLowerCase().includes(q));
  }
  const shownSpent = list.filter((t) => t.type === 'expense').reduce((s, t) => s + t.amount, 0);
  const shownIncome = list.filter((t) => t.type === 'income').reduce((s, t) => s + t.amount, 0);

  return header('transactions', 'Transactions', 'Every dollar in and out, searchable and editable.') + `
  <main class="wrap">
    <section class="card">
      <form id="tx-form" class="txform">
        <h2>${editingTx ? 'Edit transaction' : 'Add a transaction'}</h2>
        <label>Date <input type="date" name="date" value="${editingTx?.date ?? '2026-11-26'}" required></label>
        <label>Description <input type="text" name="description" value="${esc(editingTx?.description ?? '')}" placeholder="e.g. GreenMart weekly shop" required maxlength="80"></label>
        <label>Category <select name="category">${CATEGORIES.map((c) => `<option value="${c.id}" ${editingTx?.category === c.id ? 'selected' : ''}>${c.label}</option>`).join('')}</select></label>
        <label>Amount ($) <input type="number" name="amount" min="0.01" step="0.01" value="${editingTx?.amount ?? ''}" placeholder="0.00" required></label>
        <label>Type <select name="type"><option value="expense" ${editingTx?.type !== 'income' ? 'selected' : ''}>Expense</option><option value="income" ${editingTx?.type === 'income' ? 'selected' : ''}>Income</option></select></label>
        <div class="form-actions">
          <button type="submit" class="btn primary">${editingTx ? 'Save changes' : 'Add transaction'}</button>
          ${editingTx ? '<button type="button" class="btn" id="tx-cancel">Cancel edit</button>' : ''}
        </div>
      </form>
    </section>
    <section class="card">
      <div class="filters">
        <label>Category <select id="tx-cat">${cats.map((c) => `<option value="${c.id}" ${txFilter.category === c.id ? 'selected' : ''}>${c.label}</option>`).join('')}</select></label>
        <label>Search <input type="search" id="tx-search" value="${esc(txFilter.query)}" placeholder="Search descriptions…"></label>
        <span class="filter-total">Showing ${list.length} · spent ${money(shownSpent)} · income ${money(shownIncome)}</span>
      </div>
      <div class="tablewrap"><table class="tx"><thead><tr><th>Date</th><th>Description</th><th>Category</th><th class="num">Amount</th><th></th></tr></thead>
      <tbody>${list.map((t) => `<tr><td>${t.date.slice(5)}</td><td>${esc(t.description)}</td><td>${categoryLabel(t.category)}</td><td class="num ${t.type === 'income' ? 'pos' : 'neg'}">${t.type === 'income' ? '+' : '−'}${money(t.amount)}</td><td class="rowbtns"><button class="btn small" data-edit="${t.id}">Edit</button> <button class="btn small danger" data-del="${t.id}">Delete</button></td></tr>`).join('') || '<tr><td colspan="5">No transactions match this filter.</td></tr>'}</tbody></table></div>
    </section>
  </main>`;
}

// ---------- Budgets ----------

function viewBudgets(spent, budgetTotal) {
  const rows = CATEGORIES.map((c) => {
    const s = spent[c.id];
    const b = state.budgets[c.id];
    const pct = b > 0 ? Math.round((s / b) * 100) : 0;
    return { c, s, b, pct, over: s > b };
  });
  return header('budgets', 'Budgets', 'Monthly limits per category — adjust a limit and the bars follow.') + `
  <main class="wrap">
    <section class="cards">
      <article class="card stat"><span>Total budgeted</span><strong>${money(budgetTotal)}</strong><small>Income ${money(totalIncome(state))}</small></article>
      <article class="card stat"><span>Total spent</span><strong class="neg">${money(totalSpent(state))}</strong><small>${Math.round((totalSpent(state) / budgetTotal) * 100)}% of budget used</small></article>
      <article class="card stat"><span>Categories over budget</span><strong>${rows.filter((r) => r.over).length} of ${rows.length}</strong><small>${rows.filter((r) => r.over).map((r) => r.c.label).join(', ') || 'None — every category is inside its limit'}</small></article>
    </section>
    <section class="card">
      <h2>Category budgets</h2>
      <canvas id="budget-bars" aria-label="Bar chart of spending against budgets"></canvas>
      <div class="budgetlist">
      ${rows.map((r) => `<div class="budgetrow">
        <div class="budgetrow-head"><span class="dot" style="background:${r.c.color}"></span><strong>${r.c.label}</strong>
        <span class="muted">${money(r.s)} of ${money(r.b)} · ${r.pct}%</span>
        ${r.over ? '<span class="tag over">Over budget</span>' : r.pct >= 85 ? '<span class="tag warn">Near limit</span>' : '<span class="tag ok">On track</span>'}</div>
        <div class="bar ${r.over ? 'over' : ''}"><span style="width:${Math.min(100, r.pct)}%"></span></div>
        <label class="budget-edit">Monthly limit $ <input type="number" min="0" step="10" value="${r.b}" data-budget="${r.c.id}" aria-label="Monthly limit for ${r.c.label}"></label>
      </div>`).join('')}
      </div>
      <p class="muted">Tip: set a limit to 0 to hide a category from the plan. Changes save automatically.</p>
    </section>
  </main>`;
}

// ---------- Bills ----------

function viewBills() {
  const sorted = [...state.bills].sort((a, b) => a.dueDay - b.dueDay);
  const unpaid = sorted.filter((b) => !b.paid);
  const paidTotal = sorted.filter((b) => b.paid).reduce((s, b) => s + b.amount, 0);
  const unpaidTotal = unpaid.reduce((s, b) => s + b.amount, 0);
  return header('bills', 'Bills', 'Recurring bills, due dates and what is still to pay.') + `
  <main class="wrap">
    <section class="cards">
      <article class="card stat"><span>Unpaid this month</span><strong class="neg">${money(unpaidTotal)}</strong><small>${unpaid.length} bill${unpaid.length === 1 ? '' : 's'} left</small></article>
      <article class="card stat"><span>Paid this month</span><strong class="pos">${money(paidTotal)}</strong><small>${sorted.length - unpaid.length} of ${sorted.length} bills</small></article>
      <article class="card stat"><span>Total monthly bills</span><strong>${money(paidTotal + unpaidTotal)}</strong><small>Autopay on ${sorted.filter((b) => b.autopay).length} bills</small></article>
    </section>
    <section class="card">
      <h2>November bills</h2>
      <form id="bill-form" class="billform">
        <label>Bill name <input type="text" name="name" placeholder="e.g. Water — City Water" required maxlength="60"></label>
        <label>Amount ($) <input type="number" name="amount" min="0.01" step="0.01" placeholder="0.00" required></label>
        <label>Due day <input type="number" name="dueDay" min="1" max="31" value="15" required></label>
        <label>Category <select name="category">${CATEGORIES.map((c) => `<option value="${c.id}">${c.label}</option>`).join('')}</select></label>
        <button type="submit" class="btn primary">Add bill</button>
      </form>
      <ul class="bills">
        ${sorted.map((b) => `<li class="${b.paid ? 'paid' : ''}">
          <label class="billcheck"><input type="checkbox" data-bill="${b.id}" ${b.paid ? 'checked' : ''}> <span>Mark paid</span></label>
          <div class="billinfo"><strong>${esc(b.name)}</strong><span>${categoryLabel(b.category)}${b.autopay ? ' · autopay' : ''}</span></div>
          <div class="billdue">Due ${b.dueDay} Nov</div>
          <strong class="billamt">${money(b.amount)}</strong>
          <button class="btn small danger" data-bill-del="${b.id}">Remove</button>
        </li>`).join('')}
      </ul>
      <p class="muted">Ticking a bill paid moves its total to the paid column and off the dashboard's "coming up" list.</p>
    </section>
  </main>`;
}

// ---------- Goals ----------

function viewGoals() {
  const totalSaved = state.goals.reduce((s, g) => s + g.saved, 0);
  const totalTarget = state.goals.reduce((s, g) => s + g.target, 0);
  return header('goals', 'Savings goals', 'What the household is saving for — and how close each goal is.') + `
  <main class="wrap">
    <section class="cards">
      <article class="card stat"><span>Saved across goals</span><strong class="pos">${money(totalSaved)}</strong><small>of ${money(totalTarget)} total target</small></article>
      <article class="card stat"><span>Overall progress</span><strong>${Math.round((totalSaved / totalTarget) * 100)}%</strong><small>${state.goals.length} active goals</small></article>
      <article class="card stat"><span>Still to save</span><strong>${money(totalTarget - totalSaved)}</strong><small>At $600 a month, about ${Math.ceil((totalTarget - totalSaved) / 600)} months</small></article>
    </section>
    <section class="card">
      <h2>Your goals</h2>
      <form id="goal-form" class="billform">
        <label>Goal name <input type="text" name="name" placeholder="e.g. New washing machine" required maxlength="60"></label>
        <label>Target ($) <input type="number" name="target" min="1" step="any" placeholder="1000" required></label>
        <label>Already saved ($) <input type="number" name="saved" min="0" step="any" value="0"></label>
        <button type="submit" class="btn primary">Add goal</button>
      </form>
      <div class="goallist">
      ${state.goals.map((g) => {
        const pct = Math.min(100, Math.round((g.saved / g.target) * 100));
        const remaining = g.target - g.saved;
        return `<article class="goal">
          <div class="goal-head"><h3>${esc(g.name)}</h3><strong>${money(g.saved)} <span class="muted">of ${money(g.target)}</span></strong></div>
          <p class="muted">${esc(g.note)}</p>
          <div class="bar"><span style="width:${pct}%"></span></div>
          <p>${pct}% saved · ${remaining > 0 ? money(remaining) + ' to go' : 'Goal reached — well done!'}</p>
          <form class="contribute" data-goal="${g.id}">
            <label>Add to this goal $ <input type="number" name="amount" min="1" step="any" placeholder="50" required></label>
            <button type="submit" class="btn">Add savings</button>
            <button type="button" class="btn danger" data-goal-del="${g.id}">Delete goal</button>
          </form>
        </article>`;
      }).join('')}
      </div>
    </section>
  </main>`;
}

// ---------- Reports ----------

function viewReports(spent, income, out) {
  const months = [
    { label: 'Jun', income: 4800, spent: 4210 },
    { label: 'Jul', income: 4800, spent: 4385 },
    { label: 'Aug', income: 4950, spent: 4105 },
    { label: 'Sep', income: 4800, spent: 4290 },
    { label: 'Oct', income: 4800, spent: 4150 },
    { label: 'Nov', income, spent: out },
  ];
  const top = [...CATEGORIES]
    .map((c) => ({ label: c.label, value: spent[c.id] }))
    .sort((a, b) => b.value - a.value)[0];
  const avgSpent = Math.round(months.reduce((s, m) => s + m.spent, 0) / months.length);
  const saved = income - out;
  const bestMonth = months.reduce((a, m) => (m.income - m.spent > a.income - a.spent ? m : a));
  return header('reports', 'Reports', 'Six months at a glance — trends, shares and what to change.') + `
  <main class="wrap">
    <section class="cards">
      <article class="card stat"><span>Saved this month</span><strong class="${moneyClass(saved)}">${money(saved)}</strong><small>${Math.round((saved / income) * 100)}% of income</small></article>
      <article class="card stat"><span>Average monthly spend</span><strong>${money(avgSpent)}</strong><small>Last 6 months</small></article>
      <article class="card stat"><span>Biggest category</span><strong>${top.label}</strong><small>${money(top.value)} this month</small></article>
      <article class="card stat"><span>Best saving month</span><strong>${bestMonth.label}</strong><small>Kept ${money(bestMonth.income - bestMonth.spent)}</small></article>
    </section>
    <section class="grid2">
      <article class="card">
        <h2>Income vs spending — last 6 months</h2>
        <canvas id="trend-chart" aria-label="Bar chart of income and spending over six months"></canvas>
      </article>
      <article class="card">
        <h2>Where November's money went</h2>
        <canvas id="donut-chart" aria-label="Donut chart of spending by category"></canvas>
      </article>
    </section>
    <section class="card">
      <h2>What the numbers say</h2>
      <ul class="insights">
        <li><strong>Groceries are the lever.</strong> Four weekly shops came to ${money(spent.groceries)} — planning meals for the week before shopping usually trims 10–15% here.</li>
        <li><strong>Dining out is small but steady.</strong> ${money(spent.dining)} across ${state.transactions.filter((t) => t.category === 'dining').length} meals out. One packed lunch a week saves roughly $110 a month.</li>
        <li><strong>Fixed costs dominate.</strong> Housing, utilities and transport together are ${money(spent.housing + spent.utilities + spent.transport)} — about ${Math.round(((spent.housing + spent.utilities + spent.transport) / out) * 100)}% of spending, and hard to move quickly.</li>
        <li><strong>Savings are on plan.</strong> ${money(saved)} kept this month against a $600 goal — ${saved >= 600 ? 'ahead of target.' : 'just short of the $600 target; the emergency fund is the priority.'}</li>
      </ul>
      <p><button class="btn" id="reset-data">Reset to the sample month</button> <span class="muted">Restores the original November figures and clears your edits.</span></p>
    </section>
  </main>`;
}

// ---------- Wiring after render ----------

function afterRender(view, spent, income, out) {
  if (view === 'dashboard') {
    const rows = CATEGORIES.map((c) => ({
      label: c.label, value: spent[c.id], color: c.color, budget: state.budgets[c.id],
    })).sort((a, b) => b.value - a.value).slice(0, 7);
    drawBarChart(document.getElementById('dash-bars'), rows, money0);
  }
  if (view === 'budgets') {
    const rows = CATEGORIES.map((c) => ({
      label: c.label, value: spent[c.id], color: c.color, budget: state.budgets[c.id],
    }));
    drawBarChart(document.getElementById('budget-bars'), rows, money0);
    document.querySelectorAll('[data-budget]').forEach((input) => {
      input.addEventListener('change', () => {
        const v = Math.max(0, Number(input.value) || 0);
        state.budgets[input.dataset.budget] = v;
        saveState(state);
        render();
      });
    });
  }
  if (view === 'reports') {
    const months = [
      { label: 'Jun', income: 4800, spent: 4210 },
      { label: 'Jul', income: 4800, spent: 4385 },
      { label: 'Aug', income: 4950, spent: 4105 },
      { label: 'Sep', income: 4800, spent: 4290 },
      { label: 'Oct', income: 4800, spent: 4150 },
      { label: 'Nov', income, spent: out },
    ];
    drawTrendChart(document.getElementById('trend-chart'), months, money0);
    const slices = CATEGORIES.map((c) => ({ label: c.label, value: spent[c.id], color: c.color }))
      .filter((s) => s.value > 0);
    drawDonut(document.getElementById('donut-chart'), slices, money0);
    document.getElementById('reset-data').addEventListener('click', () => {
      state = resetState();
      saveState(state);
      render();
    });
  }
  if (view === 'transactions') {
    const form = document.getElementById('tx-form');
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const fd = new FormData(form);
      const tx = {
        id: editingTx ? editingTx.id : nextId('t', state.transactions),
        date: fd.get('date'),
        description: String(fd.get('description')).trim(),
        category: fd.get('category'),
        amount: Math.round(Number(fd.get('amount')) * 100) / 100,
        type: fd.get('type'),
      };
      if (editingTx) {
        const i = state.transactions.findIndex((t) => t.id === editingTx.id);
        state.transactions[i] = tx;
        editingTx = null;
      } else {
        state.transactions.push(tx);
      }
      saveState(state);
      render();
    });
    const cancel = document.getElementById('tx-cancel');
    if (cancel) cancel.addEventListener('click', () => { editingTx = null; render(); });
    document.getElementById('tx-cat').addEventListener('change', (e) => {
      txFilter.category = e.target.value;
      render();
    });
    document.getElementById('tx-search').addEventListener('input', (e) => {
      // Re-rendering rebuilds the input, so keep the caret where it was.
      txFilter.query = e.target.value;
      const caret = e.target.selectionStart;
      render();
      const search = document.getElementById('tx-search');
      search.focus();
      search.setSelectionRange(caret, caret);
    });
    document.querySelectorAll('[data-edit]').forEach((btn) => {
      btn.addEventListener('click', () => {
        editingTx = state.transactions.find((t) => t.id === btn.dataset.edit) || null;
        render();
        document.getElementById('tx-form')?.scrollIntoView();
      });
    });
    document.querySelectorAll('[data-del]').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.transactions = state.transactions.filter((t) => t.id !== btn.dataset.del);
        if (editingTx?.id === btn.dataset.del) editingTx = null;
        saveState(state);
        render();
      });
    });
  }
  if (view === 'bills') {
    document.querySelectorAll('[data-bill]').forEach((box) => {
      box.addEventListener('change', () => {
        const bill = state.bills.find((b) => b.id === box.dataset.bill);
        if (bill) bill.paid = box.checked;
        saveState(state);
        render();
      });
    });
    document.querySelectorAll('[data-bill-del]').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.bills = state.bills.filter((b) => b.id !== btn.dataset.billDel);
        saveState(state);
        render();
      });
    });
    document.getElementById('bill-form').addEventListener('submit', (e) => {
      e.preventDefault();
      const fd = new FormData(e.target);
      state.bills.push({
        id: nextId('b', state.bills),
        name: String(fd.get('name')).trim(),
        amount: Math.round(Number(fd.get('amount')) * 100) / 100,
        dueDay: Math.min(31, Math.max(1, Number(fd.get('dueDay')) || 15)),
        category: fd.get('category'),
        paid: false,
        autopay: false,
      });
      saveState(state);
      render();
    });
  }
  if (view === 'goals') {
    document.getElementById('goal-form').addEventListener('submit', (e) => {
      e.preventDefault();
      const fd = new FormData(e.target);
      state.goals.push({
        id: nextId('g', state.goals),
        name: String(fd.get('name')).trim(),
        target: Math.round(Number(fd.get('target')) * 100) / 100,
        saved: Math.round(Number(fd.get('saved') || 0) * 100) / 100,
        note: 'Added by the household.',
      });
      saveState(state);
      render();
    });
    document.querySelectorAll('.contribute').forEach((form) => {
      form.addEventListener('submit', (e) => {
        e.preventDefault();
        const goal = state.goals.find((g) => g.id === form.dataset.goal);
        const amount = Math.round(Number(new FormData(form).get('amount')) * 100) / 100;
        if (goal && amount > 0) {
          goal.saved += amount;
          saveState(state);
          render();
        }
      });
    });
    document.querySelectorAll('[data-goal-del]').forEach((btn) => {
      btn.addEventListener('click', () => {
        state.goals = state.goals.filter((g) => g.id !== btn.dataset.goalDel);
        saveState(state);
        render();
      });
    });
  }
}

window.addEventListener('hashchange', render);
window.addEventListener('resize', () => {
  const view = route();
  if (view === 'dashboard' || view === 'budgets' || view === 'reports') render();
});
render();
