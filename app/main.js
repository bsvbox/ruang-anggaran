// Ruang Anggaran — router, state, dan semua interaksi.
// Satu halaman, lima rute hash. State tinggal di memori dan selalu dihitung
// ulang dari data yang sama, jadi angka di semua halaman konsisten.

import {
  INCOME,
  CATEGORIES,
  GOALS,
  BILLS,
  TRANSACTIONS,
  totalIncome,
  totalBudget,
  totalSpent,
  groupTotals,
  monthsToFinish,
  finishMonthLabel,
} from "./data.js";
import {
  fmt,
  viewHome,
  viewBudget,
  viewExpenses,
  viewSavings,
  viewBills,
} from "./views.js";

const ROUTES = {
  "": viewHome,
  "anggaran": viewBudget,
  "pengeluaran": viewExpenses,
  "tabungan": viewSavings,
  "tagihan": viewBills,
};

const TITLES = {
  "": "Ruang Anggaran — Anggaran Rumah Tangga",
  "anggaran": "Kalkulator Anggaran — Ruang Anggaran",
  "pengeluaran": "Pelacak Pengeluaran — Ruang Anggaran",
  "tabungan": "Perencana Tabungan — Ruang Anggaran",
  "tagihan": "Pengingat Tagihan — Ruang Anggaran",
};

function clone(value) {
  return JSON.parse(JSON.stringify(value));
}

export const state = {
  today: "2026-11-26",
  income: clone(INCOME),
  categories: clone(CATEGORIES),
  goals: clone(GOALS),
  bills: clone(BILLS),
  transactions: clone(TRANSACTIONS),
  filter: "all",
};

function currentRoute() {
  const hash = window.location.hash.replace(/^#\/?/, "");
  return Object.prototype.hasOwnProperty.call(ROUTES, hash) ? hash : "";
}

function render() {
  const route = currentRoute();
  const app = document.getElementById("app");
  app.innerHTML = ROUTES[route](state);
  document.title = TITLES[route];
  document.querySelectorAll(".nav-link").forEach((link) => {
    const target = link.getAttribute("href").replace(/^#\/?/, "");
    link.classList.toggle("is-active", target === route);
  });
  wire(route);
  window.scrollTo(0, 0);
}

// ---------- Kalkulator anggaran ----------

function budgetAdvice(income, groups, savings) {
  const needsPct = (groups.needs / income) * 100;
  const savingsPct = (savings / income) * 100;
  if (needsPct > 60) {
    return `Kebutuhan ${needsPct.toFixed(1)}% — di atas panduan 50%. Turunkan yang paling besar dulu: makan & dapur atau cicilan.`;
  }
  if (savingsPct >= 20) {
    return `Tabungan ${savingsPct.toFixed(1)}% — sudah di atas panduan 20%. Pertahankan.`;
  }
  return `Tabungan ${savingsPct.toFixed(1)}% — di bawah panduan 20%. Pangkas keinginan dulu sebelum menyentuh kebutuhan.`;
}

function refreshBudgetTotals() {
  const income = totalIncome(state.income);
  const budget = totalBudget(state.categories);
  const savings = income - budget;
  const groups = groupTotals(state.categories);
  const set = (id, text) => {
    const el = document.getElementById(id);
    if (el) el.textContent = text;
  };
  set("income-total", fmt(income));
  set("budget-total", fmt(budget));
  set("savings-total", fmt(savings));
  const dds = document.querySelectorAll("#app .totals dd");
  if (dds.length >= 4) {
    dds[2].textContent = `${fmt(groups.needs)} (${((groups.needs / income) * 100).toFixed(1)}%)`;
    dds[3].textContent = `${fmt(groups.wants)} (${((groups.wants / income) * 100).toFixed(1)}%)`;
  }
  const advice = document.getElementById("budget-advice");
  if (advice) advice.textContent = budgetAdvice(income, groups, savings);
  const barFill = document.querySelector("#app .bar-fill");
  if (barFill) {
    const p = Math.max(0, Math.min(100, (budget / income) * 100));
    barFill.style.width = `${p}%`;
    barFill.className = `bar-fill bar-${savings < 0 ? "warn" : "ok"}`;
  }
}

function wireBudget() {
  document.querySelectorAll("[data-income]").forEach((input) => {
    input.addEventListener("input", () => {
      const item = state.income.find((i) => i.id === input.dataset.income);
      if (!item) return;
      item.amount = Math.max(0, Number(input.value) || 0);
      refreshBudgetTotals();
    });
  });
  document.querySelectorAll("[data-budget]").forEach((input) => {
    input.addEventListener("input", () => {
      const cat = state.categories.find((c) => c.id === input.dataset.budget);
      if (!cat) return;
      cat.budget = Math.max(0, Number(input.value) || 0);
      const range = document.querySelector(`[data-budget-range="${cat.id}"]`);
      if (range) range.value = String(Math.min(3000000, cat.budget));
      refreshBudgetTotals();
    });
  });
  document.querySelectorAll("[data-budget-range]").forEach((range) => {
    range.addEventListener("input", () => {
      const cat = state.categories.find((c) => c.id === range.dataset.budgetRange);
      if (!cat) return;
      cat.budget = Number(range.value) || 0;
      const num = document.querySelector(`[data-budget="${cat.id}"]`);
      if (num) num.value = String(cat.budget);
      refreshBudgetTotals();
    });
  });
  const reset = document.getElementById("reset-budget");
  if (reset) {
    reset.addEventListener("click", () => {
      state.income = clone(INCOME);
      state.categories = clone(CATEGORIES);
      render();
    });
  }
}

// ---------- Pelacak pengeluaran ----------

function wireExpenses() {
  document.querySelectorAll("[data-filter]").forEach((chip) => {
    chip.addEventListener("click", () => {
      state.filter = chip.dataset.filter;
      render();
    });
  });
  document.querySelectorAll("[data-delete-tx]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const idx = state.transactions.findIndex((t) => t.id === btn.dataset.deleteTx);
      if (idx === -1) return;
      const tx = state.transactions[idx];
      const cat = state.categories.find((c) => c.id === tx.category);
      if (cat) cat.spent = Math.max(0, cat.spent - tx.amount);
      state.transactions.splice(idx, 1);
      render();
    });
  });
  const form = document.getElementById("add-tx");
  if (form) {
    form.addEventListener("submit", (event) => {
      event.preventDefault();
      const data = new FormData(form);
      const amount = Math.max(0, Number(data.get("amount")) || 0);
      const category = String(data.get("category"));
      const note = String(data.get("note") || "").trim();
      const date = String(data.get("date") || state.today);
      if (!amount || !note || !category) return;
      const cat = state.categories.find((c) => c.id === category);
      if (!cat) return;
      cat.spent += amount;
      state.transactions.unshift({
        id: `t${Date.now()}`,
        date,
        note,
        category,
        amount,
      });
      state.filter = "all";
      render();
    });
  }
}

// ---------- Perencana tabungan ----------

function refreshPlan() {
  const select = document.getElementById("plan-goal-select");
  const targetInput = document.getElementById("plan-target");
  const monthlyInput = document.getElementById("plan-monthly");
  const result = document.getElementById("plan-result");
  if (!select || !targetInput || !monthlyInput || !result) return;
  const goal = { target: Number(targetInput.value) || 0, saved: 0, monthly: Number(monthlyInput.value) || 0 };
  const months = monthsToFinish(goal);
  if (!Number.isFinite(months)) {
    result.textContent = "Isi iuran bulanan di atas 0 supaya target bisa tercapai.";
    return;
  }
  if (months === 0) {
    result.textContent = "Target sudah tercapai.";
    return;
  }
  const finish = finishMonthLabel(goal, 2026, 12);
  result.textContent = `Dengan iuran ${fmt(goal.monthly)} sebulan, target ${fmt(goal.target)} tercapai dalam ±${months} bulan — sekitar ${finish}.`;
}

function wireSavings() {
  const select = document.getElementById("plan-goal-select");
  const targetInput = document.getElementById("plan-target");
  const monthlyInput = document.getElementById("plan-monthly");
  if (select) {
    select.addEventListener("change", () => {
      const goal = state.goals.find((g) => g.id === select.value);
      if (!goal) return;
      targetInput.value = String(goal.target);
      monthlyInput.value = String(goal.monthly);
      refreshPlan();
    });
  }
  if (targetInput) targetInput.addEventListener("input", refreshPlan);
  if (monthlyInput) monthlyInput.addEventListener("input", refreshPlan);
  refreshPlan();
}

// ---------- Pengingat tagihan ----------

function wireBills() {
  document.querySelectorAll("[data-toggle-bill]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const bill = state.bills.find((b) => b.id === btn.dataset.toggleBill);
      if (!bill) return;
      bill.paid = !bill.paid;
      render();
    });
  });
  const form = document.getElementById("add-bill");
  if (form) {
    form.addEventListener("submit", (event) => {
      event.preventDefault();
      const data = new FormData(form);
      const amount = Math.max(0, Number(data.get("amount")) || 0);
      const label = String(data.get("label") || "").trim();
      const due = String(data.get("due") || "");
      if (!amount || !label || !due) return;
      state.bills.push({ id: `b${Date.now()}`, label, amount, due, paid: false });
      render();
    });
  }
}

function wire(route) {
  if (route === "anggaran") wireBudget();
  if (route === "pengeluaran") wireExpenses();
  if (route === "tabungan") wireSavings();
  if (route === "tagihan") wireBills();
}

// ---------- Self-test (?selftest=1) ----------

function selfTest() {
  const checks = [];
  const ok = (name, cond) => checks.push([name, Boolean(cond)]);
  const income = totalIncome(state.income);
  const budget = totalBudget(state.categories);
  const spent = totalSpent(state.categories);
  ok("income 8.500.000", income === 8500000);
  ok("budget 7.150.000", budget === 7150000);
  ok("spent 6.520.000", spent === 6520000);
  ok("surplus 1.350.000", income - budget === 1350000);
  ok("sisa anggaran 630.000", budget - spent === 630000);
  const groups = groupTotals(state.categories);
  ok("needs+wants+savings = income", groups.needs + groups.wants + (income - budget) === income);
  const saved = state.goals.reduce((s, g) => s + g.saved, 0);
  const target = state.goals.reduce((s, g) => s + g.target, 0);
  ok("tabungan terkumpul 16.050.000", saved === 16050000);
  ok("tabungan target 33.000.000", target === 33000000);
  const monthly = state.goals.reduce((s, g) => s + g.monthly, 0);
  ok("iuran tabungan = surplus", monthly === income - budget);
  const unpaid = state.bills.filter((b) => !b.paid).reduce((s, b) => s + b.amount, 0);
  ok("tagihan belum bayar 1.105.000", unpaid === 1105000);
  for (const route of Object.keys(ROUTES)) {
    const html = ROUTES[route](state);
    ok(`route ${route || "home"} renders`, html.length > 500 && !html.includes("undefined"));
  }
  const passed = checks.filter((c) => c[1]).length;
  const pre = document.createElement("pre");
  pre.id = "selftest";
  pre.textContent = checks.map(([name, good]) => `${good ? "PASS" : "FAIL"} ${name}`).join("\n");
  document.getElementById("app").appendChild(pre);
  document.title = `SELFTEST ${passed}/${checks.length} PASS`;
  return passed === checks.length;
}

window.addEventListener("hashchange", render);
render();
if (new URLSearchParams(window.location.search).has("selftest")) {
  selfTest();
}
