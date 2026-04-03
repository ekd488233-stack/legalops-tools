import { useState, useMemo } from "react";
import { PieChart, Pie, Cell, Tooltip, ResponsiveContainer, BarChart, Bar, XAxis, YAxis, LabelList } from "recharts";

const COLORS = ["#1e3a5f","#2563eb","#0ea5e9","#6366f1","#8b5cf6","#ec4899","#f59e0b","#10b981","#ef4444","#64748b"];

const INIT_SHAREHOLDERS = [
  { id:1, name:"홍 대표", type:"개인", shareClass:"보통주", shares:50000 },
  { id:2, name:"박숙미", type:"개인", shareClass:"보통주", shares:10000 },
  { id:3, name:"500 Global", type:"법인", shareClass:"전환우선주", shares:5000 },
  { id:4, name:"시흥창업투자펀드2호", type:"법인", shareClass:"전환우선주", shares:8000 },
  { id:5, name:"뉴본", type:"법인", shareClass:"전환우선주", shares:3000 },
  { id:6, name:"킴벤처스", type:"법인", shareClass:"전환우선주", shares:2000 },
];

const fmt = n => Number(n).toLocaleString("ko-KR");
const pct = n => (n * 100).toFixed(2) + "%";

const TABS = ["주주명부","유상증자 시뮬레이터","지분 차트"];

export default function CapTable() {
  const [tab, setTab] = useState(0);
  const [shareholders, setShareholders] = useState(INIT_SHAREHOLDERS);
  const [nextId, setNextId] = useState(7);
  const [editingId, setEditingId] = useState(null);
  const [newRow, setNewRow] = useState({ name:"", type:"개인", shareClass:"보통주", shares:"" });
  const [showAddForm, setShowAddForm] = useState(false);
  const [history, setHistory] = useState([]);

  // simulation state
  const [sim, setSim] = useState({
    method: "third",        // third | rights | mixed
    newShares: 10000,
    pricePerShare: 10000,
    investorName: "신규투자자",
    thirdPartyRatio: 100,
  });

  const totalShares = useMemo(() => shareholders.reduce((s,r)=>s+Number(r.shares),0), [shareholders]);

  // simulation result
  const simResult = useMemo(() => {
    const newS = Number(sim.newShares) || 0;
    const price = Number(sim.pricePerShare) || 0;
    const ratio = Number(sim.thirdPartyRatio) / 100;
    const thirdShares = Math.round(newS * ratio);
    const rightsShares = newS - thirdShares;
    const newTotal = totalShares + newS;

    const after = shareholders.map(sh => {
      const existingShares = Number(sh.shares);
      let added = 0;
      if (sim.method === "rights") added = Math.round(existingShares / totalShares * newS);
      if (sim.method === "mixed") added = Math.round(existingShares / totalShares * rightsShares);
      return {
        ...sh,
        sharesBefore: existingShares,
        pctBefore: existingShares / totalShares,
        sharesAfter: existingShares + added,
        pctAfter: (existingShares + added) / newTotal,
        added,
      };
    });

    const investorEntry = (sim.method !== "rights" && thirdShares > 0) ? {
      id: 999, name: sim.investorName, type:"법인", shareClass:"전환우선주",
      sharesBefore: 0, pctBefore: 0,
      sharesAfter: thirdShares, pctAfter: thirdShares / newTotal,
      added: thirdShares,
    } : null;

    const rows = investorEntry ? [...after, investorEntry] : after;
    return { rows, newTotal, thirdShares, rightsShares, investedAmt: thirdShares * price };
  }, [sim, shareholders, totalShares]);

  function addShareholder() {
    if (!newRow.name || !newRow.shares) return;
    const entry = { ...newRow, id: nextId, shares: Number(newRow.shares) };
    setShareholders(p => [...p, entry]);
    setNextId(p => p+1);
    setNewRow({ name:"", type:"개인", shareClass:"보통주", shares:"" });
    setShowAddForm(false);
  }

  function deleteShareholder(id) {
    setShareholders(p => p.filter(r => r.id !== id));
  }

  function startEdit(sh) {
    setEditingId(sh.id);
  }

  function saveEdit(id, field, val) {
    setShareholders(p => p.map(r => r.id===id ? {...r,[field]: field==="shares"?Number(val):val} : r));
  }

  function applySimulation() {
    const { rows, newTotal } = simResult;
    const newShareholders = rows
      .filter(r => r.id !== 999)
      .map(r => ({ id:r.id, name:r.name, type:r.type, shareClass:r.shareClass, shares:r.sharesAfter }));
    if (simResult.rows.find(r=>r.id===999)) {
      newShareholders.push({ id:nextId, name:sim.investorName, type:"법인", shareClass:"전환우선주", shares:simResult.thirdShares });
      setNextId(p=>p+1);
    }
    setHistory(h=>[...h,{
      date: new Date().toLocaleDateString("ko-KR"),
      desc: `유상증자 (${sim.method==="third"?"3자배정":sim.method==="rights"?"주주배정":"혼합배정"}) — ${fmt(sim.newShares)}주 @ ${fmt(sim.pricePerShare)}원`,
      totalBefore: totalShares,
      totalAfter: newTotal,
    }]);
    setShareholders(newShareholders);
    setTab(0);
  }

  const pieData = shareholders.map(sh=>({ name:sh.name, value:sh.shares, pct: sh.shares/totalShares }));

  const CustomTooltip = ({active,payload}) => {
    if (!active||!payload?.length) return null;
    const d = payload[0].payload;
    return (
      <div style={{background:"var(--color-background-primary)",border:"0.5px solid var(--color-border-secondary)",borderRadius:8,padding:"10px 14px",fontSize:13}}>
        <div style={{fontWeight:500,marginBottom:4,color:"var(--color-text-primary)"}}>{d.name}</div>
        <div style={{color:"var(--color-text-secondary)"}}>{fmt(d.value)}주 · {pct(d.pct)}</div>
      </div>
    );
  };

  const th = {padding:"9px 12px",fontSize:12,fontWeight:500,color:"var(--color-text-secondary)",textAlign:"left",borderBottom:"0.5px solid var(--color-border-tertiary)",whiteSpace:"nowrap"};
  const td = {padding:"9px 12px",fontSize:13,color:"var(--color-text-primary)",borderBottom:"0.5px solid var(--color-border-tertiary)"};
  const input = {fontSize:13,padding:"5px 8px",borderRadius:6,border:"0.5px solid var(--color-border-secondary)",background:"var(--color-background-secondary)",color:"var(--color-text-primary)",outline:"none",width:"100%"};

  return (
    <div style={{fontFamily:"var(--font-sans)",padding:"1.25rem 0",maxWidth:900}}>

      {/* Header */}
      <div style={{display:"flex",alignItems:"baseline",justifyContent:"space-between",marginBottom:"1.25rem",flexWrap:"wrap",gap:8}}>
        <div>
          <div style={{fontSize:20,fontWeight:500,color:"var(--color-text-primary)"}}>주식회사 [회사명]</div>
          <div style={{fontSize:13,color:"var(--color-text-secondary)",marginTop:3}}>
            발행주식 총수 <span style={{fontWeight:500,color:"var(--color-text-primary)"}}>{fmt(totalShares)}주</span>
            {" · "}주주 <span style={{fontWeight:500,color:"var(--color-text-primary)"}}>{shareholders.length}명</span>
            {history.length > 0 && <span style={{marginLeft:8,fontSize:12,color:"var(--color-text-tertiary)"}}>증자 {history.length}회</span>}
          </div>
        </div>
        <div style={{display:"flex",gap:6,fontSize:12}}>
          {TABS.map((t,i)=>(
            <button key={i} onClick={()=>setTab(i)} style={{
              padding:"6px 14px",borderRadius:20,cursor:"pointer",fontWeight:tab===i?500:400,
              border: tab===i ? "1.5px solid var(--color-border-info)" : "0.5px solid var(--color-border-tertiary)",
              background: tab===i ? "var(--color-background-info)" : "transparent",
              color: tab===i ? "var(--color-text-info)" : "var(--color-text-secondary)",
            }}>{t}</button>
          ))}
        </div>
      </div>

      {/* ── TAB 0: 주주명부 ── */}
      {tab===0 && (
        <div>
          <div style={{background:"var(--color-background-primary)",border:"0.5px solid var(--color-border-tertiary)",borderRadius:12,overflow:"hidden"}}>
            <table style={{width:"100%",borderCollapse:"collapse",tableLayout:"fixed"}}>
              <colgroup>
                <col style={{width:"22%"}}/><col style={{width:"10%"}}/><col style={{width:"16%"}}/>
                <col style={{width:"18%"}}/><col style={{width:"18%"}}/><col style={{width:"16%"}}/>
              </colgroup>
              <thead>
                <tr style={{background:"var(--color-background-secondary)"}}>
                  <th style={th}>주주명</th><th style={th}>구분</th><th style={th}>주식 종류</th>
                  <th style={{...th,textAlign:"right"}}>주식 수</th>
                  <th style={{...th,textAlign:"right"}}>지분율</th>
                  <th style={{...th,textAlign:"center"}}>관리</th>
                </tr>
              </thead>
              <tbody>
                {shareholders.map((sh,i) => (
                  <tr key={sh.id} style={{background: i%2===1?"var(--color-background-secondary)":"transparent"}}>
                    <td style={td}>
                      {editingId===sh.id
                        ? <input style={input} defaultValue={sh.name} onBlur={e=>saveEdit(sh.id,"name",e.target.value)}/>
                        : <span style={{display:"flex",alignItems:"center",gap:8}}>
                            <span style={{width:8,height:8,borderRadius:"50%",background:COLORS[i%COLORS.length],flexShrink:0,display:"inline-block"}}/>
                            {sh.name}
                          </span>
                      }
                    </td>
                    <td style={{...td,fontSize:12}}>
                      {editingId===sh.id
                        ? <select style={input} defaultValue={sh.type} onChange={e=>saveEdit(sh.id,"type",e.target.value)}>
                            <option>개인</option><option>법인</option>
                          </select>
                        : <span style={{padding:"2px 8px",borderRadius:20,background:"var(--color-background-secondary)",color:"var(--color-text-secondary)",fontSize:11}}>{sh.type}</span>
                      }
                    </td>
                    <td style={{...td,fontSize:12}}>
                      {editingId===sh.id
                        ? <select style={input} defaultValue={sh.shareClass} onChange={e=>saveEdit(sh.id,"shareClass",e.target.value)}>
                            <option>보통주</option><option>전환우선주</option><option>상환전환우선주</option>
                          </select>
                        : sh.shareClass
                      }
                    </td>
                    <td style={{...td,textAlign:"right",fontVariantNumeric:"tabular-nums"}}>
                      {editingId===sh.id
                        ? <input style={{...input,textAlign:"right"}} type="number" defaultValue={sh.shares} onBlur={e=>saveEdit(sh.id,"shares",e.target.value)}/>
                        : fmt(sh.shares)
                      }
                    </td>
                    <td style={{...td,textAlign:"right",fontVariantNumeric:"tabular-nums",fontWeight:500,color:"var(--color-text-info)"}}>
                      {pct(sh.shares/totalShares)}
                    </td>
                    <td style={{...td,textAlign:"center"}}>
                      <div style={{display:"flex",gap:6,justifyContent:"center"}}>
                        {editingId===sh.id
                          ? <button onClick={()=>setEditingId(null)} style={{fontSize:11,padding:"3px 8px",borderRadius:6,border:"0.5px solid var(--color-border-success)",color:"var(--color-text-success)",background:"transparent",cursor:"pointer"}}>저장</button>
                          : <button onClick={()=>startEdit(sh)} style={{fontSize:11,padding:"3px 8px",borderRadius:6,border:"0.5px solid var(--color-border-secondary)",color:"var(--color-text-secondary)",background:"transparent",cursor:"pointer"}}>편집</button>
                        }
                        <button onClick={()=>deleteShareholder(sh.id)} style={{fontSize:11,padding:"3px 8px",borderRadius:6,border:"0.5px solid var(--color-border-danger)",color:"var(--color-text-danger)",background:"transparent",cursor:"pointer"}}>삭제</button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
              <tfoot>
                <tr style={{background:"var(--color-background-secondary)"}}>
                  <td colSpan={3} style={{...td,fontWeight:500,fontSize:12,color:"var(--color-text-secondary)"}}>합계</td>
                  <td style={{...td,textAlign:"right",fontWeight:500}}>{fmt(totalShares)}</td>
                  <td style={{...td,textAlign:"right",fontWeight:500}}>100.00%</td>
                  <td style={td}/>
                </tr>
              </tfoot>
            </table>
          </div>

          {/* Add form */}
          {showAddForm && (
            <div style={{marginTop:10,background:"var(--color-background-primary)",border:"0.5px solid var(--color-border-info)",borderRadius:12,padding:"1rem 1.25rem"}}>
              <div style={{fontSize:13,fontWeight:500,marginBottom:12,color:"var(--color-text-primary)"}}>신규 주주 추가</div>
              <div style={{display:"grid",gridTemplateColumns:"1fr 100px 160px 120px",gap:8}}>
                <input style={input} placeholder="주주명" value={newRow.name} onChange={e=>setNewRow(p=>({...p,name:e.target.value}))}/>
                <select style={input} value={newRow.type} onChange={e=>setNewRow(p=>({...p,type:e.target.value}))}>
                  <option>개인</option><option>법인</option>
                </select>
                <select style={input} value={newRow.shareClass} onChange={e=>setNewRow(p=>({...p,shareClass:e.target.value}))}>
                  <option>보통주</option><option>전환우선주</option><option>상환전환우선주</option>
                </select>
                <input style={{...input,textAlign:"right"}} placeholder="주식 수" type="number" value={newRow.shares} onChange={e=>setNewRow(p=>({...p,shares:e.target.value}))}/>
              </div>
              <div style={{display:"flex",gap:8,marginTop:10}}>
                <button onClick={addShareholder} style={{padding:"7px 18px",borderRadius:8,border:"0.5px solid var(--color-border-info)",background:"var(--color-background-info)",color:"var(--color-text-info)",cursor:"pointer",fontSize:13,fontWeight:500}}>추가</button>
                <button onClick={()=>setShowAddForm(false)} style={{padding:"7px 18px",borderRadius:8,border:"0.5px solid var(--color-border-tertiary)",background:"transparent",color:"var(--color-text-secondary)",cursor:"pointer",fontSize:13}}>취소</button>
              </div>
            </div>
          )}

          {!showAddForm && (
            <button onClick={()=>setShowAddForm(true)} style={{marginTop:10,padding:"7px 18px",borderRadius:8,border:"0.5px solid var(--color-border-tertiary)",background:"transparent",color:"var(--color-text-secondary)",cursor:"pointer",fontSize:13}}>+ 주주 추가</button>
          )}

          {/* history */}
          {history.length > 0 && (
            <div style={{marginTop:20}}>
              <div style={{fontSize:12,fontWeight:500,color:"var(--color-text-secondary)",marginBottom:8,textTransform:"uppercase",letterSpacing:"0.04em"}}>증자 이력</div>
              <div style={{background:"var(--color-background-primary)",border:"0.5px solid var(--color-border-tertiary)",borderRadius:10,overflow:"hidden"}}>
                {history.map((h,i)=>(
                  <div key={i} style={{display:"flex",justifyContent:"space-between",alignItems:"center",padding:"10px 14px",borderBottom: i<history.length-1?"0.5px solid var(--color-border-tertiary)":undefined,flexWrap:"wrap",gap:8}}>
                    <div>
                      <div style={{fontSize:13,color:"var(--color-text-primary)"}}>{h.desc}</div>
                      <div style={{fontSize:12,color:"var(--color-text-tertiary)",marginTop:2}}>{h.date}</div>
                    </div>
                    <div style={{fontSize:13,color:"var(--color-text-secondary)",textAlign:"right"}}>
                      {fmt(h.totalBefore)}주 → <span style={{fontWeight:500,color:"var(--color-text-primary)"}}>{fmt(h.totalAfter)}주</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* ── TAB 1: 시뮬레이터 ── */}
      {tab===1 && (
        <div>
          <div style={{display:"grid",gridTemplateColumns:"320px 1fr",gap:14,alignItems:"start"}}>
            {/* config panel */}
            <div style={{background:"var(--color-background-primary)",border:"0.5px solid var(--color-border-tertiary)",borderRadius:12,padding:"1.1rem 1.25rem"}}>
              <div style={{fontSize:14,fontWeight:500,marginBottom:14,color:"var(--color-text-primary)"}}>증자 조건 설정</div>

              <div style={{marginBottom:12}}>
                <div style={{fontSize:12,color:"var(--color-text-secondary)",marginBottom:5}}>배정 방식</div>
                <div style={{display:"flex",flexDirection:"column",gap:6}}>
                  {[["third","3자배정 (전량 신규 투자자)"],["rights","주주배정 (기존 주주 지분율대로)"],["mixed","혼합 배정"]].map(([v,l])=>(
                    <label key={v} style={{display:"flex",alignItems:"center",gap:8,fontSize:13,cursor:"pointer",color:"var(--color-text-primary)"}}>
                      <input type="radio" name="method" value={v} checked={sim.method===v} onChange={()=>setSim(p=>({...p,method:v}))} style={{accentColor:"var(--color-text-info)"}}/>
                      {l}
                    </label>
                  ))}
                </div>
              </div>

              {sim.method==="mixed" && (
                <div style={{marginBottom:12}}>
                  <div style={{fontSize:12,color:"var(--color-text-secondary)",marginBottom:5}}>3자배정 비율: <span style={{fontWeight:500,color:"var(--color-text-primary)"}}>{sim.thirdPartyRatio}%</span></div>
                  <input type="range" min={0} max={100} step={5} value={sim.thirdPartyRatio} onChange={e=>setSim(p=>({...p,thirdPartyRatio:Number(e.target.value)}))} style={{width:"100%"}}/>
                  <div style={{display:"flex",justifyContent:"space-between",fontSize:11,color:"var(--color-text-tertiary)",marginTop:2}}><span>주주배정 100%</span><span>3자배정 100%</span></div>
                </div>
              )}

              {sim.method !== "rights" && (
                <div style={{marginBottom:12}}>
                  <div style={{fontSize:12,color:"var(--color-text-secondary)",marginBottom:5}}>신규 투자자명</div>
                  <input style={input} value={sim.investorName} onChange={e=>setSim(p=>({...p,investorName:e.target.value}))}/>
                </div>
              )}

              <div style={{marginBottom:12}}>
                <div style={{fontSize:12,color:"var(--color-text-secondary)",marginBottom:5}}>신규 발행 주식 수</div>
                <input style={{...input,textAlign:"right"}} type="number" value={sim.newShares} onChange={e=>setSim(p=>({...p,newShares:Number(e.target.value)}))}/>
              </div>

              <div style={{marginBottom:16}}>
                <div style={{fontSize:12,color:"var(--color-text-secondary)",marginBottom:5}}>1주당 발행가액 (원)</div>
                <input style={{...input,textAlign:"right"}} type="number" value={sim.pricePerShare} onChange={e=>setSim(p=>({...p,pricePerShare:Number(e.target.value)}))}/>
              </div>

              {/* summary box */}
              <div style={{background:"var(--color-background-secondary)",borderRadius:8,padding:"10px 12px",marginBottom:14}}>
                <div style={{display:"flex",justifyContent:"space-between",fontSize:12,marginBottom:5,color:"var(--color-text-secondary)"}}>
                  <span>증자 전 총 주식 수</span><span style={{fontWeight:500,color:"var(--color-text-primary)"}}>{fmt(totalShares)}주</span>
                </div>
                <div style={{display:"flex",justifyContent:"space-between",fontSize:12,marginBottom:5,color:"var(--color-text-secondary)"}}>
                  <span>신규 발행 주식 수</span><span style={{fontWeight:500,color:"var(--color-text-info)"}}>{fmt(sim.newShares)}주</span>
                </div>
                <div style={{display:"flex",justifyContent:"space-between",fontSize:12,marginBottom:5,color:"var(--color-text-secondary)"}}>
                  <span>증자 후 총 주식 수</span><span style={{fontWeight:500,color:"var(--color-text-primary)"}}>{fmt(simResult.newTotal)}주</span>
                </div>
                <div style={{borderTop:"0.5px solid var(--color-border-tertiary)",paddingTop:6,marginTop:2,display:"flex",justifyContent:"space-between",fontSize:12}}>
                  <span style={{color:"var(--color-text-secondary)"}}>총 투자금액</span>
                  <span style={{fontWeight:500,color:"var(--color-text-success)"}}>{fmt(simResult.investedAmt)}원</span>
                </div>
              </div>

              <button onClick={applySimulation} style={{width:"100%",padding:"9px",borderRadius:8,border:"none",background:"#1e3a5f",color:"#e8f0fc",cursor:"pointer",fontSize:13,fontWeight:500}}>
                주주명부에 반영하기
              </button>
            </div>

            {/* result table */}
            <div>
              <div style={{background:"var(--color-background-primary)",border:"0.5px solid var(--color-border-tertiary)",borderRadius:12,overflow:"hidden",marginBottom:12}}>
                <div style={{padding:"10px 14px",background:"var(--color-background-secondary)",borderBottom:"0.5px solid var(--color-border-tertiary)",fontSize:13,fontWeight:500,color:"var(--color-text-secondary)"}}>
                  희석 전/후 비교
                </div>
                <table style={{width:"100%",borderCollapse:"collapse",tableLayout:"fixed"}}>
                  <colgroup>
                    <col style={{width:"22%"}}/><col style={{width:"15%"}}/><col style={{width:"15%"}}/>
                    <col style={{width:"15%"}}/><col style={{width:"15%"}}/><col style={{width:"18%"}}/>
                  </colgroup>
                  <thead>
                    <tr style={{background:"var(--color-background-secondary)"}}>
                      <th style={th}>주주명</th>
                      <th style={{...th,textAlign:"right"}}>현재 주식수</th>
                      <th style={{...th,textAlign:"right"}}>현재 지분율</th>
                      <th style={{...th,textAlign:"right"}}>증자 후 주식수</th>
                      <th style={{...th,textAlign:"right"}}>증자 후 지분율</th>
                      <th style={{...th,textAlign:"right"}}>희석률</th>
                    </tr>
                  </thead>
                  <tbody>
                    {simResult.rows.map((r,i)=>{
                      const dilution = r.pctBefore - r.pctAfter;
                      const isNew = r.id === 999;
                      return (
                        <tr key={r.id} style={{background: i%2===1?"var(--color-background-secondary)":"transparent"}}>
                          <td style={td}>
                            <span style={{display:"flex",alignItems:"center",gap:7}}>
                              <span style={{width:7,height:7,borderRadius:"50%",background:COLORS[i%COLORS.length],flexShrink:0,display:"inline-block"}}/>
                              {r.name}
                              {isNew && <span style={{fontSize:10,padding:"1px 6px",borderRadius:20,background:"var(--color-background-success)",color:"var(--color-text-success)",marginLeft:2}}>신규</span>}
                            </span>
                          </td>
                          <td style={{...td,textAlign:"right",fontVariantNumeric:"tabular-nums",color:isNew?"var(--color-text-tertiary)":"var(--color-text-primary)"}}>{isNew?"—":fmt(r.sharesBefore)}</td>
                          <td style={{...td,textAlign:"right",fontVariantNumeric:"tabular-nums",color:isNew?"var(--color-text-tertiary)":"var(--color-text-primary)"}}>{isNew?"—":pct(r.pctBefore)}</td>
                          <td style={{...td,textAlign:"right",fontVariantNumeric:"tabular-nums",fontWeight:500}}>{fmt(r.sharesAfter)}</td>
                          <td style={{...td,textAlign:"right",fontVariantNumeric:"tabular-nums",fontWeight:500,color:"var(--color-text-info)"}}>{pct(r.pctAfter)}</td>
                          <td style={{...td,textAlign:"right",fontVariantNumeric:"tabular-nums",color: dilution>0?"var(--color-text-danger)":dilution<0?"var(--color-text-success)":"var(--color-text-tertiary)"}}>
                            {isNew ? "신규 취득" : dilution > 0.00005 ? `▼ ${pct(dilution)}` : dilution < -0.00005 ? `▲ ${pct(Math.abs(dilution))}` : "—"}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                  <tfoot>
                    <tr style={{background:"var(--color-background-secondary)"}}>
                      <td style={{...td,fontWeight:500,fontSize:12,color:"var(--color-text-secondary)"}}>합계</td>
                      <td style={{...td,textAlign:"right",fontWeight:500}}>{fmt(totalShares)}</td>
                      <td style={{...td,textAlign:"right",fontWeight:500}}>100.00%</td>
                      <td style={{...td,textAlign:"right",fontWeight:500}}>{fmt(simResult.newTotal)}</td>
                      <td style={{...td,textAlign:"right",fontWeight:500}}>100.00%</td>
                      <td style={td}/>
                    </tr>
                  </tfoot>
                </table>
              </div>

              {/* bar chart before/after */}
              <div style={{background:"var(--color-background-primary)",border:"0.5px solid var(--color-border-tertiary)",borderRadius:12,padding:"1rem 1.25rem"}}>
                <div style={{fontSize:12,fontWeight:500,color:"var(--color-text-secondary)",marginBottom:10,textTransform:"uppercase",letterSpacing:"0.04em"}}>지분율 변화 비교</div>
                <ResponsiveContainer width="100%" height={200}>
                  <BarChart data={simResult.rows} barCategoryGap="30%" barGap={2}>
                    <XAxis dataKey="name" tick={{fontSize:11,fill:"var(--color-text-secondary)"}} tickLine={false} axisLine={false}/>
                    <YAxis tickFormatter={v=>(v*100).toFixed(0)+"%"} tick={{fontSize:11,fill:"var(--color-text-secondary)"}} tickLine={false} axisLine={false} width={38}/>
                    <Tooltip formatter={(v,n)=>[pct(v), n==="pctBefore"?"증자 전":"증자 후"]} contentStyle={{background:"var(--color-background-primary)",border:"0.5px solid var(--color-border-secondary)",borderRadius:8,fontSize:12}}/>
                    <Bar dataKey="pctBefore" name="증자 전" fill="#94a3b8" radius={[3,3,0,0]}/>
                    <Bar dataKey="pctAfter" name="증자 후" fill="#2563eb" radius={[3,3,0,0]}/>
                  </BarChart>
                </ResponsiveContainer>
                <div style={{display:"flex",gap:16,justifyContent:"center",marginTop:6,fontSize:12,color:"var(--color-text-secondary)"}}>
                  <span style={{display:"flex",alignItems:"center",gap:5}}><span style={{width:10,height:10,borderRadius:2,background:"#94a3b8",display:"inline-block"}}/> 증자 전</span>
                  <span style={{display:"flex",alignItems:"center",gap:5}}><span style={{width:10,height:10,borderRadius:2,background:"#2563eb",display:"inline-block"}}/> 증자 후</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ── TAB 2: 차트 ── */}
      {tab===2 && (
        <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:14}}>
          <div style={{background:"var(--color-background-primary)",border:"0.5px solid var(--color-border-tertiary)",borderRadius:12,padding:"1.1rem 1.25rem"}}>
            <div style={{fontSize:12,fontWeight:500,color:"var(--color-text-secondary)",marginBottom:12,textTransform:"uppercase",letterSpacing:"0.04em"}}>현재 지분 구조</div>
            <ResponsiveContainer width="100%" height={260}>
              <PieChart>
                <Pie data={pieData} cx="50%" cy="50%" innerRadius={60} outerRadius={100} paddingAngle={2} dataKey="value">
                  {pieData.map((_,i)=><Cell key={i} fill={COLORS[i%COLORS.length]}/>)}
                </Pie>
                <Tooltip content={<CustomTooltip/>}/>
              </PieChart>
            </ResponsiveContainer>
            <div style={{marginTop:4,display:"flex",flexDirection:"column",gap:5}}>
              {pieData.map((d,i)=>(
                <div key={i} style={{display:"flex",alignItems:"center",justifyContent:"space-between",fontSize:12}}>
                  <span style={{display:"flex",alignItems:"center",gap:6,color:"var(--color-text-primary)"}}>
                    <span style={{width:8,height:8,borderRadius:"50%",background:COLORS[i%COLORS.length],display:"inline-block"}}/>
                    {d.name}
                  </span>
                  <span style={{color:"var(--color-text-secondary)",fontVariantNumeric:"tabular-nums"}}>{fmt(d.value)}주 ({pct(d.pct)})</span>
                </div>
              ))}
            </div>
          </div>

          <div style={{background:"var(--color-background-primary)",border:"0.5px solid var(--color-border-tertiary)",borderRadius:12,padding:"1.1rem 1.25rem"}}>
            <div style={{fontSize:12,fontWeight:500,color:"var(--color-text-secondary)",marginBottom:12,textTransform:"uppercase",letterSpacing:"0.04em"}}>주주 유형별 분포</div>
            <div style={{display:"flex",flexDirection:"column",gap:8,marginBottom:16}}>
              {["보통주","전환우선주","상환전환우선주"].map(cls=>{
                const s = shareholders.filter(sh=>sh.shareClass===cls).reduce((a,sh)=>a+sh.shares,0);
                if(!s) return null;
                return (
                  <div key={cls}>
                    <div style={{display:"flex",justifyContent:"space-between",fontSize:12,marginBottom:4}}>
                      <span style={{color:"var(--color-text-primary)"}}>{cls}</span>
                      <span style={{color:"var(--color-text-secondary)"}}>{fmt(s)}주 · {pct(s/totalShares)}</span>
                    </div>
                    <div style={{height:8,borderRadius:4,background:"var(--color-background-secondary)",overflow:"hidden"}}>
                      <div style={{height:"100%",width:pct(s/totalShares),background: cls==="보통주"?"#1e3a5f":cls==="전환우선주"?"#2563eb":"#6366f1",borderRadius:4}}/>
                    </div>
                  </div>
                );
              })}
            </div>
            <div style={{borderTop:"0.5px solid var(--color-border-tertiary)",paddingTop:12}}>
              <div style={{fontSize:12,fontWeight:500,color:"var(--color-text-secondary)",marginBottom:8}}>개인 vs 법인</div>
              {["개인","법인"].map(type=>{
                const s = shareholders.filter(sh=>sh.type===type).reduce((a,sh)=>a+sh.shares,0);
                if(!s) return null;
                return (
                  <div key={type} style={{marginBottom:8}}>
                    <div style={{display:"flex",justifyContent:"space-between",fontSize:12,marginBottom:4}}>
                      <span style={{color:"var(--color-text-primary)"}}>{type}</span>
                      <span style={{color:"var(--color-text-secondary)"}}>{pct(s/totalShares)}</span>
                    </div>
                    <div style={{height:8,borderRadius:4,background:"var(--color-background-secondary)",overflow:"hidden"}}>
                      <div style={{height:"100%",width:pct(s/totalShares),background:type==="개인"?"#0ea5e9":"#8b5cf6",borderRadius:4}}/>
                    </div>
                  </div>
                );
              })}
            </div>
            <div style={{borderTop:"0.5px solid var(--color-border-tertiary)",paddingTop:12,marginTop:4}}>
              <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:8}}>
                {[["총 발행주식",fmt(totalShares)+"주"],["주주 수",shareholders.length+"명"],
                  ["최대주주",shareholders.sort((a,b)=>b.shares-a.shares)[0]?.name],
                  ["최대 지분율",pct(Math.max(...shareholders.map(s=>s.shares))/totalShares)]
                ].map(([l,v])=>(
                  <div key={l} style={{background:"var(--color-background-secondary)",borderRadius:8,padding:"8px 10px"}}>
                    <div style={{fontSize:11,color:"var(--color-text-tertiary)",marginBottom:3}}>{l}</div>
                    <div style={{fontSize:13,fontWeight:500,color:"var(--color-text-primary)"}}>{v}</div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
