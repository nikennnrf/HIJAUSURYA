import React, { useState, useEffect } from "react";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, AreaChart, Area } from "recharts";
import { Badge, Modal, Input, Select, StatCard, Btn } from "./components/UI";
import SlipGaji from "./components/SlipGaji";
import { loadData, saveData, calcGaji, fmt, generateId, exportBankCSV, exportPayrollExcel, calcPPh21, MONTHS, MONTH_NAMES, POSITIONS, DEPARTMENTS, COLORS_CHART } from "./utils/data";

const initData = loadData() || {};

export default function App() {
  const [darkMode, setDarkMode] = useState(initData.darkMode || false);
  const [lang, setLang] = useState("id");
  const [user, setUser] = useState(initData.user || null);
  const [page, setPage] = useState(initData.user ? "app" : "login");
  const [activeTab, setActiveTab] = useState("dashboard");

  const [employees, setEmployees] = useState(initData.employees || []);
  const [cutiList, setCutiList] = useState(initData.cutiList || []);
  const [notifList, setNotifList] = useState(initData.notifList || []);

  const [showSlip, setShowSlip] = useState(null);
  const [showEmpModal, setShowEmpModal] = useState(false);
  const [editEmp, setEditEmp] = useState(null);
  const [showCutiModal, setShowCutiModal] = useState(false);
  const [showNotifModal, setShowNotifModal] = useState(false);
  const [showBankModal, setShowBankModal] = useState(false);
  const [searchQ, setSearchQ] = useState("");
  const [filterDept, setFilterDept] = useState("all");
  const [bulanGaji, setBulanGaji] = useState(new Date().getMonth() + 1);
  const [tahunGaji, setTahunGaji] = useState(new Date().getFullYear());
  
  const [loginForm, setLoginForm] = useState({ username: "", password: "" });
  const [loginError, setLoginError] = useState("");
  const [toast, setToast] = useState(null);
  const [confirmDelete, setConfirmDelete] = useState(null);

  const showToast = (msg, type = "success") => { setToast({ msg, type }); setTimeout(() => setToast(null), 3000); };

  useEffect(() => {
    saveData({ employees, cutiList, notifList, darkMode, user });
  }, [employees, cutiList, notifList, darkMode, user]);

  const theme = {
    "--bg": darkMode ? "#0f172a" : "#f8fafc",
    "--card-bg": darkMode ? "#1e293b" : "#ffffff",
    "--sidebar-bg": darkMode ? "#0f172a" : "#1e1b4b",
    "--sidebar-text": "#c7d2fe",
    "--sidebar-active": "#6366f1",
    "--text": darkMode ? "#f1f5f9" : "#1e293b",
    "--text-muted": darkMode ? "#94a3b8" : "#64748b",
    "--border": darkMode ? "#334155" : "#e2e8f0",
    "--input-bg": darkMode ? "#334155" : "#f8fafc",
    "--accent": "#6366f1",
  };

  const activeEmployees = employees.filter(e => e?.status === "active");
  const totalGajiBruto = activeEmployees.reduce((s, e) => s + (calcGaji(e)?.bruto || 0), 0);
  const totalGajiBersih = activeEmployees.reduce((s, e) => s + (calcGaji(e)?.takehome || 0), 0);
  const totalPPh = activeEmployees.reduce((s, e) => s + (calcGaji(e)?.pph21 || 0), 0);
  
  const filteredEmps = employees.filter(e => {
    const q = searchQ.toLowerCase();
    const n = e?.nama || "";
    const nik = e?.nik || "";
    const pos = e?.posisi || "";
    const matchQ = !q || n.toLowerCase().includes(q) || nik.toLowerCase().includes(q) || pos.toLowerCase().includes(q);
    const matchD = filterDept === "all" || e?.departemen === filterDept;
    return matchQ && matchD;
  });

  const salaryTrend = MONTHS.map((m, i) => ({
    bulan: m,
    total: (i + 1 === bulanGaji) ? totalGajiBruto : 0, 
    karyawan: activeEmployees.length,
    absensi: activeEmployees.length > 0 ? 100 : 0, 
  }));

  const deptData = DEPARTMENTS.slice(0,6).map(d => ({ name: d, value: employees.filter(e => e?.departemen === d).length })).filter(d => d.value > 0);

  const [empForm, setEmpForm] = useState({ nik:"", nama:"", posisi: POSITIONS[0], departemen: DEPARTMENTS[0], gajiPokok:5000000, tunjanganMakan:750000, tunjanganTransport:500000, tunjanganJabatan:0, bonus:0, jamLembur:0, hadir:22, email:"", rekening:"", bank:"BCA", mulaiKerja:"", gender:"L", status:"active" });
  
  const openAddEmp = () => { setEmpForm({ nik:`EMP00${employees.length+1}`, nama:"", posisi:POSITIONS[0], departemen:DEPARTMENTS[0], gajiPokok:5000000, tunjanganMakan:750000, tunjanganTransport:500000, tunjanganJabatan:0, bonus:0, jamLembur:0, hadir:22, email:"", rekening:"", bank:"BCA", mulaiKerja:"", gender:"L", status:"active" }); setEditEmp(null); setShowEmpModal(true); };
  const openEditEmp = (emp) => { setEmpForm({...emp}); setEditEmp(emp.id); setShowEmpModal(true); };
  
  const saveEmp = () => {
    if (!empForm.nama || !empForm.nik) { showToast("Nama dan NIK wajib diisi!", "error"); return; }
    if (editEmp) setEmployees(prev => prev.map(e => e.id === editEmp ? { ...empForm, id: editEmp } : e));
    else setEmployees(prev => [...prev, { ...empForm, id: generateId() }]);
    setShowEmpModal(false); showToast(editEmp ? "Data diperbarui" : "Karyawan ditambahkan");
  };
  
  const deleteEmp = (id) => { setEmployees(prev => prev.filter(e => e.id !== id)); setConfirmDelete(null); showToast("Karyawan dihapus", "error"); };

  const [cutiForm, setCutiForm] = useState({ empId:"", jenis:"Tahunan", tanggalMulai:"", tanggalSelesai:"", alasan:"" });
  const saveCuti = () => {
    const emp = employees.find(e => e.id === cutiForm.empId);
    if (!emp || !cutiForm.tanggalMulai || !cutiForm.tanggalSelesai) return;
    const d1 = new Date(cutiForm.tanggalMulai), d2 = new Date(cutiForm.tanggalSelesai);
    const durasi = Math.round((d2-d1)/(1000*60*60*24)) + 1;
    setCutiList(prev => [...prev, { id: generateId(), empId: cutiForm.empId, empNama: emp.nama, jenis: cutiForm.jenis, tanggalMulai: cutiForm.tanggalMulai, tanggalSelesai: cutiForm.tanggalSelesai, durasi, alasan: cutiForm.alasan, status: "pending", approvedBy: "", tanggalPengajuan: new Date().toISOString().split("T")[0] }]);
    setShowCutiModal(false); showToast("Pengajuan cuti berhasil dikirim");
  };
  
  const approveCuti = (id) => { setCutiList(prev => prev.map(c => c.id === id ? { ...c, status: "approved", approvedBy: "HR Manager" } : c)); showToast("Cuti disetujui"); };
  const rejectCuti = (id) => { setCutiList(prev => prev.map(c => c.id === id ? { ...c, status: "rejected" } : c)); showToast("Cuti ditolak", "error"); };

  const [notifForm, setNotifForm] = useState({ tipe: "email", target: "all", pesan: "" });
  const sendNotif = () => {
    if (!notifForm.pesan) return;
    setNotifList(prev => [...prev, { id: generateId(), ...notifForm, waktu: new Date().toLocaleString("id-ID"), status: "sent" }]);
    setShowNotifModal(false); showToast(`Notifikasi berhasil dikirim`);
  };

  const handleLogin = () => {
    if (loginForm.username === "admin" && loginForm.password === "admin123") {
      setUser({ nama: "Administrator", role: "admin" }); setPage("app"); setLoginError("");
    } else { setLoginError("Username atau password salah"); }
  };
  const handleLogout = () => { setUser(null); setPage("login"); setLoginForm({ username: "", password: "" }); };

  // ─── LOGIN SCREEN ───
  if (page === "login") {
    return (
      <div style={{ minHeight: "100vh", background: darkMode ? "#0f172a" : "#f1f5ff", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: "'Inter', sans-serif", ...theme }}>
        <div style={{ width: "100%", maxWidth: 440, padding: 16 }}>
          <div style={{ textAlign: "center", marginBottom: 32 }}>
            <div style={{ fontSize: 48, marginBottom: 8 }}>🍃</div>
            <h1 style={{ margin: 0, fontSize: 26, fontWeight: 900, color: "#6366f1", letterSpacing: -0.5 }}>PT HIJAU SURYA</h1>
            <p style={{ color: "#64748b", marginTop: 4, fontSize: 14 }}>Sistem Manajemen Penggajian</p>
          </div>
          <div style={{ background: "#fff", borderRadius: 20, padding: 32, boxShadow: "0 20px 60px rgba(99,102,241,0.12)" }}>
            <h2 style={{ margin: "0 0 24px", fontSize: 20, fontWeight: 700, color: "#1e293b" }}>Masuk ke Akun</h2>
            <Input label="Username" value={loginForm.username} onChange={e => setLoginForm(p => ({...p, username: e.target.value}))} placeholder="admin" onKeyDown={e => e.key === "Enter" && handleLogin()} />
            <Input label="Password" type="password" value={loginForm.password} onChange={e => setLoginForm(p => ({...p, password: e.target.value}))} placeholder="••••••••" onKeyDown={e => e.key === "Enter" && handleLogin()} />
            {loginError && <div style={{ background: "#fee2e2", color: "#991b1b", borderRadius: 8, padding: "8px 12px", fontSize: 13, marginBottom: 12 }}>⚠️ {loginError}</div>}
            <Btn onClick={handleLogin} style={{ width: "100%", padding: "11px 0", fontSize: 15 }}>Masuk →</Btn>
            <div style={{ marginTop: 16, padding: 12, background: "#f8fafc", borderRadius: 8, fontSize: 12, color: "#64748b" }}><b>Demo:</b> admin / admin123</div>
          </div>
        </div>
      </div>
    );
  }

  const TABS = [
    { id: "dashboard", label: "Dashboard" },
    { id: "karyawan", label: "Karyawan" },
    { id: "penggajian", label: "Penggajian" },
    { id: "cuti", label: "Cuti & Izin" },
    { id: "notifikasi", label: "Notifikasi" },
    { id: "laporan", label: "Laporan" },
    { id: "pengaturan", label: "Pengaturan" },
  ];

  return (
    <div style={{ minHeight: "100vh", background: "var(--bg)", fontFamily: "'Inter', -apple-system, sans-serif", display: "flex", ...theme }}>
      {/* ── SIDEBAR ── */}
      <div style={{ width: 230, background: "var(--sidebar-bg)", display: "flex", flexDirection: "column", flexShrink: 0, position: "sticky", top: 0, height: "100vh" }}>
        <div style={{ padding: "28px 20px 24px" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <span style={{ fontSize: 24 }}>🍃</span>
            <div style={{ fontSize: 18, fontWeight: 900, color: "#fff", letterSpacing: -0.5, lineHeight: 1.2 }}>PT HIJAU<br/>SURYA</div>
          </div>
        </div>
        <div style={{ padding: "0 12px", flex: 1 }}>
          {TABS.map(t => (
            <button key={t.id} onClick={() => setActiveTab(t.id)} style={{ display: "flex", alignItems: "center", gap: 10, width: "100%", padding: "10px 12px", borderRadius: 10, border: "none", cursor: "pointer", fontSize: 13.5, fontWeight: 600, marginBottom: 2, transition: "all 0.15s", background: activeTab === t.id ? "#6366f1" : "transparent", color: activeTab === t.id ? "#fff" : "#a5b4fc" }}>
              <span>{t.icon}</span><span>{t.label}</span>
            </button>
          ))}
        </div>
        <div style={{ padding: 16, borderTop: "1px solid #312e81" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 12 }}>
            <div style={{ width: 36, height: 36, borderRadius: "50%", background: "#6366f1", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 16, fontWeight: 700, color: "#fff" }}>{user?.nama?.[0] || "A"}</div>
            <div>
              <div style={{ fontSize: 13, fontWeight: 700, color: "#fff" }}>{user?.nama || "Admin"}</div>
              <div style={{ fontSize: 11, color: "#818cf8" }}>{user?.role?.toUpperCase() || "ADMIN"}</div>
            </div>
          </div>
          <button onClick={handleLogout} style={{ width: "100%", padding: "7px 0", borderRadius: 8, border: "1px solid #4338ca", background: "transparent", color: "#a5b4fc", cursor: "pointer", fontSize: 12, fontWeight: 600 }}>🚪 Keluar</button>
        </div>
      </div>

      {/* ── MAIN CONTENT ── */}
      <div style={{ flex: 1, overflow: "auto" }}>
        <div style={{ background: "var(--card-bg)", borderBottom: "1px solid var(--border)", padding: "14px 28px", display: "flex", alignItems: "center", justifyContent: "space-between", position: "sticky", top: 0, zIndex: 100 }}>
          <div>
            <h2 style={{ margin: 0, fontSize: 20, fontWeight: 800, color: "var(--text)" }}>{TABS.find(t => t.id === activeTab)?.icon} {TABS.find(t => t.id === activeTab)?.label}</h2>
            <p style={{ margin: 0, fontSize: 12, color: "var(--text-muted)" }}>{new Date().toLocaleDateString("id-ID", { weekday: "long", year: "numeric", month: "long", day: "numeric" })}</p>
          </div>
          <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
            <button onClick={() => setDarkMode(!darkMode)} style={{ background: "var(--input-bg)", border: "1px solid var(--border)", borderRadius: 8, padding: "7px 12px", cursor: "pointer", fontSize: 16 }}>{darkMode ? "☀️" : "🌙"}</button>
          </div>
        </div>

        <div style={{ padding: 28 }}>
          
          {/* DASHBOARD */}
          {activeTab === "dashboard" && (
            <div>
              <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 16, marginBottom: 24 }}>
                <StatCard icon="👥" label="Total Karyawan" value={activeEmployees.length} sub={`${employees.filter(e=>e?.status==="inactive").length} tidak aktif`} accent="#6366f1" />
                <StatCard icon="💰" label="Total Gaji Bruto" value={`Rp ${(totalGajiBruto/1_000_000).toFixed(1)}M`} sub={`Bulan ${MONTH_NAMES[bulanGaji-1]}`} accent="#10b981" />
                <StatCard icon="🏦" label="Take Home Pay" value={`Rp ${(totalGajiBersih/1_000_000).toFixed(1)}M`} sub={activeEmployees.length > 0 ? `Rata: ${fmt(Math.round(totalGajiBersih/activeEmployees.length))}` : "Rata: Rp 0"} accent="#f59e0b" />
                <StatCard icon="📋" label="Total PPh 21" value={`Rp ${(totalPPh/1_000_000).toFixed(1)}M`} sub="Pajak terutang bulan ini" accent="#ef4444" />
              </div>
              <div style={{ display: "grid", gridTemplateColumns: "2fr 1fr", gap: 20, marginBottom: 20 }}>
                <div style={{ background: "var(--card-bg)", borderRadius: 14, padding: 20, border: "1px solid var(--border)" }}>
                  <h3 style={{ margin: "0 0 16px", fontSize: 15, fontWeight: 700, color: "var(--text)" }}>Tren Penggajian (Tahun Berjalan)</h3>
                  <ResponsiveContainer width="100%" height={220}>
                    <AreaChart data={salaryTrend}>
                      <defs><linearGradient id="gTotal" x1="0" y1="0" x2="0" y2="1"><stop offset="5%" stopColor="#6366f1" stopOpacity={0.3}/><stop offset="95%" stopColor="#6366f1" stopOpacity={0}/></linearGradient></defs>
                      <CartesianGrid strokeDasharray="3 3" stroke={darkMode?"#334155":"#f1f5f9"} />
                      <XAxis dataKey="bulan" tick={{ fontSize: 11, fill: "var(--text-muted)" }} />
                      <YAxis tickFormatter={v => `${(v/1e6).toFixed(0)}M`} tick={{ fontSize: 11, fill: "var(--text-muted)" }} />
                      <Tooltip formatter={v => [fmt(v), "Total Gaji"]} />
                      <Area type="monotone" dataKey="total" stroke="#6366f1" fill="url(#gTotal)" strokeWidth={2.5} />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
                <div style={{ background: "var(--card-bg)", borderRadius: 14, padding: 20, border: "1px solid var(--border)" }}>
                  <h3 style={{ margin: "0 0 16px", fontSize: 15, fontWeight: 700, color: "var(--text)" }}>Distribusi Departemen</h3>
                  {deptData.length > 0 ? (
                    <ResponsiveContainer width="100%" height={220}>
                      <PieChart>
                        <Pie data={deptData} cx="50%" cy="50%" innerRadius={55} outerRadius={85} dataKey="value" nameKey="name" label={({ name, value }) => `${name?.slice(0,4)} ${value}`} labelLine={false} fontSize={10}>
                          {deptData.map((_, i) => <Cell key={i} fill={COLORS_CHART[i % COLORS_CHART.length]} />)}
                        </Pie>
                        <Tooltip />
                      </PieChart>
                    </ResponsiveContainer>
                  ) : <div style={{height: 220, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 13, color: "var(--text-muted)"}}>Belum ada data departemen</div>}
                </div>
              </div>
            </div>
          )}

          {/* KARYAWAN */}
          {activeTab === "karyawan" && (
            <div>
              <div style={{ display: "flex", gap: 12, marginBottom: 20, flexWrap: "wrap" }}>
                <input value={searchQ} onChange={e => setSearchQ(e.target.value)} placeholder="🔍 Cari nama, NIK, jabatan..." style={{ flex: 1, minWidth: 220, padding: "9px 14px", border: "1.5px solid var(--border)", borderRadius: 10, fontSize: 13.5, background: "var(--input-bg)", color: "var(--text)", outline: "none" }} />
                <select value={filterDept} onChange={e => setFilterDept(e.target.value)} style={{ padding: "9px 12px", border: "1.5px solid var(--border)", borderRadius: 10, fontSize: 13, background: "var(--input-bg)", color: "var(--text)" }}>
                  <option value="all">Semua Dept</option>
                  {DEPARTMENTS.map(d => <option key={d} value={d}>{d}</option>)}
                </select>
                <Btn onClick={openAddEmp}>+ Tambah Karyawan</Btn>
              </div>
              <div style={{ background: "var(--card-bg)", borderRadius: 14, border: "1px solid var(--border)", overflow: "hidden" }}>
                <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 13.5 }}>
                  <thead>
                    <tr style={{ background: darkMode ? "#1e293b" : "#f8fafc" }}>
                      {["NIK","Nama & Jabatan","Departemen","Gaji Pokok","Status","Aksi"].map(h => (
                        <th key={h} style={{ padding: "12px 16px", textAlign: "left", fontSize: 11, fontWeight: 700, color: "var(--text-muted)", textTransform: "uppercase", borderBottom: "1px solid var(--border)" }}>{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {filteredEmps.map((emp, i) => (
                      <tr key={emp.id} style={{ borderBottom: "1px solid var(--border)", background: i%2===0 ? "transparent" : (darkMode?"rgba(255,255,255,0.02)":"rgba(0,0,0,0.01)") }}>
                        <td style={{ padding: "12px 16px", fontWeight: 600, color: "var(--text-muted)", fontSize: 12 }}>{emp?.nik}</td>
                        <td style={{ padding: "12px 16px" }}>
                          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                            <div style={{ width: 36, height: 36, borderRadius: "50%", background: "#6366f1", display: "flex", alignItems: "center", justifyContent: "center", color: "#fff", fontWeight: 700, fontSize: 13 }}>{emp?.nama?.[0] || "?"}</div>
                            <div>
                              <div style={{ fontWeight: 700, color: "var(--text)" }}>{emp?.nama || "Tanpa Nama"}</div>
                              <div style={{ fontSize: 11, color: "var(--text-muted)" }}>{emp?.posisi}</div>
                            </div>
                          </div>
                        </td>
                        <td style={{ padding: "12px 16px", color: "var(--text-muted)" }}>{emp?.departemen}</td>
                        <td style={{ padding: "12px 16px", fontWeight: 700, color: "var(--text)" }}>{fmt(emp?.gajiPokok || 0)}</td>
                        <td style={{ padding: "12px 16px" }}><Badge color={emp?.status==="active"?"green":"gray"}>{emp?.status==="active"?"Aktif":"Nonaktif"}</Badge></td>
                        <td style={{ padding: "12px 16px" }}>
                          <div style={{ display: "flex", gap: 6 }}>
                            <Btn small variant="outline" onClick={() => openEditEmp(emp)}>✏️ Edit</Btn>
                            <Btn small variant="danger" onClick={() => setConfirmDelete(emp.id)}>🗑️</Btn>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                {filteredEmps.length === 0 && <div style={{ textAlign: "center", padding: 40, color: "var(--text-muted)" }}>Basis Data Kosong / Tidak Ditemukan</div>}
              </div>
            </div>
          )}

          {/* PENGGAJIAN */}
          {activeTab === "penggajian" && (
            <div>
              <div style={{ display: "flex", gap: 12, marginBottom: 20, flexWrap: "wrap", alignItems: "center" }}>
                <select value={bulanGaji} onChange={e => setBulanGaji(+e.target.value)} style={{ padding: "9px 12px", border: "1.5px solid var(--border)", borderRadius: 10, fontSize: 13, background: "var(--input-bg)", color: "var(--text)" }}>
                  {MONTH_NAMES.map((m, i) => <option key={i} value={i+1}>{m}</option>)}
                </select>
                <select value={tahunGaji} onChange={e => setTahunGaji(+e.target.value)} style={{ padding: "9px 12px", border: "1.5px solid var(--border)", borderRadius: 10, fontSize: 13, background: "var(--input-bg)", color: "var(--text)" }}>
                  {[2024,2025,2026].map(y => <option key={y}>{y}</option>)}
                </select>
                <div style={{ flex: 1 }} />
                <Btn variant="outline" onClick={() => setShowBankModal(true)}>🏦 Export Transfer Bank</Btn>
                <Btn variant="outline" onClick={() => exportPayrollExcel(activeEmployees, bulanGaji, tahunGaji)}>📊 Export Excel</Btn>
              </div>
              <div style={{ background: "var(--card-bg)", borderRadius: 14, border: "1px solid var(--border)", overflow: "auto" }}>
                <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 12.5, minWidth: 900 }}>
                  <thead>
                    <tr style={{ background: darkMode?"#1e293b":"#f8fafc" }}>
                      {["Nama","Gaji Pokok","Tunjangan","Lembur","Bonus","Total Bruto","BPJS","PPh 21","Take Home","Aksi"].map(h => (
                        <th key={h} style={{ padding: "10px 14px", textAlign: "right", fontSize: 10.5, fontWeight: 700, color: "var(--text-muted)", textTransform: "uppercase", borderBottom: "1px solid var(--border)", ":first-child": { textAlign: "left" } }}>{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {activeEmployees.map(emp => {
                      const g = calcGaji(emp);
                      return (
                        <tr key={emp.id} style={{ borderBottom: "1px solid var(--border)" }}>
                          <td style={{ padding: "10px 14px" }}>
                            <div style={{ fontWeight: 700, color: "var(--text)" }}>{emp?.nama}</div>
                            <div style={{ fontSize: 10.5, color: "var(--text-muted)" }}>{emp?.posisi}</div>
                          </td>
                          {[emp?.gajiPokok, g.tunjanganMakan+g.tunjanganTransport+g.tunjanganJabatan, g.lembur, g.bonus, g.bruto, g.bpjsKesehatan+g.bpjsTk, g.pph21].map((v, i) => (
                            <td key={i} style={{ padding: "10px 14px", textAlign: "right", color: "var(--text)" }}>{fmt(v || 0)}</td>
                          ))}
                          <td style={{ padding: "10px 14px", textAlign: "right", fontWeight: 800, color: "#10b981" }}>{fmt(g.takehome || 0)}</td>
                          <td style={{ padding: "10px 14px", textAlign: "right" }}><Btn small variant="outline" onClick={() => setShowSlip(emp)}>📄 Slip</Btn></td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* CUTI & IZIN */}
          {activeTab === "cuti" && (
            <div>
              <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 20 }}>
                <div style={{ display: "flex", gap: 16 }}>
                  <StatCard icon="✅" label="Disetujui" value={cutiList.filter(c=>c.status==="approved").length} accent="#10b981" />
                  <StatCard icon="⏳" label="Pending" value={cutiList.filter(c=>c.status==="pending").length} accent="#f59e0b" />
                  <StatCard icon="❌" label="Ditolak" value={cutiList.filter(c=>c.status==="rejected").length} accent="#ef4444" />
                </div>
                <Btn onClick={() => { setCutiForm({ empId: employees[0]?.id||"", jenis:"Tahunan", tanggalMulai:"", tanggalSelesai:"", alasan:"" }); setShowCutiModal(true); }}>+ Ajukan Cuti</Btn>
              </div>
              <div style={{ background: "var(--card-bg)", borderRadius: 14, border: "1px solid var(--border)", overflow: "hidden" }}>
                <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 13.5 }}>
                  <thead>
                    <tr style={{ background: darkMode?"#1e293b":"#f8fafc" }}>
                      {["Karyawan","Jenis","Tanggal Mulai","Selesai","Durasi","Alasan","Status","Aksi"].map(h => (
                        <th key={h} style={{ padding: "11px 14px", textAlign: "left", fontSize: 11, fontWeight: 700, color: "var(--text-muted)", textTransform: "uppercase", letterSpacing: 0.5, borderBottom: "1px solid var(--border)" }}>{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {cutiList.length === 0 && <tr><td colSpan="8" style={{textAlign:"center", padding:20, color:"var(--text-muted)"}}>Belum ada data cuti</td></tr>}
                    {cutiList.map(c => (
                      <tr key={c.id} style={{ borderBottom: "1px solid var(--border)" }}>
                        <td style={{ padding: "11px 14px", fontWeight: 700, color: "var(--text)" }}>{c.empNama}</td>
                        <td style={{ padding: "11px 14px" }}><Badge color={c.jenis==="Sakit"?"blue":"purple"}>{c.jenis}</Badge></td>
                        <td style={{ padding: "11px 14px", color: "var(--text-muted)" }}>{c.tanggalMulai}</td>
                        <td style={{ padding: "11px 14px", color: "var(--text-muted)" }}>{c.tanggalSelesai}</td>
                        <td style={{ padding: "11px 14px", fontWeight: 700, color: "var(--text)" }}>{c.durasi} hari</td>
                        <td style={{ padding: "11px 14px", color: "var(--text-muted)", maxWidth: 180 }}>{c.alasan}</td>
                        <td style={{ padding: "11px 14px" }}><Badge color={c.status==="approved"?"green":c.status==="rejected"?"red":"yellow"}>{c.status==="approved"?"✅ Disetujui":c.status==="rejected"?"❌ Ditolak":"⏳ Pending"}</Badge></td>
                        <td style={{ padding: "11px 14px" }}>
                          {c.status === "pending" && (
                            <div style={{ display: "flex", gap: 6 }}>
                              <Btn small variant="success" onClick={() => approveCuti(c.id)}>✓</Btn>
                              <Btn small variant="danger" onClick={() => rejectCuti(c.id)}>✗</Btn>
                            </div>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* NOTIFIKASI */}
          {activeTab === "notifikasi" && (
            <div>
              <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 20 }}>
                <h3 style={{ margin: 0, color: "var(--text)", fontWeight: 700 }}>Riwayat Notifikasi</h3>
                <Btn onClick={() => { setNotifForm({ tipe:"email", target:"all", pesan:"" }); setShowNotifModal(true); }}>+ Kirim Notifikasi</Btn>
              </div>
              <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
                {notifList.length === 0 && <div style={{textAlign:"center", padding:40, color:"var(--text-muted)"}}>Belum ada notifikasi terkirim</div>}
                {notifList.map(n => (
                  <div key={n.id} style={{ background: "var(--card-bg)", borderRadius: 12, padding: "14px 18px", border: "1px solid var(--border)", display: "flex", alignItems: "center", gap: 14 }}>
                    <div style={{ fontSize: 28 }}>{n.tipe === "email" ? "📧" : "📱"}</div>
                    <div style={{ flex: 1 }}>
                      <div style={{ fontWeight: 700, color: "var(--text)", marginBottom: 2 }}>{n.pesan}</div>
                      <div style={{ fontSize: 12, color: "var(--text-muted)" }}>Tujuan: {n.target === "all" ? "Semua Karyawan" : employees.find(e=>e.id===n.target)?.nama || n.target} · {n.waktu}</div>
                    </div>
                    <Badge color="green">✅ Terkirim</Badge>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* LAPORAN */}
          {activeTab === "laporan" && (
            <div>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 16, marginBottom: 24 }}>
                {[
                  { icon: "📊", title: "Laporan Payroll Excel", desc: "Export rekapitulasi gaji seluruh karyawan ke format Excel yang rapi.", btn: "Export Excel", action: () => exportPayrollExcel(activeEmployees, bulanGaji, tahunGaji) },
                  { icon: "🏦", title: "File Transfer Bank", desc: "Generate file CSV untuk upload ke portal KlikBCA / Mandiri MCM.", btn: "Export Bank CSV", action: () => setShowBankModal(true) },
                  { icon: "📋", title: "Laporan PPh 21 Tahunan", desc: "Rekap pajak PPh 21 seluruh karyawan dalam satu tahun pajak.", btn: "Export Tahunan", action: () => { const rows = [["NIK","Nama","Gaji Tahunan","PPh 21 Tahunan"], ...activeEmployees.map(e => { const g = calcGaji(e); return [e.nik, e.nama, g.bruto*12, g.pph21*12]; })]; const csv = rows.map(r=>r.join(";")).join("\n"); const blob = new Blob(["\ufeff"+csv],{type:"text/csv;charset=utf-8;"}); const url = URL.createObjectURL(blob); const a = document.createElement("a"); a.href=url; a.download=`pph21_tahunan_${tahunGaji}.csv`; a.click(); showToast("Laporan PPh 21 tahunan diekspor"); } },
                ].map(item => (
                  <div key={item.title} style={{ background: "var(--card-bg)", borderRadius: 14, padding: 20, border: "1px solid var(--border)" }}>
                    <div style={{ fontSize: 36, marginBottom: 12 }}>{item.icon}</div>
                    <h3 style={{ margin: "0 0 8px", fontSize: 15, fontWeight: 700, color: "var(--text)" }}>{item.title}</h3>
                    <p style={{ margin: "0 0 16px", fontSize: 13, color: "var(--text-muted)", lineHeight: 1.5 }}>{item.desc}</p>
                    <Btn onClick={item.action}>{item.btn}</Btn>
                  </div>
                ))}
              </div>
              <div style={{ background: "var(--card-bg)", borderRadius: 14, padding: 20, border: "1px solid var(--border)" }}>
                <h3 style={{ margin: "0 0 16px", fontSize: 15, fontWeight: 700, color: "var(--text)" }}>Rekap Tahunan per Karyawan</h3>
                <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 13 }}>
                  <thead>
                    <tr style={{ borderBottom: "2px solid var(--border)" }}>
                      {["Karyawan","Gaji Bruto Tahunan","PPh 21 Tahunan","BPJS Tahunan","Take Home Tahunan"].map(h => (
                        <th key={h} style={{ padding: "10px 14px", textAlign: "right", fontSize: 11, fontWeight: 700, color: "var(--text-muted)", textTransform: "uppercase", letterSpacing: 0.4 }}>{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {activeEmployees.length === 0 && <tr><td colSpan="5" style={{textAlign:"center", padding:20, color:"var(--text-muted)"}}>Belum ada data</td></tr>}
                    {activeEmployees.map(emp => {
                      const g = calcGaji(emp);
                      return (
                        <tr key={emp.id} style={{ borderBottom: "1px solid var(--border)" }}>
                          <td style={{ padding: "10px 14px", fontWeight: 700, color: "var(--text)" }}>{emp.nama}</td>
                          <td style={{ padding: "10px 14px", textAlign: "right", color: "var(--text)" }}>{fmt(g.bruto*12)}</td>
                          <td style={{ padding: "10px 14px", textAlign: "right", color: "#ef4444" }}>{fmt(g.pph21*12)}</td>
                          <td style={{ padding: "10px 14px", textAlign: "right", color: "var(--text)" }}>{fmt((g.bpjsKesehatan+g.bpjsTk)*12)}</td>
                          <td style={{ padding: "10px 14px", textAlign: "right", fontWeight: 800, color: "#10b981" }}>{fmt(g.takehome*12)}</td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          )}

          {/* PENGATURAN */}
          {activeTab === "pengaturan" && (
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 20 }}>
              <div style={{ background: "var(--card-bg)", borderRadius: 14, padding: 24, border: "1px solid var(--border)" }}>
                <h3 style={{ margin: "0 0 20px", fontSize: 15, fontWeight: 700, color: "var(--text)" }}>⚙️ Pengaturan Tampilan</h3>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "12px 0", borderBottom: "1px solid var(--border)" }}>
                  <div>
                    <div style={{ fontWeight: 600, color: "var(--text)", fontSize: 14 }}>Mode Gelap</div>
                    <div style={{ fontSize: 12, color: "var(--text-muted)" }}>Gunakan tema gelap untuk antarmuka</div>
                  </div>
                  <div onClick={() => setDarkMode(!darkMode)} style={{ width: 44, height: 24, borderRadius: 12, background: darkMode?"#6366f1":"var(--border)", cursor: "pointer", position: "relative", transition: "background 0.2s" }}>
                    <div style={{ width: 18, height: 18, borderRadius: "50%", background: "#fff", position: "absolute", top: 3, left: darkMode?22:3, transition: "left 0.2s" }} />
                  </div>
                </div>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", padding: "12px 0" }}>
                  <div>
                    <div style={{ fontWeight: 600, color: "var(--text)", fontSize: 14 }}>Bahasa</div>
                    <div style={{ fontSize: 12, color: "var(--text-muted)" }}>Pilih bahasa antarmuka</div>
                  </div>
                  <select value={lang} onChange={e => setLang(e.target.value)} style={{ padding: "6px 12px", border: "1.5px solid var(--border)", borderRadius: 8, background: "var(--input-bg)", color: "var(--text)", fontSize: 13 }}>
                    <option value="id">🇮🇩 Indonesia</option>
                    <option value="en">🇬🇧 English</option>
                  </select>
                </div>
              </div>
              <div style={{ background: "var(--card-bg)", borderRadius: 14, padding: 24, border: "1px solid var(--border)" }}>
                <h3 style={{ margin: "0 0 20px", fontSize: 15, fontWeight: 700, color: "var(--text)" }}>🏦 Komponen Gaji Default</h3>
                {[["Tunjangan Makan", "Rp 750.000"],["Tunjangan Transport", "Rp 500.000"],["BPJS Kesehatan", "1% dari Bruto"],["BPJS Ketenagakerjaan", "2% dari Bruto"],["PPh 21", "Otomatis (Tarif Progresif)"],["PTKP (TK/0)", "Rp 54.000.000 / tahun"]].map(([k,v]) => (
                  <div key={k} style={{ display: "flex", justifyContent: "space-between", padding: "9px 0", borderBottom: "1px solid var(--border)", fontSize: 13 }}>
                    <span style={{ color: "var(--text-muted)" }}>{k}</span>
                    <span style={{ fontWeight: 700, color: "var(--text)" }}>{v}</span>
                  </div>
                ))}
              </div>
              <div style={{ background: "var(--card-bg)", borderRadius: 14, padding: 24, border: "1px solid var(--border)" }}>
                <h3 style={{ margin: "0 0 20px", fontSize: 15, fontWeight: 700, color: "var(--text)" }}>📋 Tarif PPh 21 (TER)</h3>
                {[["≤ Rp 60 Juta","5%"],["Rp 60-250 Juta","15%"],["Rp 250-500 Juta","25%"],["Rp 500 Juta – 5 Miliar","30%"],["> Rp 5 Miliar","35%"]].map(([lapisan, tarif]) => (
                  <div key={lapisan} style={{ display: "flex", justifyContent: "space-between", padding: "8px 0", borderBottom: "1px solid var(--border)", fontSize: 13 }}>
                    <span style={{ color: "var(--text-muted)" }}>{lapisan}</span>
                    <Badge color="purple">{tarif}</Badge>
                  </div>
                ))}
              </div>
              <div style={{ background: "var(--card-bg)", borderRadius: 14, padding: 24, border: "1px solid var(--border)" }}>
                <h3 style={{ margin: "0 0 20px", fontSize: 15, fontWeight: 700, color: "var(--text)" }}>ℹ️ Informasi Perusahaan</h3>
                {[["Nama","PT. HIJAU SURYA"],["NPWP","01.234.567.8-901.000"],["Alamat","Jl. Gatot Subroto No. 88"],["Kota","Jakarta Selatan"],["Periode Gaji","Akhir bulan"],["Bank Utama","BCA / Mandiri / BNI / BRI"]].map(([k,v]) => (
                  <div key={k} style={{ display: "flex", justifyContent: "space-between", padding: "8px 0", borderBottom: "1px solid var(--border)", fontSize: 13 }}>
                    <span style={{ color: "var(--text-muted)" }}>{k}</span>
                    <span style={{ fontWeight: 600, color: "var(--text)" }}>{v}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

        </div>
      </div>

      {/* ── MODALS (SEMUA DIKEMBALIKAN) ── */}

      {showSlip && <SlipGaji emp={showSlip} bulan={bulanGaji} tahun={tahunGaji} onClose={() => setShowSlip(null)} />}

      {showEmpModal && (
        <Modal title={editEmp ? "Edit Karyawan" : "Tambah Karyawan Baru"} onClose={() => setShowEmpModal(false)} wide>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0 20px" }}>
            <Input label="NIK" value={empForm.nik} onChange={e => setEmpForm(p=>({...p,nik:e.target.value}))} />
            <Input label="Nama Lengkap *" value={empForm.nama} onChange={e => setEmpForm(p=>({...p,nama:e.target.value}))} />
            <Select label="Jabatan" value={empForm.posisi} onChange={e => setEmpForm(p=>({...p,posisi:e.target.value}))}>{POSITIONS.map(p => <option key={p}>{p}</option>)}</Select>
            <Select label="Departemen" value={empForm.departemen} onChange={e => setEmpForm(p=>({...p,departemen:e.target.value}))}>{DEPARTMENTS.map(d => <option key={d}>{d}</option>)}</Select>
            <Input label="Gaji Pokok (Rp)" type="number" value={empForm.gajiPokok} onChange={e => setEmpForm(p=>({...p,gajiPokok:+e.target.value}))} />
            <Input label="Tunjangan Jabatan (Rp)" type="number" value={empForm.tunjanganJabatan} onChange={e => setEmpForm(p=>({...p,tunjanganJabatan:+e.target.value}))} />
            <Select label="Bank" value={empForm.bank} onChange={e => setEmpForm(p=>({...p,bank:e.target.value}))}>{["BCA","Mandiri","BNI","BRI","BSI"].map(b => <option key={b}>{b}</option>)}</Select>
            <Input label="No. Rekening" value={empForm.rekening} onChange={e => setEmpForm(p=>({...p,rekening:e.target.value}))} />
          </div>
          <div style={{ display: "flex", gap: 10, marginTop: 20 }}>
            <Btn onClick={saveEmp}>{editEmp ? "Simpan Perubahan" : "Tambah Karyawan"}</Btn>
            <Btn variant="outline" onClick={() => setShowEmpModal(false)}>Batal</Btn>
          </div>
        </Modal>
      )}

      {showCutiModal && (
        <Modal title="Pengajuan Cuti / Izin" onClose={() => setShowCutiModal(false)}>
          <Select label="Karyawan" value={cutiForm.empId} onChange={e => setCutiForm(p=>({...p,empId:e.target.value}))}>
            <option value="">-- Pilih Karyawan --</option>
            {employees.map(e => <option key={e.id} value={e.id}>{e.nama}</option>)}
          </Select>
          <Select label="Jenis Cuti" value={cutiForm.jenis} onChange={e => setCutiForm(p=>({...p,jenis:e.target.value}))}>
            {["Tahunan","Sakit","Melahirkan","Menikah","Keluarga Meninggal","Izin Khusus"].map(j => <option key={j}>{j}</option>)}
          </Select>
          <Input label="Tanggal Mulai" type="date" value={cutiForm.tanggalMulai} onChange={e => setCutiForm(p=>({...p,tanggalMulai:e.target.value}))} />
          <Input label="Tanggal Selesai" type="date" value={cutiForm.tanggalSelesai} onChange={e => setCutiForm(p=>({...p,tanggalSelesai:e.target.value}))} />
          <div style={{ marginBottom: 14 }}>
            <label style={{ display: "block", fontSize: 12, fontWeight: 600, color: "var(--text-muted)", marginBottom: 4, textTransform: "uppercase" }}>Alasan</label>
            <textarea value={cutiForm.alasan} onChange={e => setCutiForm(p=>({...p,alasan:e.target.value}))} rows={3} style={{ width: "100%", padding: "9px 12px", border: "1.5px solid var(--border)", borderRadius: 8, fontSize: 14, background: "var(--input-bg)", color: "var(--text)", outline: "none", resize: "vertical" }} />
          </div>
          {cutiForm.tanggalMulai && cutiForm.tanggalSelesai && (
            <div style={{ background: darkMode?"#1e2e4f":"#eff6ff", borderRadius: 8, padding: "10px 14px", marginBottom: 16, fontSize: 13, color: "#1e40af" }}>
              Durasi: <b>{Math.round((new Date(cutiForm.tanggalSelesai)-new Date(cutiForm.tanggalMulai))/(1000*60*60*24)+1)} hari kerja</b>
            </div>
          )}
          <div style={{ display: "flex", gap: 10 }}>
            <Btn onClick={saveCuti}>Ajukan Cuti</Btn>
            <Btn variant="outline" onClick={() => setShowCutiModal(false)}>Batal</Btn>
          </div>
        </Modal>
      )}

      {showNotifModal && (
        <Modal title="Kirim Notifikasi" onClose={() => setShowNotifModal(false)}>
          <Select label="Tipe Notifikasi" value={notifForm.tipe} onChange={e => setNotifForm(p=>({...p,tipe:e.target.value}))}>
            <option value="email">📧 Email</option>
            <option value="whatsapp">📱 WhatsApp</option>
          </Select>
          <Select label="Tujuan" value={notifForm.target} onChange={e => setNotifForm(p=>({...p,target:e.target.value}))}>
            <option value="all">📢 Semua Karyawan</option>
            {employees.map(e => <option key={e.id} value={e.id}>{e.nama}</option>)}
          </Select>
          <div style={{ marginBottom: 14 }}>
            <label style={{ display: "block", fontSize: 12, fontWeight: 600, color: "var(--text-muted)", marginBottom: 4, textTransform: "uppercase" }}>Pesan</label>
            <textarea value={notifForm.pesan} onChange={e => setNotifForm(p=>({...p,pesan:e.target.value}))} rows={4} style={{ width: "100%", padding: "9px 12px", border: "1.5px solid var(--border)", borderRadius: 8, fontSize: 14, background: "var(--input-bg)", color: "var(--text)", outline: "none", resize: "vertical" }} placeholder={`Contoh: Slip gaji bulan ${MONTH_NAMES[bulanGaji-1]} ${tahunGaji} sudah tersedia`} />
          </div>
          <div style={{ display: "flex", gap: 10 }}>
            <Btn onClick={sendNotif}>Kirim Sekarang</Btn>
            <Btn variant="outline" onClick={() => setShowNotifModal(false)}>Batal</Btn>
          </div>
        </Modal>
      )}

      {showBankModal && (
        <Modal title="Export Transfer Bank Massal" onClose={() => setShowBankModal(false)}>
          <div style={{ marginBottom: 20, fontSize: 14, color: "var(--text-muted)", lineHeight: 1.6 }}>
            Sistem akan membuat file CSV yang dirancang khusus untuk rapi saat dibuka di Excel, dan siap untuk portal bank.
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12, marginBottom: 20 }}>
            {["BCA","Mandiri","BNI","BRI","Semua Bank"].map(bank => {
              const empBank = bank === "Semua Bank" ? activeEmployees : activeEmployees.filter(e => e.bank === bank);
              const total = empBank.reduce((s, e) => s + calcGaji(e).takehome, 0);
              return (
                <div key={bank} style={{ background: "var(--input-bg)", borderRadius: 10, padding: 14, border: "1px solid var(--border)", cursor: "pointer" }} onClick={() => { exportBankCSV(activeEmployees, bulanGaji, tahunGaji, bank === "Semua Bank" ? null : bank); setShowBankModal(false); showToast(`File transfer ${bank} berhasil dibuat`); }}>
                  <div style={{ fontWeight: 700, color: "var(--text)", marginBottom: 4 }}>🏦 {bank}</div>
                  <div style={{ fontSize: 12, color: "var(--text-muted)" }}>{empBank.length} karyawan</div>
                  <div style={{ fontSize: 13, fontWeight: 700, color: "#6366f1", marginTop: 4 }}>{fmt(total)}</div>
                  <div style={{ fontSize: 11, color: "#10b981", marginTop: 6, fontWeight: 600 }}>→ Download CSV</div>
                </div>
              );
            })}
          </div>
        </Modal>
      )}

      {confirmDelete && (
        <Modal title="Konfirmasi Hapus" onClose={() => setConfirmDelete(null)}>
          <p style={{ color: "var(--text)", marginBottom: 20 }}>Yakin hapus karyawan ini secara permanen?</p>
          <div style={{ display: "flex", gap: 10 }}>
            <Btn variant="danger" onClick={() => deleteEmp(confirmDelete)}>Hapus</Btn>
            <Btn variant="outline" onClick={() => setConfirmDelete(null)}>Batal</Btn>
          </div>
        </Modal>
      )}

      {toast && (
        <div style={{ position: "fixed", bottom: 24, right: 24, background: toast.type === "error" ? "#ef4444" : "#10b981", color: "#fff", padding: "12px 20px", borderRadius: 12, fontSize: 14, fontWeight: 600, zIndex: 9999 }}>
          {toast.type === "error" ? "❌" : "✅"} {toast.msg}
        </div>
      )}

      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800;900&display=swap');
        * { box-sizing: border-box; } body { margin: 0; }
        ::-webkit-scrollbar { width: 6px; height: 6px; }
        ::-webkit-scrollbar-thumb { background: #6366f1; border-radius: 3px; }
        input:focus, select:focus { border-color: #6366f1 !important; box-shadow: 0 0 0 3px rgba(99,102,241,0.15); }
        @media print { body * { visibility: hidden; } #slip-print, #slip-print * { visibility: visible; } #slip-print { position: fixed; left: 0; top: 0; width: 100%; } }
      `}</style>
    </div>
  );
}