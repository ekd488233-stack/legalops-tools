import { useNavigate, useLocation } from "react-router-dom";

export default function Layout({ children }) {
  const nav = useNavigate();
  const loc = useLocation();
  const isHome = loc.pathname === "/";

  return (
    <div style={{ minHeight: "100vh", background: "#f8fafc", fontFamily: "'Pretendard', 'Apple SD Gothic Neo', sans-serif" }}>
      <header style={{ background: "#fff", borderBottom: "0.5px solid #e2e8f0", padding: "0 1.5rem", height: 52, display: "flex", alignItems: "center", justifyContent: "space-between", position: "sticky", top: 0, zIndex: 10 }}>
        <div onClick={() => nav("/")} style={{ display: "flex", alignItems: "center", gap: 8, cursor: "pointer" }}>
          <div style={{ width: 26, height: 26, borderRadius: 7, background: "#0f172a", display: "flex", alignItems: "center", justifyContent: "center" }}>
            <span style={{ color: "#fff", fontSize: 13 }}>⚖</span>
          </div>
          <span style={{ fontSize: 14, fontWeight: 600, color: "#0f172a" }}>Legal Ops</span>
        </div>
        {!isHome && (
          <button onClick={() => nav("/")} style={{ fontSize: 13, color: "#64748b", background: "none", border: "none", cursor: "pointer", display: "flex", alignItems: "center", gap: 4 }}>
            ← 홈으로
          </button>
        )}
      </header>
      <main style={{ maxWidth: 900, margin: "0 auto", padding: "1.5rem" }}>
        {children}
      </main>
    </div>
  );
}
