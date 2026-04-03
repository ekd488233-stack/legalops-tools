import { useState, useMemo } from "react";

// ── 등기 유형별 데이터 ──────────────────────────────────────────
const REGISTRY_TYPES = {
  increase: {
    label: "유상증자",
    icon: "↑",
    color: "#1e40af",
    bg: "#eff6ff",
    subtypes: {
      third: { label: "3자배정" },
      rights: { label: "주주배정" },
      mixed: { label: "혼합배정" },
    },
    deadline: "납입일로부터 14일 이내 등기 신청",
    getSteps: (sub, opts) => {
      const { baseDate, capital, shares, price } = opts;
      const d = baseDate ? new Date(baseDate) : new Date();
      const add = n => { const x = new Date(d); x.setDate(x.getDate()+n); return x.toLocaleDateString("ko-KR"); };
      const isThird = sub === "third" || sub === "mixed";
      const isRights = sub === "rights" || sub === "mixed";
      return [
        {
          phase: "사전 준비", steps: [
            { id:"i1", title:"정관 확인", desc:"정관상 수권주식 총수 내 신주 발행 여부 확인. 초과 시 정관 변경 선행 필요", urgent:false,
              docs:["정관 사본"] },
            { id:"i2", title:"이사회 소집 통지", desc:`이사회 개최 3일 전까지 각 이사에게 소집 통지 발송 (일시·장소·안건 명시)`, date: add(-3), urgent:false,
              docs:["이사회 소집통지서 (이사 전원 서명 또는 개별 발송)"] },
          ]
        },
        {
          phase: "이사회 결의", steps: [
            { id:"i3", title:"이사회 결의", desc:"신주 발행 사항 결의: 종류·수·발행가액·납입기일·배정 방법", urgent:true,
              docs:["이사회 의사록 (인감 날인)", "출석이사 인감증명서"] },
            ...(isThird ? [{ id:"i3b", title:"신주 배정 통지서 발송", desc:`납입기일 2주 전까지 신규 투자자에게 배정 통지`, date: add(1), urgent:false,
              docs:["신주배정통지서 (내용증명 또는 등기우편 권장)"] }] : []),
            ...(isRights ? [{ id:"i3c", title:"주주 신주 배정 통지", desc:"기존 주주에게 배정 비율·청약기간 통보", date: add(1), urgent:false,
              docs:["신주배정통지서", "청약서 양식"] }] : []),
          ]
        },
        {
          phase: "청약 및 납입", steps: [
            { id:"i4", title:"신주 청약서 징구", desc:"투자자(또는 기존주주) 서명·날인 받기. 법인인 경우 법인 인감 필요", urgent:true,
              docs:["신주청약서 (자사 양식)", "법인등기부등본 (법인 청약자)", "법인 인감증명서"] },
            { id:"i5", title:"주금 납입", desc:`납입일에 지정 계좌로 납입. 가상계좌 또는 법인 계좌 사용. 납입 즉시 인출 금지`, urgent:true,
              docs:["주금납입영수증 (잔고증명서 + 입금확인증)"] },
            { id:"i6", title:"잔고증명서 발급", desc:"납입일 당일 기준 은행에서 발급. 납입금액 이상이어야 함", urgent:true,
              docs:["잔고증명서 (은행 발급, 납입일 기준)"] },
          ]
        },
        {
          phase: "등기 신청", steps: [
            { id:"i7", title:"주주명부 업데이트", desc:"신규 주주 포함하여 주주명부 갱신 및 날인", urgent:true,
              docs:["변경 주주명부 (대표이사 기명날인)"] },
            { id:"i8", title:"주권미발행확인서 작성", desc:"주권을 발행하지 않는 경우 필수 첨부", urgent:false,
              docs:["주권미발행확인서 (대표이사 날인)"] },
            { id:"i9", title:"등록면허세 납부", desc:`증자 금액의 0.4% (과밀억제권역 1.2%). 위택스 온라인 납부 가능`, urgent:true,
              docs:["등록면허세 납부영수증"] },
            { id:"i10", title:"법무사 경유 또는 전자등기 접수", desc:`납입일로부터 14일 이내 접수. 지연 시 과태료 발생`, date: add(14), urgent:true,
              docs:[
                "변경등기신청서",
                "이사회 의사록 (인감 날인본)",
                "신주청약서",
                "주금납입영수증 (잔고증명서)",
                "주주명부",
                "주권미발행확인서",
                "등록면허세 영수증",
                "대표이사 인감증명서",
                "법인인감증명서",
                ...(isThird ? ["신주배정통지서"] : []),
              ]
            },
          ]
        },
        {
          phase: "등기 완료 후", steps: [
            { id:"i11", title:"등기부등본 발급 확인", desc:"변경사항 반영 여부 확인", urgent:false, docs:["등기부등본"] },
            { id:"i12", title:"사업자등록증 정정", desc:"자본금 변경 시 관할 세무서 정정 신청", urgent:false,
              docs:["사업자등록증 정정신청서", "등기부등본"] },
            { id:"i13", title:"투자자 요청 서류 발송", desc:"계약서상 요구한 서류 목록 확인 후 발송", urgent:false,
              docs:["등기부등본", "공증 의사록 사본", "주주명부", "기타 계약서 명시 서류"] },
          ]
        },
      ];
    }
  },
  director: {
    label: "이사 등기",
    icon: "◎",
    color: "#065f46",
    bg: "#ecfdf5",
    subtypes: {
      appoint: { label: "이사 선임" },
      resign: { label: "이사 사임" },
      both: { label: "선임 + 사임 동시" },
    },
    deadline: "취임(사임)일로부터 14일 이내 등기 신청",
    getSteps: (sub, opts) => {
      const { baseDate, isSmall } = opts;
      const d = baseDate ? new Date(baseDate) : new Date();
      const add = n => { const x = new Date(d); x.setDate(x.getDate()+n); return x.toLocaleDateString("ko-KR"); };
      const noticeDays = isSmall ? -7 : -14;
      const isAppoint = sub === "appoint" || sub === "both";
      const isResign = sub === "resign" || sub === "both";
      return [
        {
          phase: "사전 준비", steps: [
            { id:"d1", title:"임기 만료일 / 사임 의사 확인", desc:"등기부등본상 임기 확인. 임기 만료 전 선임 필요 (공백 방지)", urgent:true,
              docs:["등기부등본 (현재 이사 임기 확인)"] },
            { id:"d2", title:"주주총회 소집 통지 발송", desc:`주총 개최 ${Math.abs(noticeDays)}일 전 각 주주에게 발송. 소규모 주주사 동의 시 기간 단축 가능`, date: add(noticeDays), urgent:true,
              docs:["주주총회 소집통지서 (내용증명 또는 이메일+문자)", "기간단축동의서 (해당 시)"] },
          ]
        },
        ...(isAppoint ? [{
          phase: "이사 선임", steps: [
            { id:"d3", title:"주주총회 결의 (이사 선임)", desc:"보통결의 (출석주주 의결권 과반 + 발행주식 1/4 이상). 의사록 당일 작성", urgent:true,
              docs:["주주총회 의사록 (대표이사 기명날인)", "주주출석부"] },
            { id:"d4", title:"취임동의서 징구", desc:"신임 이사 본인 서명·날인. 법인인 경우 법인 인감 필요", urgent:true,
              docs:["취임동의서 (이사 인감 날인)", "이사 인감증명서 (발행 3개월 이내)", "이사 주민등록초본"] },
          ]
        }] : []),
        ...(isResign ? [{
          phase: "이사 사임", steps: [
            { id:"d5", title:"사임서 수령", desc:"사임 이사 자필 서명 또는 인감 날인. 사임 일자 명시 필수", urgent:true,
              docs:["사임서 (이사 인감 날인 권장)", "이사 인감증명서"] },
          ]
        }] : []),
        {
          phase: "등기 신청", steps: [
            { id:"d6", title:"등록면허세 납부", desc:"이사 1인당 40,000원 (과밀억제권역 120,000원)", urgent:true,
              docs:["등록면허세 납부영수증"] },
            { id:"d7", title:"전자등기 신청 또는 법무사 접수", desc:`취임(사임)일로부터 14일 이내. 주총 결의일 기준`, date: add(14), urgent:true,
              docs:[
                "변경등기신청서",
                "주주총회 의사록",
                "주주명부",
                ...(isAppoint ? ["취임동의서", "이사 인감증명서", "이사 주민등록초본"] : []),
                ...(isResign ? ["사임서"] : []),
                "대표이사 인감증명서",
                "법인인감증명서",
                "등록면허세 영수증",
              ]
            },
          ]
        },
        {
          phase: "등기 완료 후", steps: [
            { id:"d8", title:"등기부등본 확인", desc:"신임 이사 반영 여부 확인", urgent:false, docs:["등기부등본"] },
            { id:"d9", title:"임원계약서 체결", desc:"취임 이사와 보수, 임기, 직무 범위 확정", urgent:false,
              docs:["임원계약서 (자사 양식)"] },
            { id:"d10", title:"법인 인감 정보 업데이트", desc:"대표이사 변경 시 인감증명서 신규 발급", urgent:false, docs:[] },
          ]
        }
      ];
    }
  },
  relocation: {
    label: "본점이전",
    icon: "→",
    color: "#7c3aed",
    bg: "#f5f3ff",
    subtypes: {
      same: { label: "같은 등기소 관할 내" },
      diff: { label: "다른 등기소 관할로" },
    },
    deadline: "이전일로부터 14일 이내 등기 신청",
    getSteps: (sub, opts) => {
      const { baseDate, needsArticles } = opts;
      const d = baseDate ? new Date(baseDate) : new Date();
      const add = n => { const x = new Date(d); x.setDate(x.getDate()+n); return x.toLocaleDateString("ko-KR"); };
      const isDiff = sub === "diff";
      return [
        {
          phase: "사전 준비", steps: [
            { id:"r1", title:"정관상 본점 표시 확인", desc:"정관에 '서울특별시' 등 광역 단위만 기재된 경우 정관 변경 불필요. 구체 주소 기재 시 정관 변경 선행 필요", urgent:true,
              docs:["정관 사본 (본점 관련 조항 확인)"] },
            ...(needsArticles ? [{ id:"r1b", title:"정관 변경 (필요 시)", desc:"주주총회 특별결의 필요 (출석주주 2/3 이상 + 발행주식 1/3 이상)", urgent:true,
              docs:["주주총회 의사록 (특별결의)", "개정 정관"] }] : []),
            { id:"r2", title:"임대차계약서 체결", desc:"신 소재지 임대차계약서 준비. 법인 명의 계약 필수. 입주 가능 날짜 확인", urgent:true,
              docs:["임대차계약서 (법인 명의, 인감 날인본)"] },
          ]
        },
        {
          phase: isDiff ? "구 소재지 이사회 결의" : "이사회 결의", steps: [
            { id:"r3", title:"이사회 결의 (또는 대표이사 결정서)", desc:"정관에 이사회 결의 사항으로 정한 경우 이사회 의사록 필요. 아닌 경우 대표이사 결정서로 대체 가능", urgent:true,
              docs:["이사회 의사록 (대표이사 인감 날인) 또는 대표이사 결정서"] },
          ]
        },
        ...(isDiff ? [{
          phase: "구 소재지 등기 신청", steps: [
            { id:"r4", title:"구 소재지 등기소 신청", desc:`이전일로부터 14일 이내. 구 소재지 관할 등기소에 '본점이전등기' 신청`, date: add(14), urgent:true,
              docs:[
                "본점이전등기신청서 (구 소재지)",
                "이사회 의사록",
                "임대차계약서",
                "등록면허세 납부영수증 (구 소재지)",
                "대표이사 인감증명서",
                "법인인감증명서",
              ]
            },
          ]
        }, {
          phase: "신 소재지 등기 신청", steps: [
            { id:"r5", title:"신 소재지 등기소 신청", desc:"구 소재지 접수 후 신 소재지 관할 등기소에도 별도 신청. 구·신 동시 접수도 가능", urgent:true,
              docs:[
                "본점이전등기신청서 (신 소재지)",
                "등록면허세 납부영수증 (신 소재지)",
                "구 소재지 접수증 사본",
              ]
            },
          ]
        }] : [{
          phase: "등기 신청", steps: [
            { id:"r4s", title:"관할 등기소 신청", desc:`이전일로부터 14일 이내 동일 등기소에 신청`, date: add(14), urgent:true,
              docs:[
                "본점이전등기신청서",
                "이사회 의사록 또는 대표이사 결정서",
                "임대차계약서",
                "등록면허세 납부영수증",
                "대표이사 인감증명서",
                "법인인감증명서",
              ]
            },
          ]
        }]),
        {
          phase: "등기 완료 후", steps: [
            { id:"r6", title:"사업자등록증 주소 정정", desc:"관할 세무서에 정정 신청 (등기 완료 후)", urgent:true,
              docs:["사업자등록증 정정신청서", "등기부등본", "임대차계약서"] },
            { id:"r7", title:"각종 인허가증 주소 변경", desc:"건강기능식품판매업, 통신판매업, 축산물유통 등 해당 업종 허가증 주소 변경 신고", urgent:true,
              docs:["업종별 변경신고서", "등기부등본", "임대차계약서"] },
            { id:"r8", title:"특허·상표 출원인 주소 변경", desc:"등록된 특허/상표 출원인 주소 특허청 신고", urgent:false,
              docs:["출원인(권리자) 주소변경신고서 (특허청)"] },
            { id:"r9", title:"은행·금융기관 주소 변경", desc:"법인 통장, 카드단말기, 보증보험 등 주소 정보 업데이트", urgent:false, docs:[] },
            { id:"r10", title:"명판·간판·우편물 주소 변경", desc:"사무실 명판, 명함, 홈페이지, 각종 계약서 주소 업데이트", urgent:false, docs:[] },
          ]
        }
      ];
    }
  }
};

const NOTE_OPTIONS = ["확인 필요", "진행 중", "완료", "해당 없음"];

export default function RegistryChecklist() {
  const [type, setType] = useState(null);
  const [subtype, setSubtype] = useState(null);
  const [opts, setOpts] = useState({ baseDate:"", isSmall:false, needsArticles:false });
  const [checked, setChecked] = useState({});
  const [notes, setNotes] = useState({});
  const [showDocs, setShowDocs] = useState({});
  const [step, setStep] = useState("type"); // type | subtype | checklist

  const currentDef = type ? REGISTRY_TYPES[type] : null;
  const phases = useMemo(() => {
    if (!type || !subtype) return [];
    return REGISTRY_TYPES[type].getSteps(subtype, opts);
  }, [type, subtype, opts]);

  const allSteps = phases.flatMap(p => p.steps);
  const doneCount = allSteps.filter(s => checked[s.id]).length;
  const pct = allSteps.length ? Math.round(doneCount / allSteps.length * 100) : 0;

  function reset() { setType(null); setSubtype(null); setChecked({}); setNotes({}); setShowDocs({}); setStep("type"); setOpts({ baseDate:"", isSmall:false, needsArticles:false }); }

  const accentColor = currentDef?.color ?? "#1e40af";

  const pill = (text, active, onClick, color="#1e40af", bg="#eff6ff") => (
    <button onClick={onClick} style={{
      padding:"10px 20px", borderRadius:10, cursor:"pointer", fontSize:14, fontWeight: active?500:400,
      border: active ? `2px solid ${color}` : "0.5px solid var(--color-border-tertiary)",
      background: active ? bg : "var(--color-background-primary)",
      color: active ? color : "var(--color-text-secondary)",
      transition:"all .12s",
    }}>{text}</button>
  );

  return (
    <div style={{fontFamily:"var(--font-sans)", padding:"1.25rem 0", maxWidth:860}}>

      {/* ── HEADER ── */}
      <div style={{display:"flex", alignItems:"center", justifyContent:"space-between", marginBottom:"1.25rem", flexWrap:"wrap", gap:8}}>
        <div>
          <div style={{fontSize:19, fontWeight:500, color:"var(--color-text-primary)"}}>법인등기 체크리스트</div>
          <div style={{fontSize:13, color:"var(--color-text-secondary)", marginTop:3}}>등기 유형을 선택하면 필요 서류와 순서를 자동으로 생성합니다</div>
        </div>
        {step === "checklist" && (
          <div style={{display:"flex", alignItems:"center", gap:10}}>
            <div style={{fontSize:13, color:"var(--color-text-secondary)"}}>
              <span style={{fontWeight:500, color: accentColor}}>{doneCount}</span> / {allSteps.length} 완료
            </div>
            <div style={{width:100, height:6, borderRadius:3, background:"var(--color-background-secondary)", overflow:"hidden"}}>
              <div style={{height:"100%", width:pct+"%", background:accentColor, borderRadius:3, transition:"width .3s"}}/>
            </div>
            <div style={{fontSize:13, fontWeight:500, color:accentColor}}>{pct}%</div>
            <button onClick={reset} style={{fontSize:12, padding:"5px 12px", borderRadius:8, border:"0.5px solid var(--color-border-tertiary)", background:"transparent", color:"var(--color-text-secondary)", cursor:"pointer"}}>처음으로</button>
          </div>
        )}
      </div>

      {/* ── STEP 1: 등기 유형 선택 ── */}
      {step === "type" && (
        <div>
          <div style={{fontSize:12, fontWeight:500, color:"var(--color-text-secondary)", marginBottom:12, textTransform:"uppercase", letterSpacing:".04em"}}>등기 유형 선택</div>
          <div style={{display:"grid", gridTemplateColumns:"repeat(3,1fr)", gap:10}}>
            {Object.entries(REGISTRY_TYPES).map(([k, v]) => (
              <button key={k} onClick={() => { setType(k); setSubtype(null); setStep("subtype"); }} style={{
                padding:"1.4rem 1rem", borderRadius:12, cursor:"pointer", textAlign:"center",
                border: "0.5px solid var(--color-border-tertiary)",
                background:"var(--color-background-primary)",
                color:"var(--color-text-primary)",
                transition:"border-color .12s",
              }}
              onMouseEnter={e=>e.currentTarget.style.borderColor=v.color}
              onMouseLeave={e=>e.currentTarget.style.borderColor="var(--color-border-tertiary)"}
              >
                <div style={{fontSize:28, marginBottom:10, color:v.color}}>{v.icon}</div>
                <div style={{fontSize:15, fontWeight:500, marginBottom:4}}>{v.label}</div>
                <div style={{fontSize:12, color:"var(--color-text-secondary)"}}>{v.deadline}</div>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* ── STEP 2: 세부 유형 + 옵션 ── */}
      {step === "subtype" && currentDef && (
        <div>
          <div style={{display:"flex", alignItems:"center", gap:8, marginBottom:16}}>
            <button onClick={()=>setStep("type")} style={{fontSize:13, color:"var(--color-text-secondary)", background:"none", border:"none", cursor:"pointer", padding:0}}>← 등기 유형</button>
            <span style={{color:"var(--color-text-tertiary)"}}>/</span>
            <span style={{fontSize:13, fontWeight:500, color:accentColor}}>{currentDef.label}</span>
          </div>

          <div style={{fontSize:12, fontWeight:500, color:"var(--color-text-secondary)", marginBottom:10, textTransform:"uppercase", letterSpacing:".04em"}}>세부 유형</div>
          <div style={{display:"flex", gap:8, flexWrap:"wrap", marginBottom:20}}>
            {Object.entries(currentDef.subtypes).map(([k, v]) =>
              pill(v.label, subtype===k, ()=>setSubtype(k), accentColor, currentDef.bg)
            )}
          </div>

          <div style={{fontSize:12, fontWeight:500, color:"var(--color-text-secondary)", marginBottom:10, textTransform:"uppercase", letterSpacing:".04em"}}>기준일 설정 (선택)</div>
          <div style={{display:"flex", gap:10, alignItems:"center", flexWrap:"wrap", marginBottom:16}}>
            <div style={{display:"flex", alignItems:"center", gap:8}}>
              <span style={{fontSize:13, color:"var(--color-text-secondary)"}}>
                {type==="increase" ? "주금 납입 예정일" : type==="director" ? "주주총회 예정일" : "이전 예정일"}
              </span>
              <input type="date" value={opts.baseDate} onChange={e=>setOpts(p=>({...p, baseDate:e.target.value}))}
                style={{fontSize:13, padding:"6px 10px", borderRadius:8, border:"0.5px solid var(--color-border-secondary)", background:"var(--color-background-secondary)", color:"var(--color-text-primary)", outline:"none"}}/>
            </div>
            {type==="director" && (
              <label style={{display:"flex", alignItems:"center", gap:6, fontSize:13, cursor:"pointer", color:"var(--color-text-primary)"}}>
                <input type="checkbox" checked={opts.isSmall} onChange={e=>setOpts(p=>({...p,isSmall:e.target.checked}))} style={{accentColor:accentColor}}/>
                소규모 주주 (1주 전 소집 가능)
              </label>
            )}
            {type==="relocation" && (
              <label style={{display:"flex", alignItems:"center", gap:6, fontSize:13, cursor:"pointer", color:"var(--color-text-primary)"}}>
                <input type="checkbox" checked={opts.needsArticles} onChange={e=>setOpts(p=>({...p,needsArticles:e.target.checked}))} style={{accentColor:accentColor}}/>
                정관에 구체 주소 기재 (정관 변경 필요)
              </label>
            )}
          </div>

          <button
            disabled={!subtype}
            onClick={() => setStep("checklist")}
            style={{padding:"10px 28px", borderRadius:10, border:"none", background: subtype ? accentColor : "var(--color-background-secondary)", color: subtype ? "#fff" : "var(--color-text-tertiary)", fontSize:14, fontWeight:500, cursor: subtype ? "pointer" : "not-allowed"}}
          >
            체크리스트 생성 →
          </button>
        </div>
      )}

      {/* ── STEP 3: 체크리스트 ── */}
      {step === "checklist" && (
        <div>
          {/* breadcrumb */}
          <div style={{display:"flex", alignItems:"center", gap:6, marginBottom:16, fontSize:13}}>
            <button onClick={()=>setStep("type")} style={{color:"var(--color-text-secondary)", background:"none", border:"none", cursor:"pointer", padding:0}}>등기 유형</button>
            <span style={{color:"var(--color-text-tertiary)"}}>/</span>
            <button onClick={()=>setStep("subtype")} style={{color:"var(--color-text-secondary)", background:"none", border:"none", cursor:"pointer", padding:0}}>{currentDef.label}</button>
            <span style={{color:"var(--color-text-tertiary)"}}>/</span>
            <span style={{fontWeight:500, color:accentColor}}>{currentDef.subtypes[subtype].label}</span>
          </div>

          {/* deadline notice */}
          <div style={{background:"#fef9c3", border:"0.5px solid #fde68a", borderRadius:10, padding:"10px 14px", marginBottom:16, fontSize:13, color:"#92400e", display:"flex", gap:8, alignItems:"flex-start"}}>
            <span style={{fontSize:15, flexShrink:0}}>⚠</span>
            <span><strong>기한 주의:</strong> {currentDef.deadline}. 지연 시 과태료 100만원 이하 (상법 제635조)</span>
          </div>

          {phases.map((phase, pi) => (
            <div key={pi} style={{marginBottom:16}}>
              {/* phase header */}
              <div style={{display:"flex", alignItems:"center", gap:8, marginBottom:8}}>
                <div style={{width:22, height:22, borderRadius:"50%", background:accentColor, color:"#fff", fontSize:12, fontWeight:500, display:"flex", alignItems:"center", justifyContent:"center", flexShrink:0}}>{pi+1}</div>
                <div style={{fontSize:14, fontWeight:500, color:"var(--color-text-primary)"}}>{phase.phase}</div>
                <div style={{flex:1, height:"0.5px", background:"var(--color-border-tertiary)"}}/>
                <div style={{fontSize:12, color:"var(--color-text-tertiary)"}}>
                  {phase.steps.filter(s=>checked[s.id]).length}/{phase.steps.length} 완료
                </div>
              </div>

              <div style={{display:"flex", flexDirection:"column", gap:8}}>
                {phase.steps.map(s => {
                  const isDone = !!checked[s.id];
                  const docsOpen = !!showDocs[s.id];
                  return (
                    <div key={s.id} style={{
                      background:"var(--color-background-primary)",
                      border: isDone ? `0.5px solid ${accentColor}44` : "0.5px solid var(--color-border-tertiary)",
                      borderLeft: s.urgent && !isDone ? `3px solid #f59e0b` : isDone ? `3px solid ${accentColor}` : "3px solid transparent",
                      borderRadius:10, padding:"12px 14px",
                      opacity: isDone ? 0.75 : 1,
                    }}>
                      <div style={{display:"flex", alignItems:"flex-start", gap:10}}>
                        {/* checkbox */}
                        <button onClick={()=>setChecked(p=>({...p,[s.id]:!p[s.id]}))} style={{
                          width:20, height:20, borderRadius:6, border: isDone ? `2px solid ${accentColor}` : "1.5px solid var(--color-border-secondary)",
                          background: isDone ? accentColor : "transparent", cursor:"pointer", flexShrink:0, marginTop:1,
                          display:"flex", alignItems:"center", justifyContent:"center", color:"#fff", fontSize:12,
                        }}>{isDone ? "✓" : ""}</button>

                        <div style={{flex:1, minWidth:0}}>
                          <div style={{display:"flex", alignItems:"center", gap:6, flexWrap:"wrap"}}>
                            <span style={{fontSize:14, fontWeight:500, color: isDone ? "var(--color-text-tertiary)" : "var(--color-text-primary)", textDecoration: isDone?"line-through":"none"}}>{s.title}</span>
                            {s.urgent && !isDone && <span style={{fontSize:10, padding:"2px 7px", borderRadius:20, background:"#fef9c3", color:"#92400e"}}>필수</span>}
                            {s.date && <span style={{fontSize:11, padding:"2px 8px", borderRadius:20, background: isDone?"var(--color-background-secondary)":"var(--color-background-danger)", color: isDone?"var(--color-text-tertiary)":"var(--color-text-danger)"}}>{s.date}까지</span>}
                          </div>
                          <div style={{fontSize:13, color:"var(--color-text-secondary)", marginTop:3, lineHeight:1.5}}>{s.desc}</div>

                          {/* docs toggle */}
                          {s.docs?.length > 0 && (
                            <div style={{marginTop:8}}>
                              <button onClick={()=>setShowDocs(p=>({...p,[s.id]:!p[s.id]}))} style={{fontSize:12, color: accentColor, background:"none", border:"none", cursor:"pointer", padding:0, display:"flex", alignItems:"center", gap:4}}>
                                <span style={{fontSize:10}}>{docsOpen?"▼":"▶"}</span>
                                필요 서류 {s.docs.length}건
                              </button>
                              {docsOpen && (
                                <div style={{marginTop:6, background:"var(--color-background-secondary)", borderRadius:8, padding:"8px 12px"}}>
                                  {s.docs.map((doc, di) => (
                                    <div key={di} style={{display:"flex", alignItems:"flex-start", gap:6, padding:"3px 0", fontSize:12, color:"var(--color-text-primary)", borderBottom: di<s.docs.length-1?"0.5px solid var(--color-border-tertiary)":undefined}}>
                                      <span style={{color:accentColor, flexShrink:0, marginTop:1}}>📄</span>
                                      {doc}
                                    </div>
                                  ))}
                                </div>
                              )}
                            </div>
                          )}

                          {/* note */}
                          <div style={{marginTop:8, display:"flex", gap:6, flexWrap:"wrap", alignItems:"center"}}>
                            {NOTE_OPTIONS.map(n=>(
                              <button key={n} onClick={()=>setNotes(p=>({...p,[s.id]: p[s.id]===n?undefined:n}))} style={{
                                fontSize:11, padding:"2px 8px", borderRadius:20, cursor:"pointer",
                                border: notes[s.id]===n ? `1.5px solid ${accentColor}` : "0.5px solid var(--color-border-tertiary)",
                                background: notes[s.id]===n ? currentDef.bg : "transparent",
                                color: notes[s.id]===n ? accentColor : "var(--color-text-tertiary)",
                              }}>{n}</button>
                            ))}
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          ))}

          {/* all docs summary */}
          <div style={{marginTop:20, background:"var(--color-background-primary)", border:"0.5px solid var(--color-border-tertiary)", borderRadius:12, overflow:"hidden"}}>
            <div style={{padding:"10px 14px", background:"var(--color-background-secondary)", fontSize:13, fontWeight:500, color:"var(--color-text-secondary)", borderBottom:"0.5px solid var(--color-border-tertiary)"}}>
              전체 필요 서류 목록 (중복 제거)
            </div>
            <div style={{padding:"12px 14px", display:"flex", flexWrap:"wrap", gap:8}}>
              {[...new Set(allSteps.flatMap(s=>s.docs||[]))].map((doc,i)=>(
                <span key={i} style={{fontSize:12, padding:"4px 10px", borderRadius:20, background:"var(--color-background-secondary)", color:"var(--color-text-secondary)", border:"0.5px solid var(--color-border-tertiary)"}}>
                  📄 {doc}
                </span>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
