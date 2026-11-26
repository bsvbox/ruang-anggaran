// Ruang Anggaran — semua tampilan halaman (views).
// Setiap view menerima state dan mengembalikan HTML. Semua angka dihitung
// dari data yang sama, jadi yang tampil di halaman selalu konsisten.

import {
  HOUSEHOLD,
  GROUP_LABELS,
  totalIncome,
  totalBudget,
  totalSpent,
  groupTotals,
  monthsToFinish,
  finishMonthLabel,
} from "./data.js";

export function fmt(n) {
  return "Rp" + Math.round(n).toLocaleString("id-ID");
}

export function pctOf(part, whole) {
  if (whole <= 0) return 0;
  return Math.round((part / whole) * 100);
}

export function fmtDate(iso) {
  const months = [
    "Jan", "Feb", "Mar", "Apr", "Mei", "Jun",
    "Jul", "Agu", "Sep", "Okt", "Nov", "Des",
  ];
  const [y, m, d] = iso.split("-").map(Number);
  return `${d} ${months[m - 1]} ${y}`;
}

export function daysUntil(iso, todayIso) {
  const ms = Date.parse(iso + "T00:00:00Z") - Date.parse(todayIso + "T00:00:00Z");
  return Math.round(ms / 86400000);
}

export function bar(pct, tone) {
  const width = Math.max(0, Math.min(100, pct));
  return `<div class="bar"><span class="bar-fill bar-${tone}" style="width:${width}%"></span></div>`;
}

export function todayIso(state) {
  return state.today;
}

function categoryById(state, id) {
  return state.categories.find((c) => c.id === id);
}

function statCard(label, value, sub) {
  return `<div class="stat"><div class="stat-label">${label}</div><div class="stat-value">${value}</div><div class="stat-sub">${sub}</div></div>`;
}

function sectionHead(title, sub, link) {
  return `<div class="section-head"><div><h2>${title}</h2><p>${sub}</p></div>${link || ""}</div>`;
}

// ---------- Beranda ----------

export function viewHome(state) {
  const income = totalIncome(state.income);
  const budget = totalBudget(state.categories);
  const spent = totalSpent(state.categories);
  const left = budget - spent;
  const savings = income - budget;
  const groups = groupTotals(state.categories);
  const needsPct = (groups.needs / income) * 100;
  const wantsPct = (groups.wants / income) * 100;
  const savingsPct = (savings / income) * 100;
  const unpaid = state.bills.filter((b) => !b.paid).sort((a, b) => a.due.localeCompare(b.due));
  const unpaidTotal = unpaid.reduce((s, b) => s + b.amount, 0);
  const savedTotal = state.goals.reduce((s, g) => s + g.saved, 0);
  const targetTotal = state.goals.reduce((s, g) => s + g.target, 0);

  const ring = `conic-gradient(#166534 0 ${needsPct.toFixed(1)}%, #d97706 ${needsPct.toFixed(1)}% ${(needsPct + wantsPct).toFixed(1)}%, #2563eb ${(needsPct + wantsPct).toFixed(1)}% 100%)`;
  const tip =
    needsPct > 60
      ? "Kebutuhan di atas panduan 50%. Lihat lagi langganan dan cicilan yang bisa dinegosiasi ulang."
      : "Kebutuhan di bawah 60% dari penghasilan. Ruang untuk menabung masih aman.";

  const cats = state.categories
    .map((c) => {
      const p = pctOf(c.spent, c.budget);
      const tone = p >= 100 ? "done" : p >= 85 ? "warn" : "ok";
      return `<li class="cat-row">
        <div class="cat-top"><span>${c.label}</span><span>${fmt(c.spent)} / ${fmt(c.budget)}</span></div>
        ${bar(p, tone)}
        <div class="cat-sub">${p}% terpakai &middot; sisa ${fmt(c.budget - c.spent)}</div>
      </li>`;
    })
    .join("");

  const bills = unpaid
    .slice(0, 3)
    .map((b) => {
      const d = daysUntil(b.due, state.today);
      return `<li class="bill-mini"><span>${b.label}</span><span>${fmt(b.amount)} &middot; ${d} hari lagi</span></li>`;
    })
    .join("");

  const goals = state.goals
    .map((g) => {
      const p = pctOf(g.saved, g.target);
      return `<li class="goal-mini">
        <div class="cat-top"><span>${g.label}</span><span>${p}%</span></div>
        ${bar(p, "save")}
        <div class="cat-sub">${fmt(g.saved)} dari ${fmt(g.target)}</div>
      </li>`;
    })
    .join("");

  return `
  <section class="hero">
    <p class="eyebrow">${HOUSEHOLD.name} &middot; ${HOUSEHOLD.members}</p>
    <h1>Anggaran ${HOUSEHOLD.month} terkendali.</h1>
    <p class="lede">Penghasilan ${fmt(income)} sebulan. Anggaran belanja ${fmt(budget)}, sudah terpakai ${fmt(spent)} (${pctOf(spent, budget)}%), sisa ${fmt(left)} untuk ${HOUSEHOLD.daysLeft} hari ke depan. Tabungan bulan ini ${fmt(savings)}.</p>
    <p><a class="btn" href="#/anggaran">Hitung ulang anggaran &rarr;</a> <a class="btn btn-ghost" href="#/pengeluaran">Lihat pengeluaran</a></p>
  </section>

  <section class="stats">
    ${statCard("Penghasilan", fmt(income), "gaji + usaha sampingan")}
    ${statCard("Anggaran belanja", fmt(budget), `${pctOf(budget, income)}% dari penghasilan`)}
    ${statCard("Sudah dibelanjakan", fmt(spent), `${pctOf(spent, budget)}% dari anggaran`)}
    ${statCard("Sisa anggaran", fmt(left), `${HOUSEHOLD.daysLeft} hari tersisa di bulan ini`)}
  </section>

  <div class="grid-2">
    <section class="card">
      <h2>Pembagian 50 / 30 / 20</h2>
      <div class="ring-wrap">
        <div class="ring" style="background:${ring}"><span>${pctOf(savings, income)}%<small>ditabung</small></span></div>
        <ul class="legend">
          <li><i class="dot dot-needs"></i>${GROUP_LABELS.needs} — ${fmt(groups.needs)} (${needsPct.toFixed(1)}%)</li>
          <li><i class="dot dot-wants"></i>${GROUP_LABELS.wants} — ${fmt(groups.wants)} (${wantsPct.toFixed(1)}%)</li>
          <li><i class="dot dot-save"></i>Tabungan — ${fmt(savings)} (${savingsPct.toFixed(1)}%)</li>
        </ul>
      </div>
      <p class="tip">${tip}</p>
    </section>

    <section class="card">
      ${sectionHead("Tagihan terdekat", `Belum dibayar: ${fmt(unpaidTotal)}`, `<a class="link" href="#/tagihan">Semua tagihan &rarr;</a>`)}
      <ul class="list">${bills}</ul>
      <p class="tip">Tagihan Desember paling dekat: Listrik PLN, ${fmt(420000)}, jatuh tempo 10 Des.</p>
    </section>
  </div>

  <div class="grid-2">
    <section class="card">
      ${sectionHead("Pengeluaran per kategori", "Bulan berjalan, 26 Nov 2026", `<a class="link" href="#/pengeluaran">Lacak pengeluaran &rarr;</a>`)}
      <ul class="list">${cats}</ul>
    </section>

    <section class="card">
      ${sectionHead("Target tabungan", `${fmt(savedTotal)} dari ${fmt(targetTotal)} (${pctOf(savedTotal, targetTotal)}%)`, `<a class="link" href="#/tabungan">Rencanakan tabungan &rarr;</a>`)}
      <ul class="list">${goals}</ul>
      <p class="tip">Iuran tabungan ${fmt(savings)} sebulan, sama dengan sisa penghasilan setelah belanja.</p>
    </section>
  </div>`;
}

// ---------- Kalkulator anggaran ----------

export function viewBudget(state) {
  const income = totalIncome(state.income);
  const budget = totalBudget(state.categories);
  const savings = income - budget;
  const groups = groupTotals(state.categories);
  const needsPct = (groups.needs / income) * 100;
  const wantsPct = (groups.wants / income) * 100;
  const savingsPct = (savings / income) * 100;

  const incomeRows = state.income
    .map(
      (item) => `<label class="field"><span>${item.label}</span>
        <input type="number" min="0" step="50000" value="${item.amount}" data-income="${item.id}" inputmode="numeric"></label>`
    )
    .join("");

  const catRows = state.categories
    .map(
      (c) => `<div class="calc-row" data-cat="${c.id}">
        <div class="calc-label"><span>${c.label}</span><span class="calc-group">${GROUP_LABELS[c.group]}</span></div>
        <input type="range" min="0" max="3000000" step="50000" value="${c.budget}" data-budget-range="${c.id}" aria-label="Anggaran ${c.label}">
        <input type="number" min="0" step="50000" value="${c.budget}" data-budget="${c.id}" inputmode="numeric" aria-label="Jumlah anggaran ${c.label}">
      </div>`
    )
    .join("");

  const advice =
    needsPct > 60
      ? `Kebutuhan ${needsPct.toFixed(1)}% — di atas panduan 50%. Turunkan yang paling besar dulu: makan & dapur atau cicilan.`
      : savingsPct >= 20
        ? `Tabungan ${savingsPct.toFixed(1)}% — sudah di atas panduan 20%. Pertahankan.`
        : `Tabungan ${savingsPct.toFixed(1)}% — di bawah panduan 20%. Pangkas keinginan dulu sebelum menyentuh kebutuhan.`;

  return `
  <section class="page-head">
    <h1>Kalkulator anggaran bulanan</h1>
    <p>Ubah penghasilan dan anggaran tiap kategori. Total, sisa, dan pembagian 50 / 30 / 20 dihitung langsung di halaman ini.</p>
  </section>

  <div class="grid-2">
    <section class="card">
      <h2>Penghasilan</h2>
      <div class="fields">${incomeRows}</div>
      <p class="total-line">Total penghasilan <strong id="income-total">${fmt(income)}</strong></p>
    </section>

    <section class="card">
      <h2>Hasil hitung</h2>
      <dl class="totals">
        <div><dt>Total anggaran</dt><dd id="budget-total">${fmt(budget)}</dd></div>
        <div><dt>Sisa untuk ditabung</dt><dd id="savings-total">${fmt(savings)}</dd></div>
        <div><dt>Kebutuhan</dt><dd>${fmt(groups.needs)} (${needsPct.toFixed(1)}%)</dd></div>
        <div><dt>Keinginan</dt><dd>${fmt(groups.wants)} (${wantsPct.toFixed(1)}%)</dd></div>
      </dl>
      ${bar(pctOf(budget, income), savings < 0 ? "warn" : "ok")}
      <p class="tip" id="budget-advice">${advice}</p>
      <p><button class="btn btn-ghost" id="reset-budget" type="button">Kembalikan ke contoh</button></p>
    </section>
  </div>

  <section class="card">
    <h2>Anggaran per kategori</h2>
    <p class="muted">Geser atau ketik angka. Jumlahnya langsung masuk ke total di atas.</p>
    <div class="calc-list">${catRows}</div>
  </section>`;
}

// ---------- Pelacak pengeluaran ----------

export function viewExpenses(state) {
  const budget = totalBudget(state.categories);
  const spent = totalSpent(state.categories);
  const left = budget - spent;
  const filter = state.filter;

  const chart = state.categories
    .map((c) => {
      const p = pctOf(c.spent, c.budget);
      const tone = p >= 100 ? "done" : p >= 85 ? "warn" : "ok";
      return `<li class="chart-row">
        <div class="chart-label"><span>${c.label}</span><span>${fmt(c.spent)} / ${fmt(c.budget)}</span></div>
        ${bar(p, tone)}
        <div class="cat-sub">${p}% dari anggaran &middot; sisa ${fmt(c.budget - c.spent)}</div>
      </li>`;
    })
    .join("");

  const filters = ["all", ...state.categories.map((c) => c.id)]
    .map((id) => {
      const label = id === "all" ? "Semua" : categoryById(state, id).label;
      const active = filter === id ? " is-active" : "";
      return `<button type="button" class="chip${active}" data-filter="${id}">${label}</button>`;
    })
    .join("");

  const shown = state.transactions.filter((t) => filter === "all" || t.category === filter);
  const rows = shown
    .map((t) => {
      const c = categoryById(state, t.category);
      return `<li class="tx-row">
        <div><strong>${t.note}</strong><span class="muted">${fmtDate(t.date)} &middot; ${c.label}</span></div>
        <div class="tx-right"><span>${fmt(t.amount)}</span>
        <button type="button" class="btn-mini" data-delete-tx="${t.id}">Hapus</button></div>
      </li>`;
    })
    .join("");

  const options = state.categories
    .map((c) => `<option value="${c.id}">${c.label}</option>`)
    .join("");

  return `
  <section class="page-head">
    <h1>Pelacak pengeluaran</h1>
    <p>November 2026: sudah terpakai ${fmt(spent)} dari anggaran ${fmt(budget)} (${pctOf(spent, budget)}%). Sisa ${fmt(left)} untuk ${HOUSEHOLD.daysLeft} hari ke depan.</p>
  </section>

  <section class="card">
    <h2>Per kategori: terpakai vs anggaran</h2>
    <ul class="list chart">${chart}</ul>
  </section>

  <div class="grid-2">
    <section class="card">
      <h2>Tambah pengeluaran</h2>
      <form id="add-tx" class="form">
        <label class="field"><span>Tanggal</span><input type="date" name="date" value="2026-11-26" required></label>
        <label class="field"><span>Kategori</span><select name="category">${options}</select></label>
        <label class="field"><span>Catatan</span><input type="text" name="note" placeholder="cth. Belanja sayur" required></label>
        <label class="field"><span>Jumlah (Rp)</span><input type="number" name="amount" min="1000" step="1000" placeholder="50000" required></label>
        <button class="btn" type="submit">Tambah ke daftar</button>
      </form>
      <p class="tip">Pengeluaran baru langsung menambah total kategori dan grafik di atas.</p>
    </section>

    <section class="card">
      <h2>Transaksi terakhir</h2>
      <div class="chips">${filters}</div>
      <ul class="list" id="tx-list">${rows || `<li class="muted">Tidak ada transaksi untuk filter ini.</li>`}</ul>
    </section>
  </div>`;
}

// ---------- Perencana tabungan ----------

export function viewSavings(state) {
  const savedTotal = state.goals.reduce((s, g) => s + g.saved, 0);
  const targetTotal = state.goals.reduce((s, g) => s + g.target, 0);
  const monthlyTotal = state.goals.reduce((s, g) => s + g.monthly, 0);
  const first = state.goals[0];

  const cards = state.goals
    .map((g) => {
      const p = pctOf(g.saved, g.target);
      const months = monthsToFinish(g);
      const finish = finishMonthLabel(g, 2026, 12);
      return `<article class="goal-card">
        <h3>${g.label}</h3>
        <p class="muted">${g.note}</p>
        ${bar(p, "save")}
        <dl class="totals">
          <div><dt>Terkumpul</dt><dd>${fmt(g.saved)} (${p}%)</dd></div>
          <div><dt>Target</dt><dd>${fmt(g.target)}</dd></div>
          <div><dt>Iuran / bulan</dt><dd>${fmt(g.monthly)}</dd></div>
          <div><dt>Selesai</dt><dd>${months === 0 ? "Sudah tercapai" : `±${months} bulan lagi (${finish})`}</dd></div>
        </dl>
      </article>`;
    })
    .join("");

  const goalOptions = state.goals.map((g) => `<option value="${g.id}">${g.label}</option>`).join("");

  return `
  <section class="page-head">
    <h1>Perencana tabungan</h1>
    <p>Terkumpul ${fmt(savedTotal)} dari target ${fmt(targetTotal)} (${pctOf(savedTotal, targetTotal)}%). Iuran gabungan ${fmt(monthlyTotal)} sebulan, sama dengan sisa penghasilan setelah belanja.</p>
  </section>

  <section class="goals">${cards}</section>

  <section class="card">
    <h2>Hitung target baru</h2>
    <p class="muted">Pilih target, masukkan jumlah dan iuran bulanan. Situs menghitung berapa bulan sampai tercapai dan bulan berapa selesai.</p>
    <form id="plan-goal" class="form form-inline">
      <label class="field"><span>Target</span><select name="goal" id="plan-goal-select">${goalOptions}</select></label>
      <label class="field"><span>Jumlah target (Rp)</span><input type="number" name="target" id="plan-target" min="100000" step="50000" value="${first.target}"></label>
      <label class="field"><span>Iuran / bulan (Rp)</span><input type="number" name="monthly" id="plan-monthly" min="50000" step="50000" value="${first.monthly}"></label>
    </form>
    <p class="total-line" id="plan-result"></p>
  </section>`;
}

// ---------- Pengingat tagihan ----------

export function viewBills(state) {
  const sorted = [...state.bills].sort((a, b) => a.due.localeCompare(b.due));
  const unpaid = state.bills.filter((b) => !b.paid);
  const paid = state.bills.filter((b) => b.paid);
  const unpaidTotal = unpaid.reduce((s, b) => s + b.amount, 0);
  const paidTotal = paid.reduce((s, b) => s + b.amount, 0);
  const total = unpaidTotal + paidTotal;

  const rows = sorted
    .map((b) => {
      const d = daysUntil(b.due, state.today);
      const badge = b.paid
        ? `<span class="badge badge-paid">Lunas</span>`
        : `<span class="badge badge-due">${d} hari lagi</span>`;
      return `<li class="bill-row${b.paid ? " is-paid" : ""}">
        <div><strong>${b.label}</strong><span class="muted">Jatuh tempo ${fmtDate(b.due)}</span></div>
        <div class="tx-right"><span>${fmt(b.amount)}</span>${badge}
        <button type="button" class="btn-mini" data-toggle-bill="${b.id}">${b.paid ? "Batalkan lunas" : "Tandai lunas"}</button></div>
      </li>`;
    })
    .join("");

  return `
  <section class="page-head">
    <h1>Pengingat tagihan</h1>
    <p>Tagihan Desember 2026: total ${fmt(total)}. Belum dibayar ${fmt(unpaidTotal)} (${unpaid.length} tagihan), sudah dibayar ${fmt(paidTotal)} (${paid.length} tagihan).</p>
  </section>

  <section class="card">
    <h2>Semua tagihan, urut jatuh tempo</h2>
    <ul class="list">${rows}</ul>
    <p class="tip">Tandai lunas begitu dibayar — total di atas langsung berubah.</p>
  </section>

  <section class="card">
    <h2>Tambah tagihan</h2>
    <form id="add-bill" class="form form-inline">
      <label class="field"><span>Nama tagihan</span><input type="text" name="label" placeholder="cth. Langganan air galon" required></label>
      <label class="field"><span>Jumlah (Rp)</span><input type="number" name="amount" min="1000" step="1000" placeholder="150000" required></label>
      <label class="field"><span>Jatuh tempo</span><input type="date" name="due" value="2026-12-25" required></label>
      <button class="btn" type="submit">Tambah tagihan</button>
    </form>
  </section>`;
}
