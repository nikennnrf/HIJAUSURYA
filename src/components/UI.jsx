import React from 'react';

export function Badge({ color, children }) {
  const map = {
    green: { bg: "#dcfce7", text: "#166534" },
    red: { bg: "#fee2e2", text: "#991b1b" },
    yellow: { bg: "#fef9c3", text: "#854d0e" },
    blue: { bg: "#dbeafe", text: "#1e40af" },
    purple: { bg: "#ede9fe", text: "#5b21b6" },
    gray: { bg: "#f3f4f6", text: "#374151" },
  };
  const s = map[color] || map.gray;
  return <span style={{ background: s.bg, color: s.text, fontSize: 11, fontWeight: 600, padding: "2px 8px", borderRadius: 20, letterSpacing: 0.2 }}>{children}</span>;
}

export function Modal({ title, onClose, children, wide }) {
  return (
    <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.45)", zIndex: 1000, display: "flex", alignItems: "center", justifyContent: "center", padding: 16 }} onClick={onClose}>
      <div style={{ background: "var(--card-bg)", borderRadius: 16, width: "100%", maxWidth: wide ? 780 : 520, maxHeight: "90vh", overflow: "auto", boxShadow: "0 25px 60px rgba(0,0,0,0.25)" }} onClick={e => e.stopPropagation()}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "20px 24px", borderBottom: "1px solid var(--border)" }}>
          <h3 style={{ margin: 0, fontSize: 17, fontWeight: 700, color: "var(--text)" }}>{title}</h3>
          <button onClick={onClose} style={{ background: "none", border: "none", fontSize: 22, cursor: "pointer", color: "var(--text-muted)", lineHeight: 1 }}>×</button>
        </div>
        <div style={{ padding: 24 }}>{children}</div>
      </div>
    </div>
  );
}

export function Input({ label, ...props }) {
  return (
    <div style={{ marginBottom: 14 }}>
      {label && <label style={{ display: "block", fontSize: 12, fontWeight: 600, color: "var(--text-muted)", marginBottom: 4, textTransform: "uppercase", letterSpacing: 0.5 }}>{label}</label>}
      <input style={{ width: "100%", padding: "9px 12px", border: "1.5px solid var(--border)", borderRadius: 8, fontSize: 14, background: "var(--input-bg)", color: "var(--text)", outline: "none", boxSizing: "border-box", transition: "border-color 0.2s" }} {...props} />
    </div>
  );
}

export function Select({ label, children, ...props }) {
  return (
    <div style={{ marginBottom: 14 }}>
      {label && <label style={{ display: "block", fontSize: 12, fontWeight: 600, color: "var(--text-muted)", marginBottom: 4, textTransform: "uppercase", letterSpacing: 0.5 }}>{label}</label>}
      <select style={{ width: "100%", padding: "9px 12px", border: "1.5px solid var(--border)", borderRadius: 8, fontSize: 14, background: "var(--input-bg)", color: "var(--text)", outline: "none", boxSizing: "border-box" }} {...props}>{children}</select>
    </div>
  );
}

export function StatCard({ icon, label, value, sub, accent }) {
  return (
    <div style={{ background: "var(--card-bg)", borderRadius: 14, padding: "18px 20px", border: "1px solid var(--border)", display: "flex", alignItems: "flex-start", gap: 14 }}>
      <div style={{ width: 44, height: 44, borderRadius: 12, background: accent + "22", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 22, flexShrink: 0 }}>{icon}</div>
      <div>
        <p style={{ margin: 0, fontSize: 12, color: "var(--text-muted)", fontWeight: 600, textTransform: "uppercase", letterSpacing: 0.4 }}>{label}</p>
        <p style={{ margin: "3px 0 2px", fontSize: 22, fontWeight: 800, color: "var(--text)", letterSpacing: -0.5 }}>{value}</p>
        {sub && <p style={{ margin: 0, fontSize: 12, color: accent || "var(--text-muted)" }}>{sub}</p>}
      </div>
    </div>
  );
}

export function Btn({ onClick, variant = "primary", children, small, disabled, style: sx }) {
  const base = { cursor: disabled ? "not-allowed" : "pointer", border: "none", borderRadius: 8, fontWeight: 600, fontSize: small ? 12 : 14, padding: small ? "5px 12px" : "9px 18px", transition: "all 0.15s", opacity: disabled ? 0.5 : 1, ...sx };
  const styles = {
    primary: { ...base, background: "var(--accent)", color: "#fff" },
    outline: { ...base, background: "transparent", border: "1.5px solid var(--border)", color: "var(--text)" },
    danger: { ...base, background: "#ef4444", color: "#fff" },
    success: { ...base, background: "#10b981", color: "#fff" },
    ghost: { ...base, background: "transparent", color: "var(--text-muted)" },
  };
  return <button style={styles[variant]} onClick={onClick} disabled={disabled}>{children}</button>;
}