export const STORAGE_KEY = "payroll_app_data";
export const MONTHS = ["Jan","Feb","Mar","Apr","Mei","Jun","Jul","Agu","Sep","Okt","Nov","Des"];
export const MONTH_NAMES = ["Januari","Februari","Maret","April","Mei","Juni","Juli","Agustus","September","Oktober","November","Desember"];
export const POSITIONS = ["Software Engineer","Product Manager","UI/UX Designer","Data Analyst","HRD Manager","Finance Staff","Marketing","Sales Executive","Operations","Customer Service"];
export const DEPARTMENTS = ["Engineering","Product","Design","Data","HR","Finance","Marketing","Sales","Operations","Customer Service"];
export const COLORS_CHART = ["#6366f1","#10b981","#f59e0b","#ef4444","#8b5cf6","#06b6d4","#84cc16","#f97316"];

export const fmt = (n) => new Intl.NumberFormat("id-ID", { style: "currency", currency: "IDR", maximumFractionDigits: 0 }).format(n);

export function calcPPh21(gaji_bruto) {
  const pkp = Math.max(0, gaji_bruto * 12 - 54_000_000);
  let pajak_tahunan = 0;
  if (pkp <= 60_000_000) pajak_tahunan = pkp * 0.05;
  else if (pkp <= 250_000_000) pajak_tahunan = 3_000_000 + (pkp - 60_000_000) * 0.15;
  else if (pkp <= 500_000_000) pajak_tahunan = 31_500_000 + (pkp - 250_000_000) * 0.25;
  else if (pkp <= 5_000_000_000) pajak_tahunan = 94_000_000 + (pkp - 500_000_000) * 0.30;
  else pajak_tahunan = 1_384_000_000 + (pkp - 5_000_000_000) * 0.35;
  return Math.round(pajak_tahunan / 12);
}

export function calcGaji(emp) {
  const tunjanganMakan = emp.tunjanganMakan || 750_000;
  const tunjanganTransport = emp.tunjanganTransport || 500_000;
  const tunjanganJabatan = emp.tunjanganJabatan || 0;
  const bonus = emp.bonus || 0;
  const lembur = (emp.jamLembur || 0) * Math.round((emp.gajiPokok / 173) * 1.5);
  const bruto = emp.gajiPokok + tunjanganMakan + tunjanganTransport + tunjanganJabatan + bonus + lembur;
  const bpjsKesehatan = Math.round(bruto * 0.01);
  const bpjsTk = Math.round(bruto * 0.02);
  const pph21 = calcPPh21(bruto);
  const totalPotongan = bpjsKesehatan + bpjsTk + pph21;
  const takehome = bruto - totalPotongan;
  return { bruto, takehome, bpjsKesehatan, bpjsTk, pph21, totalPotongan, tunjanganMakan, tunjanganTransport, tunjanganJabatan, bonus, lembur };
}

export function generateId() { return Date.now().toString(36) + Math.random().toString(36).slice(2); }

export function loadData() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) return JSON.parse(raw);
  } catch {}
  return { employees: [], cutiList: [], notifList: [], darkMode: false };
}

export function saveData(data) {
  try { localStorage.setItem(STORAGE_KEY, JSON.stringify(data)); } catch {}
}

export function exportBankCSV(employees, bulan, tahun, bankFilter) {
  const rows = [["No","NIK","Nama","Bank","No. Rekening","Nominal Transfer","Keterangan"]];
  employees.filter(e => e.status === "active" && (!bankFilter || e.bank === bankFilter)).forEach((emp, i) => {
    const g = calcGaji(emp);
    // Ditambahkan ="..." pada rekening agar Excel tidak mengubahnya menjadi notasi ilmiah (misal 1.23E+11)
    rows.push([i+1, emp.nik, emp.nama, emp.bank, `="${emp.rekening}"`, g.takehome, `Gaji ${MONTH_NAMES[bulan-1]} ${tahun}`]);
  });
  // Menggunakan titik koma (;) agar rapi di Excel format Indonesia
  const csv = rows.map(r => r.join(";")).join("\n");
  const blob = new Blob(["\ufeff" + csv], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a"); a.href = url; a.download = `transfer_gaji_${MONTH_NAMES[bulan-1]}_${tahun}.csv`; a.click();
}

export function exportPayrollExcel(employees, bulan, tahun) {
  const header = ["NIK","Nama","Jabatan","Departemen","Gaji Pokok","Tunjangan Makan","Tunjangan Transport","Tunjangan Jabatan","Bonus","Lembur","Total Bruto","BPJS Kes","BPJS TK","PPh 21","Total Potongan","Gaji Bersih"];
  const rows = employees.map(emp => {
    const g = calcGaji(emp);
    return [emp.nik,emp.nama,emp.posisi,emp.departemen,emp.gajiPokok,g.tunjanganMakan,g.tunjanganTransport,g.tunjanganJabatan,g.bonus,g.lembur,g.bruto,g.bpjsKesehatan,g.bpjsTk,g.pph21,g.totalPotongan,g.takehome];
  });
  // Menggunakan titik koma (;) agar rapi di Excel format Indonesia
  const csv = [header, ...rows].map(r => r.join(";")).join("\n");
  const blob = new Blob(["\ufeff" + csv], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a"); a.href = url; a.download = `laporan_payroll_${MONTH_NAMES[bulan-1]}_${tahun}.csv`; a.click();
}