import { useNavigate } from "react-router-dom";

const tools = [
  {
    path: "/captable",
    icon: "◈",
    title: "주주명부 & Cap Table",
    desc: "주주 등록·수정, 유상증자 희석 시뮬레이션, 지분 구조 시각화",
    tags: ["3자배정", "주주배정", "희석률 계산", "차트"],
    color: "#1e40af",
    bg: "#eff6ff",
  },
  {
    path: "/registry",
    icon: "≡",
    title: "법인등기 체크리스트",
    desc: "유상증자·이사등기·본점이전 유형별 필요서류와 기한 자동 생성",
    tags: ["기한 자동 계산", "서류 목록", "진행 추적"],
    color: "#065f46",
    bg: "#ecfdf5",
  },
];

export default function Home() {
  const nav = useNavigate();
  return (
    <div style={{ minHeight: "100vh", background: "#f8fafc", fontFamily: "'Pretendard', 'Apple SD Gothic Neo', sans-serif" }}>
      <div style={{ maxWidth: 780, margin: "0 auto", padding: "4rem 1.5rem 2rem" }}>

        <div style={{ marginBottom: "3rem" }}>
          <div style={{ fontSize: 13, fontWeight: 500, color: "#64748b", letterSpacing: "0.08em", textTransform: "uppercase", marginBottom: 12 }}>
            Legal Ops Tools
          </div>
          <h1 style={{ fontSize: 32, fontWeight: 600, color: "#0f172a", margin: 0, lineHeight: 1.3 }}>
            경영관리 실무 도구
          </h1>
          <p style={{ fontSize: 16, color: "#64748b", marginTop: 12, lineHeight: 1.7 }}>
            법인 운영 실무에서 직접 사용하는 도구들입니다.
            주주명부 관리부터 법인등기 체크리스트까지.
          </p>
        </div>

        <div style={{ display: "grid", gap: 14 }}>
          {tools.map(t => (
            <div key={t.path} onClick={() => nav(t.path)}
              style={{ background: "#fff", border: "0.5px solid #e2e8f0", borderRadius: 14, padding: "1.5rem", cursor: "pointer", transition: "box-shadow .15s, border-color .15s", display: "flex", alignItems: "flex-start", gap: 18 }}
              onMouseEnter={e => { e.currentTarget.style.borderColor = t.color; e.currentTarget.style.boxShadow = `0 0 0 3px ${t.color}18`; }}
              onMouseLeave={e => { e.currentTarget.style.borderColor = "#e2e8f0"; e.currentTarget.style.boxShadow = "none"; }}>
              <div style={{ width: 48, height: 48, borderRadius: 12, background: t.bg, color: t.color, fontSize: 22, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                {t.icon}
              </div>
              <div style={{ flex: 1 }}>
                <div style={{ fontSize: 17, fontWeight: 600, color: "#0f172a", marginBottom: 5 }}>{t.title}</div>
                <div style={{ fontSize: 14, color: "#64748b", lineHeight: 1.6, marginBottom: 10 }}>{t.desc}</div>
                <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
                  {t.tags.map(tag => (
                    <span key={tag} style={{ fontSize: 11, padding: "3px 9px", borderRadius: 20, background: t.bg, color: t.color, fontWeight: 500 }}>{tag}</span>
                  ))}
                </div>
              </div>
              <div style={{ color: "#cbd5e1", fontSize: 20, alignSelf: "center" }}>→</div>
            </div>
          ))}
        </div>

        <div style={{ marginTop: "3rem", paddingTop: "1.5rem", borderTop: "0.5px solid #e2e8f0", fontSize: 12, color: "#94a3b8" }}>
          Built with React · 실무 경험 기반 제작
        </div>
      </div>
    </div>
  );
}
