import React, { useRef } from 'react';
import { Modal, Btn } from './UI';
import { calcGaji, fmt, MONTH_NAMES } from '../utils/data';

export default function SlipGaji({ emp, bulan, tahun, onClose }) {
  const g = calcGaji(emp);
  const printRef = useRef();
  const doPrint = () => { window.print(); };
  
  return (
    <Modal title="Slip Gaji" onClose={onClose} wide>
      <div ref={printRef} id="slip-print" style={{ fontFamily: "Arial, sans-serif" }}>
        <div style={{ textAlign: "center", borderBottom: "2px solid #6366f1", paddingBottom: 12, marginBottom: 16 }}>
          <div style={{ fontSize: 20, fontWeight: 800, color: "#6366f1" }}>PT. HIJAU SURYA</div>
          <div style={{ fontSize: 13, color: "#666" }}>Jl. Gatot Subroto No. 88, Jakarta Selatan</div>
          <div style={{ fontSize: 15, fontWeight: 700, marginTop: 8, color: "#333" }}>SLIP GAJI — {MONTH_NAMES[bulan - 1]} {tahun}</div>
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "4px 24px", fontSize: 13, marginBottom: 16 }}>
          {[["NIK", emp.nik],["Nama", emp.nama],["Jabatan", emp.posisi],["Departemen", emp.departemen],["Bank", emp.bank],["No. Rekening", emp.rekening]].map(([k,v]) => (
            <div key={k} style={{ display: "flex", gap: 8, padding: "3px 0" }}>
              <span style={{ color: "#666", minWidth: 110 }}>{k}</span>
              <span style={{ fontWeight: 600, color: "#222" }}>{v}</span>
            </div>
          ))}
        </div>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
          <div>
            <div style={{ fontWeight: 700, fontSize: 13, borderBottom: "1px solid #eee", paddingBottom: 6, marginBottom: 8, color: "#166534" }}>PENDAPATAN</div>
            {[
              ["Gaji Pokok", emp.gajiPokok],
              ["Tunjangan Makan", g.tunjanganMakan],
              ["Tunjangan Transport", g.tunjanganTransport],
              g.tunjanganJabatan > 0 && ["Tunjangan Jabatan", g.tunjanganJabatan],
              g.bonus > 0 && ["Bonus", g.bonus],
              g.lembur > 0 && [`Lembur (${emp.jamLembur} jam)`, g.lembur],
            ].filter(Boolean).map(([k, v]) => (
              <div key={k} style={{ display: "flex", justifyContent: "space-between", fontSize: 13, padding: "3px 0", color: "#333" }}>
                <span>{k}</span><span style={{ fontWeight: 600 }}>{fmt(v)}</span>
              </div>
            ))}
            <div style={{ display: "flex", justifyContent: "space-between", fontSize: 13, padding: "8px 0 3px", borderTop: "1px solid #eee", marginTop: 6, fontWeight: 700, color: "#166534" }}>
              <span>Total Pendapatan</span><span>{fmt(g.bruto)}</span>
            </div>
          </div>
          <div>
            <div style={{ fontWeight: 700, fontSize: 13, borderBottom: "1px solid #eee", paddingBottom: 6, marginBottom: 8, color: "#991b1b" }}>POTONGAN</div>
            {[
              ["BPJS Kesehatan (1%)", g.bpjsKesehatan],
              ["BPJS Ketenagakerjaan (2%)", g.bpjsTk],
              ["PPh 21", g.pph21],
            ].map(([k, v]) => (
              <div key={k} style={{ display: "flex", justifyContent: "space-between", fontSize: 13, padding: "3px 0", color: "#333" }}>
                <span>{k}</span><span style={{ fontWeight: 600 }}>{fmt(v)}</span>
              </div>
            ))}
            <div style={{ display: "flex", justifyContent: "space-between", fontSize: 13, padding: "8px 0 3px", borderTop: "1px solid #eee", marginTop: 6, fontWeight: 700, color: "#991b1b" }}>
              <span>Total Potongan</span><span>{fmt(g.totalPotongan)}</span>
            </div>
          </div>
        </div>
        <div style={{ background: "#6366f1", color: "#fff", borderRadius: 10, padding: "12px 20px", display: "flex", justifyContent: "space-between", alignItems: "center", marginTop: 16 }}>
          <span style={{ fontSize: 15, fontWeight: 700 }}>GAJI BERSIH (Take Home Pay)</span>
          <span style={{ fontSize: 20, fontWeight: 800 }}>{fmt(g.takehome)}</span>
        </div>
      </div>
      <div style={{ display: "flex", gap: 10, marginTop: 20 }}>
        <Btn onClick={doPrint}>🖨️ Cetak</Btn>
        <Btn variant="outline" onClick={onClose}>Tutup</Btn>
      </div>
    </Modal>
  );
}