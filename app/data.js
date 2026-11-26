// Ruang Anggaran — data rumah tangga Keluarga Budi, November 2026.
// Semua angka di sini konsisten satu sama lain: penghasilan, anggaran per
// kategori, yang sudah dibelanjakan, target tabungan, dan tagihan.
// Penghasilan 8.500.000 = anggaran 7.150.000 + tabungan 1.350.000.
// Yang sudah dibelanjakan 6.520.000, sisa anggaran 630.000.

export const HOUSEHOLD = {
  name: "Keluarga Budi",
  members: "2 dewasa + 1 anak",
  month: "November 2026",
  monthLabel: "Nov 2026",
  daysLeft: 4,
  currency: "IDR",
};

export const INCOME = [
  { id: "gaji", label: "Gaji bulanan", amount: 7000000 },
  { id: "usaha", label: "Usaha sampingan", amount: 1500000 },
];

export const CATEGORIES = [
  { id: "makan", label: "Makan & dapur", group: "needs", budget: 2400000, spent: 2150000 },
  { id: "transport", label: "Transport", group: "needs", budget: 900000, spent: 780000 },
  { id: "listrik", label: "Listrik & air", group: "needs", budget: 650000, spent: 650000 },
  { id: "internet", label: "Internet & HP", group: "wants", budget: 350000, spent: 350000 },
  { id: "pendidikan", label: "Pendidikan", group: "needs", budget: 800000, spent: 800000 },
  { id: "kesehatan", label: "Kesehatan", group: "needs", budget: 300000, spent: 210000 },
  { id: "cicilan", label: "Cicilan motor", group: "needs", budget: 850000, spent: 850000 },
  { id: "hiburan", label: "Hiburan", group: "wants", budget: 500000, spent: 420000 },
  { id: "lain", label: "Lain-lain", group: "wants", budget: 400000, spent: 310000 },
];

export const GROUP_LABELS = {
  needs: "Kebutuhan",
  wants: "Keinginan",
};

export const GOALS = [
  {
    id: "darurat",
    label: "Dana darurat",
    note: "3x pengeluaran bulanan",
    target: 25500000,
    saved: 12750000,
    monthly: 700000,
  },
  {
    id: "hp",
    label: "Ganti HP",
    note: "HP baru untuk kerja",
    target: 3000000,
    saved: 1500000,
    monthly: 300000,
  },
  {
    id: "liburan",
    label: "Liburan keluarga",
    note: "Pantai akhir tahun",
    target: 4500000,
    saved: 1800000,
    monthly: 350000,
  },
];

export const BILLS = [
  { id: "spp", label: "SPP anak", amount: 800000, due: "2026-12-01", paid: true },
  { id: "cicilan-motor", label: "Cicilan motor", amount: 850000, due: "2026-12-05", paid: true },
  { id: "listrik", label: "Listrik PLN", amount: 420000, due: "2026-12-10", paid: false },
  { id: "bpjs", label: "BPJS Kesehatan", amount: 105000, due: "2026-12-10", paid: false },
  { id: "air", label: "Air PDAM", amount: 230000, due: "2026-12-15", paid: false },
  { id: "internet-tagihan", label: "Internet", amount: 350000, due: "2026-12-20", paid: false },
];

export const TRANSACTIONS = [
  { id: "t01", date: "2026-11-26", note: "Belanja mingguan pasar", category: "makan", amount: 185000 },
  { id: "t02", date: "2026-11-25", note: "Bensin motor", category: "transport", amount: 50000 },
  { id: "t03", date: "2026-11-25", note: "Langganan streaming", category: "hiburan", amount: 54000 },
  { id: "t04", date: "2026-11-24", note: "Sayur & buah", category: "makan", amount: 120000 },
  { id: "t05", date: "2026-11-23", note: "Obat & vitamin", category: "kesehatan", amount: 85000 },
  { id: "t06", date: "2026-11-22", note: "Makan di luar", category: "hiburan", amount: 120000 },
  { id: "t07", date: "2026-11-21", note: "Pulsa & paket data", category: "internet", amount: 100000 },
  { id: "t08", date: "2026-11-20", note: "Beras 10 kg", category: "makan", amount: 135000 },
  { id: "t09", date: "2026-11-19", note: "Ojek online", category: "transport", amount: 35000 },
  { id: "t10", date: "2026-11-18", note: "Alat tulis anak", category: "pendidikan", amount: 75000 },
];

export function totalIncome(income) {
  return income.reduce((sum, item) => sum + item.amount, 0);
}

export function totalBudget(categories) {
  return categories.reduce((sum, item) => sum + item.budget, 0);
}

export function totalSpent(categories) {
  return categories.reduce((sum, item) => sum + item.spent, 0);
}

export function groupTotals(categories) {
  const out = { needs: 0, wants: 0 };
  for (const item of categories) out[item.group] += item.budget;
  return out;
}

export function monthsToFinish(goal) {
  const rest = goal.target - goal.saved;
  if (rest <= 0) return 0;
  if (goal.monthly <= 0) return Infinity;
  return Math.ceil(rest / goal.monthly);
}

export function finishMonthLabel(goal, fromYear, fromMonth) {
  const months = monthsToFinish(goal);
  if (!Number.isFinite(months)) return "tidak tercapai";
  if (months === 0) return "sudah tercapai";
  const names = [
    "Jan", "Feb", "Mar", "Apr", "Mei", "Jun",
    "Jul", "Agu", "Sep", "Okt", "Nov", "Des",
  ];
  const total = fromYear * 12 + (fromMonth - 1) + months;
  const year = Math.floor(total / 12);
  const month = total % 12;
  return `${names[month]} ${year}`;
}
