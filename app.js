const STORAGE_KEY = "rhinitisCare.v2";
const todayISO = () => new Date().toISOString().slice(0, 10);
const daysAgo = (n) => { const d = new Date(); d.setDate(d.getDate() - n); return d.toISOString().slice(0, 10); };

const catalog = [
  { name: "알레그라", aliases: ["Allegra", "알레그라정"], ingredient: "펙소페나딘", className: "2세대 항히스타민", note: "졸음이 비교적 적게 기록되는 경우가 많음" },
  { name: "지르텍", aliases: ["Zyrtec", "지르텍정"], ingredient: "세티리진", className: "2세대 항히스타민", note: "개인에 따라 졸음 기록이 올라갈 수 있음" },
  { name: "클라리틴", aliases: ["Claritin", "클라리틴정"], ingredient: "로라타딘", className: "2세대 항히스타민", note: "하루 1회 계열로 많이 쓰임" },
  { name: "씨잘", aliases: ["Xyzal", "씨잘정"], ingredient: "레보세티리진", className: "2세대 항히스타민", note: "세티리진 계열의 이성질체" },
  { name: "에리우스", aliases: ["Aerius", "에리우스정"], ingredient: "데스로라타딘", className: "2세대 항히스타민", note: "로라타딘 계열 대사체" },
  { name: "액티피드", aliases: ["Actifed", "액티피드정"], ingredient: "트리프롤리딘 + 슈도에페드린", className: "1세대 항히스타민 + 비충혈제거제", note: "졸음/심박/입마름 반응을 특히 기록해두기" },
  { name: "코싹", aliases: ["코싹정", "Cossac"], ingredient: "세티리진 + 슈도에페드린", className: "항히스타민 + 비충혈제거제", note: "코막힘 개선과 각성/두근거림 여부를 함께 기록" },
  { name: "코싹엘", aliases: ["코싹엘정", "Cossac-L"], ingredient: "레보세티리진 + 슈도에페드린", className: "항히스타민 + 비충혈제거제", note: "코막힘 목적 조합으로 기록 비교" },
  { name: "타리온", aliases: ["Talion", "타리온정"], ingredient: "베포타스틴", className: "2세대 항히스타민", note: "효과와 졸음 균형을 개인 기록으로 확인" },
  { name: "루파핀", aliases: ["Rupafin", "루파핀정"], ingredient: "루파타딘", className: "2세대 항히스타민", note: "개인별 반응 비교용" },
  { name: "페니라민", aliases: ["Peniramin", "클로르페니라민"], ingredient: "클로르페니라민", className: "1세대 항히스타민", note: "졸음·입마름 기록을 중요하게 보기" },
  { name: "나잘 스프레이", aliases: ["비강 스테로이드", "Nasal spray"], ingredient: "비강 스프레이 성분 확인 필요", className: "비강 분무제", note: "제품마다 성분 차이가 커서 직접 입력 권장" }
];

const initialState = {
  symptoms: { runny: 3, sneeze: 2, blocked: 4 },
  symptomLogs: [
    { date: daysAgo(6), runny: 3, sneeze: 2, blocked: 4 },
    { date: daysAgo(4), runny: 4, sneeze: 3, blocked: 4 },
    { date: daysAgo(2), runny: 2, sneeze: 2, blocked: 3 },
    { date: todayISO(), runny: 3, sneeze: 2, blocked: 4 }
  ],
  records: [
    { id: cryptoId(), medicine: "알레그라", ingredient: "펙소페나딘", className: "2세대 항히스타민", effect: 5, sleepiness: 1, dryness: 2, date: daysAgo(6), memo: "오전 복용, 졸림 거의 없음" },
    { id: cryptoId(), medicine: "지르텍", ingredient: "세티리진", className: "2세대 항히스타민", effect: 4, sleepiness: 3, dryness: 2, date: daysAgo(5), memo: "밤에 복용" },
    { id: cryptoId(), medicine: "액티피드", ingredient: "트리프롤리딘 + 슈도에페드린", className: "1세대 항히스타민 + 비충혈제거제", effect: 4, sleepiness: 4, dryness: 3, date: daysAgo(3), memo: "코막힘은 나아졌지만 졸림" },
    { id: cryptoId(), medicine: "클라리틴", ingredient: "로라타딘", className: "2세대 항히스타민", effect: 3, sleepiness: 1, dryness: 1, date: daysAgo(2), memo: "부작용은 적음" },
    { id: cryptoId(), medicine: "알레그라", ingredient: "펙소페나딘", className: "2세대 항히스타민", effect: 4, sleepiness: 1, dryness: 2, date: todayISO(), memo: "외출 전" }
  ]
};

let state = loadState();
let analysisMode = "product";

const guideData = {
  morning: [["생리식염수 코 세척", "외출 전 가볍게 코를 세척하면 밤사이 쌓인 자극 물질을 줄이는 데 도움이 될 수 있어요."], ["꽃가루/미세먼지 확인", "증상이 심한 날은 마스크와 안경을 준비하고 귀가 후 옷을 털어주세요."], ["약 복용 시간 고정", "졸음이 적은 약은 아침 루틴에, 졸음이 있는 약은 전문가와 복용 시간을 상의하세요."]],
  home: [["습도 40~50% 유지", "너무 건조하거나 습한 환경은 코 점막을 자극할 수 있어요."], ["침구 주 1회 세탁", "먼지진드기 관리를 위해 베개 커버와 이불을 정기적으로 세탁하세요."], ["환기는 짧고 강하게", "공기 질이 좋은 시간대에 5~10분씩 환기하고 이후 공기청정기를 활용하세요."]],
  night: [["샤워 후 취침", "머리카락과 피부에 붙은 꽃가루/먼지를 씻어내면 야간 증상 완화에 도움이 됩니다."], ["베개 높이 조절", "코막힘이 심하면 상체를 살짝 높여 수면 중 불편감을 줄여보세요."], ["기록 확인", "오늘의 증상과 약물 반응을 기록해 다음 복용 선택에 활용하세요."]]
};

function cryptoId() { return `id-${Date.now()}-${Math.random().toString(16).slice(2)}`; }
function loadState() { try { return JSON.parse(localStorage.getItem(STORAGE_KEY)) || structuredClone(initialState); } catch { return structuredClone(initialState); } }
function saveState() { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); }
function setActiveTab(tabId) { document.querySelectorAll(".tab-button").forEach((b) => b.classList.toggle("active", b.dataset.tab === tabId)); document.querySelectorAll(".tab-panel").forEach((p) => p.classList.toggle("active", p.id === tabId)); if (tabId === "reports") renderReports(); }
function normalize(text) { return (text || "").toLowerCase().replace(/\s/g, ""); }
function findCatalog(value) { const n = normalize(value); return catalog.find((item) => normalize(item.name) === n || item.aliases.some((a) => normalize(a) === n)) || catalog.find((item) => normalize(item.name).includes(n) || item.aliases.some((a) => normalize(a).includes(n))); }
function symptomAverage(log) { return (Number(log.runny) + Number(log.sneeze) + Number(log.blocked)) / 3; }

function renderCatalog() { document.getElementById("medicineCatalog").innerHTML = catalog.flatMap((item) => [item.name, ...item.aliases]).map((name) => `<option value="${name}"></option>`).join(""); }
function renderSymptomScales() { document.querySelectorAll(".metric-card").forEach((card) => { const symptom = card.dataset.symptom; const scale = card.querySelector(".scale"); scale.innerHTML = ""; for (let value = 1; value <= 5; value += 1) { const button = document.createElement("button"); button.type = "button"; button.textContent = value; button.setAttribute("aria-label", `${value}단계`); button.classList.toggle("active", state.symptoms[symptom] === value); button.addEventListener("click", () => { state.symptoms[symptom] = value; renderSymptomScales(); updateTodayScore(); }); scale.appendChild(button); } card.querySelector(".metric-result strong").textContent = state.symptoms[symptom]; }); }
function updateTodayScore() { const avg = Object.values(state.symptoms).reduce((s, v) => s + Number(v), 0) / 3; document.getElementById("todayScore").textContent = avg <= 2 ? "좋음" : avg <= 3.5 ? "보통" : "주의"; }
function saveTodaySymptoms() { const today = todayISO(); const existing = state.symptomLogs.find((log) => log.date === today); if (existing) Object.assign(existing, state.symptoms); else state.symptomLogs.push({ date: today, ...state.symptoms }); saveState(); renderReports(); document.getElementById("storageStatus").textContent = "오늘 증상 저장됨"; }

function bindEvents() {
  document.querySelectorAll(".tab-button").forEach((b) => b.addEventListener("click", () => setActiveTab(b.dataset.tab)));
  document.querySelectorAll("[data-tab-shortcut]").forEach((b) => b.addEventListener("click", () => setActiveTab(b.dataset.tabShortcut)));
  document.getElementById("saveSymptomButton").addEventListener("click", saveTodaySymptoms);
  ["effect", "sleepiness", "dryness"].forEach((id) => { const input = document.getElementById(id); const output = document.getElementById(`${id}Value`); input.addEventListener("input", () => { output.textContent = input.value; output.value = input.value; }); });
  document.getElementById("medicineSearch").addEventListener("input", handleMedicineSearch);
  document.getElementById("medicineForm").addEventListener("submit", handleMedicineSubmit);
  document.getElementById("clearDataButton").addEventListener("click", clearData);
  document.querySelectorAll(".mini-tab").forEach((b) => b.addEventListener("click", () => { analysisMode = b.dataset.analysisMode; document.querySelectorAll(".mini-tab").forEach((x) => x.classList.toggle("active", x === b)); renderAnalysis(); }));
  document.querySelectorAll(".guide-tab").forEach((tab) => tab.addEventListener("click", () => renderGuide(tab.dataset.guide)));
  document.getElementById("exportJson").addEventListener("click", () => download("rhinitis-records.json", JSON.stringify(state, null, 2), "application/json"));
  document.getElementById("exportCsv").addEventListener("click", exportCsv);
}

function handleMedicineSearch() { const value = document.getElementById("medicineSearch").value; const match = findCatalog(value); const info = document.getElementById("matchedInfo"); if (match) { document.getElementById("ingredientName").value = match.ingredient; info.innerHTML = `<strong>${match.name}</strong> · ${match.className}<br>대표 성분: <strong>${match.ingredient}</strong><br><small>${match.note}</small>`; } else { info.innerHTML = "카탈로그에 없는 제품입니다. 제품 설명서의 성분명을 직접 입력하면 이후 분석에 포함됩니다."; } }
function handleMedicineSubmit(event) { event.preventDefault(); const product = document.getElementById("medicineSearch").value.trim(); const match = findCatalog(product); const record = { id: cryptoId(), medicine: match ? match.name : product, ingredient: document.getElementById("ingredientName").value.trim(), className: match ? match.className : "사용자 입력", effect: Number(document.getElementById("effect").value), sleepiness: Number(document.getElementById("sleepiness").value), dryness: Number(document.getElementById("dryness").value), date: document.getElementById("takenDate").value || todayISO(), memo: document.getElementById("memo").value.trim() };
  if (!record.medicine || !record.ingredient) return;
  state.records.unshift(record); saveState(); renderRecords(); renderAnalysis(); renderReports(); event.target.reset(); document.getElementById("takenDate").value = todayISO(); ["effect","sleepiness","dryness"].forEach((id) => { const el = document.getElementById(id); if (id === "effect") el.value = 4; else el.value = 2; document.getElementById(`${id}Value`).textContent = el.value; }); document.getElementById("matchedInfo").textContent = "기록이 저장되었습니다. 다른 제품명을 입력해 계속 기록할 수 있어요."; setActiveTab("analysis"); }
function clearData() { if (!confirm("이 기기에 저장된 비염 기록을 초기화할까요?")) return; localStorage.removeItem(STORAGE_KEY); state = structuredClone(initialState); renderAll(); }

function renderRecords() { const list = document.getElementById("recordList"); if (!state.records.length) { list.innerHTML = `<li class="empty">아직 약물 기록이 없습니다.</li>`; return; } list.innerHTML = state.records.slice(0, 8).map((r) => `<li><strong>${r.medicine}</strong><span>${r.date} · ${r.ingredient}</span><span>효과 ${r.effect} / 졸음 ${r.sleepiness} / 입마름 ${r.dryness}</span>${r.memo ? `<small>${r.memo}</small>` : ""}</li>`).join(""); }
function summarize(groupKey) { const grouped = new Map(); state.records.forEach((r) => { const key = r[groupKey] || "미분류"; if (!grouped.has(key)) grouped.set(key, { key, count: 0, effect: 0, sleepiness: 0, dryness: 0, products: new Set(), ingredients: new Set() }); const item = grouped.get(key); item.count += 1; item.effect += r.effect; item.sleepiness += r.sleepiness; item.dryness += r.dryness; item.products.add(r.medicine); item.ingredients.add(r.ingredient); }); return [...grouped.values()].map((i) => ({ ...i, effect: i.effect / i.count, sleepiness: i.sleepiness / i.count, dryness: i.dryness / i.count, score: (i.effect / i.count) * 1.4 - (i.sleepiness / i.count) * .8 - (i.dryness / i.count) * .25, products: [...i.products], ingredients: [...i.ingredients] })).sort((a, b) => b.score - a.score); }
function renderAnalysis() { const modeKey = analysisMode === "ingredient" ? "ingredient" : "medicine"; const rows = summarize(modeKey); const best = rows[0]; const bestCard = document.getElementById("bestMedicineCard"); if (!best) { bestCard.innerHTML = `<div class="empty">분석할 기록이 없습니다.</div>`; document.getElementById("analysisGrid").innerHTML = ""; return; } bestCard.innerHTML = `<div class="badge">✓</div><div><p class="eyebrow">Best Match</p><h3>${best.key}</h3><p>효과 평균 ${best.effect.toFixed(1)}점, 졸음 평균 ${best.sleepiness.toFixed(1)}점, 입마름 평균 ${best.dryness.toFixed(1)}점입니다. ${analysisMode === "ingredient" ? "같은 성분 제품끼리 묶어 본 결과입니다." : "제품명 기준으로 본 결과입니다."}</p></div><span class="score-pill">적합도 ${best.score.toFixed(1)}</span>`;
  document.getElementById("analysisGrid").innerHTML = rows.map((item) => `<article class="analysis-item"><h3>${item.key}</h3><p class="hero-copy">${item.count}회 기록 · ${analysisMode === "ingredient" ? item.products.join(", ") : item.ingredients.join(", ")}</p>${bar("효과", item.effect)}${bar("졸음", item.sleepiness, true)}${bar("입마름", item.dryness, true)}</article>`).join(""); }
function bar(label, value, lower=false) { const pct = Math.max(0, Math.min(100, value / 5 * 100)); return `<div class="bar-row"><span><b>${label}</b><em>${value.toFixed(1)} · ${lower ? "낮을수록 좋음" : "높을수록 좋음"}</em></span><div class="bar-track"><div class="bar-fill" style="width:${pct}%"></div></div></div>`; }

function renderReports() { const records = [...state.records].sort((a,b) => a.date.localeCompare(b.date)); const medRows = summarize("medicine"); const ingRows = summarize("ingredient"); const best = medRows[0]; const worstSleep = [...medRows].sort((a,b) => b.sleepiness - a.sleepiness)[0]; const avgSymptom = state.symptomLogs.length ? state.symptomLogs.reduce((s,l) => s + symptomAverage(l), 0) / state.symptomLogs.length : 0; document.getElementById("reportKpis").innerHTML = `<article class="kpi-card"><h3>총 약물 기록</h3><strong>${state.records.length}</strong><p>이 기기에 저장됨</p></article><article class="kpi-card"><h3>가장 잘 맞은 약</h3><strong>${best ? best.key : "-"}</strong><p>${best ? `적합도 ${best.score.toFixed(1)}` : "기록 필요"}</p></article><article class="kpi-card"><h3>평균 증상</h3><strong>${avgSymptom.toFixed(1)}</strong><p>1~5점 척도</p></article>`; document.getElementById("periodLabel").textContent = records.length ? `${records[0].date} ~ ${records.at(-1).date}` : "기록 없음"; renderTimeline(records); renderInsights(best, worstSleep, ingRows); }
function renderTimeline(records) { const logs = state.symptomLogs.map((l) => ({ date: l.date, symptom: symptomAverage(l) })); const dates = [...new Set([...logs.map((l) => l.date), ...records.map((r) => r.date)])].sort(); if (!dates.length) { document.getElementById("timelineChart").innerHTML = `<div class="empty">기록이 쌓이면 시계열 차트가 표시됩니다.</div>`; return; } const w = Math.max(720, dates.length * 90), h = 250, pad = 34; const x = (i) => pad + (dates.length === 1 ? 0 : i * (w - pad * 2) / (dates.length - 1)); const y = (v) => h - pad - (v - 1) * (h - pad * 2) / 4; const symptomByDate = new Map(logs.map((l) => [l.date, l.symptom])); const effectByDate = new Map(); records.forEach((r) => { if (!effectByDate.has(r.date)) effectByDate.set(r.date, []); effectByDate.get(r.date).push(r.effect); }); const effectPoints = dates.map((d) => effectByDate.has(d) ? effectByDate.get(d).reduce((a,b)=>a+b,0) / effectByDate.get(d).length : null); const symptomPoints = dates.map((d) => symptomByDate.get(d) || null); const line = (points) => points.map((v,i) => v ? `${x(i)},${y(v)}` : null).filter(Boolean).join(" "); document.getElementById("timelineChart").innerHTML = `<svg viewBox="0 0 ${w} ${h}" role="img" aria-label="시계열 차트"><line x1="${pad}" y1="${y(1)}" x2="${w-pad}" y2="${y(1)}" stroke="#d8ecf6"/><line x1="${pad}" y1="${y(3)}" x2="${w-pad}" y2="${y(3)}" stroke="#d8ecf6"/><line x1="${pad}" y1="${y(5)}" x2="${w-pad}" y2="${y(5)}" stroke="#d8ecf6"/><polyline points="${line(symptomPoints)}" fill="none" stroke="#168ac0" stroke-width="4" stroke-linecap="round"/><polyline points="${line(effectPoints)}" fill="none" stroke="#55bce9" stroke-width="4" stroke-linecap="round" stroke-dasharray="8 8"/>${dates.map((d,i)=>`<text x="${x(i)}" y="235" text-anchor="middle" font-size="11" fill="#6d8190">${d.slice(5)}</text>`).join("")}${symptomPoints.map((v,i)=>v?`<circle cx="${x(i)}" cy="${y(v)}" r="5" fill="#168ac0"/>`:"").join("")}${effectPoints.map((v,i)=>v?`<circle cx="${x(i)}" cy="${y(v)}" r="5" fill="#55bce9"/>`:"").join("")}<text x="${pad}" y="18" fill="#168ac0" font-size="12">실선: 증상 평균</text><text x="170" y="18" fill="#55bce9" font-size="12">점선: 효과 만족도</text></svg>`; }
function renderInsights(best, worstSleep, ingRows) { const list = []; if (best) list.push(`${best.key}은/는 현재 기록에서 효과 대비 졸음·입마름 균형이 가장 좋습니다.`); if (worstSleep && worstSleep.sleepiness >= 3) list.push(`${worstSleep.key} 복용 시 졸음 평균이 ${worstSleep.sleepiness.toFixed(1)}점입니다. 운전/업무 전 복용 패턴을 따로 확인해보세요.`); const lowSide = ingRows.filter((r) => r.sleepiness <= 1.5 && r.dryness <= 2).map((r) => r.key).slice(0,3); if (lowSide.length) list.push(`부작용 기록이 낮았던 성분 후보: ${lowSide.join(", ")}.`); list.push("기록이 2~4주 이상 쌓이면 계절/환경/복용 시간별 패턴을 더 신뢰도 있게 볼 수 있습니다."); document.getElementById("insightList").innerHTML = list.map((x) => `<li>${x}</li>`).join(""); }
function renderGuide(type="morning") { document.querySelectorAll(".guide-tab").forEach((tab)=>tab.classList.toggle("active",tab.dataset.guide===type)); document.getElementById("guideContent").innerHTML = guideData[type].map(([t,b])=>`<div class="tip"><strong>${t}</strong><p>${b}</p></div>`).join(""); }
function download(filename, text, type) { const a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([text], { type })); a.download = filename; a.click(); URL.revokeObjectURL(a.href); }
function exportCsv() { const header = ["date","medicine","ingredient","className","effect","sleepiness","dryness","memo"]; const rows = state.records.map((r) => header.map((h) => `"${String(r[h] ?? "").replace(/"/g, '""')}"`).join(",")); download("rhinitis-records.csv", [header.join(","), ...rows].join("\n"), "text/csv;charset=utf-8"); }
function renderAll() { renderCatalog(); renderSymptomScales(); updateTodayScore(); renderRecords(); renderAnalysis(); renderReports(); renderGuide(); document.getElementById("takenDate").value = todayISO(); }
function init() { bindEvents(); renderAll(); if ("serviceWorker" in navigator) navigator.serviceWorker.register("./sw.js").catch(() => {}); }
document.addEventListener("DOMContentLoaded", init);
