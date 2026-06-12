/* ============================================================
   app.js
   - 탭 전환
   - 문제 관리 (단원 CRUD, 문제 CRUD, 일괄 등록, 백업)
   - 시험지 출제 (단원 선택, 문항 수 입력, 랜덤 출제 -> print.html)
   ============================================================ */

let DATA = loadData();
let currentUnitId = DATA.units.length ? DATA.units[0].id : null;

/* ---------------- Tabs ---------------- */
document.querySelectorAll(".tab").forEach(tab => {
  tab.addEventListener("click", () => {
    document.querySelectorAll(".tab").forEach(t => t.classList.remove("active"));
    document.querySelectorAll(".view").forEach(v => v.classList.remove("active"));
    tab.classList.add("active");
    document.getElementById("view-" + tab.dataset.view).classList.add("active");
    if (tab.dataset.view === "generate") renderGenerateView();
  });
});

/* ---------------- Toast ---------------- */
let toastTimer = null;
function showToast(msg) {
  const t = document.getElementById("toast");
  t.textContent = msg;
  t.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => t.classList.remove("show"), 1800);
}

/* ---------------- Unit list (manage view) ---------------- */
function renderUnitList() {
  const list = document.getElementById("unitList");
  list.innerHTML = "";
  if (DATA.units.length === 0) {
    list.innerHTML = `<div class="empty">등록된 단원이 없습니다.<br>아래에서 단원을 추가하세요.</div>`;
  }
  DATA.units.forEach(unit => {
    const count = getQuestionsByUnit(DATA, unit.id).length;
    const row = document.createElement("div");
    row.className = "unit-item" + (unit.id === currentUnitId ? " active" : "");
    row.innerHTML = `<span>${escapeHtml(unit.name)}</span><span class="unit-count">${count}</span>`;
    row.addEventListener("click", () => {
      currentUnitId = unit.id;
      renderUnitList();
      renderQuestionList();
    });
    list.appendChild(row);
  });
}

function addUnit() {
  const input = document.getElementById("newUnitName");
  const name = input.value.trim();
  if (!name) { showToast("단원명을 입력하세요"); return; }
  const unit = { id: genId("u"), name };
  DATA.units.push(unit);
  saveData(DATA);
  currentUnitId = unit.id;
  input.value = "";
  renderUnitList();
  renderQuestionList();
  showToast("단원이 추가되었습니다");
}

function renameUnit(unitId) {
  const unit = DATA.units.find(u => u.id === unitId);
  if (!unit) return;
  const name = prompt("단원명 수정", unit.name);
  if (name === null) return;
  const trimmed = name.trim();
  if (!trimmed) { showToast("단원명을 입력하세요"); return; }
  unit.name = trimmed;
  saveData(DATA);
  renderUnitList();
  renderQuestionList();
}

function deleteUnit(unitId) {
  const unit = DATA.units.find(u => u.id === unitId);
  if (!unit) return;
  const count = getQuestionsByUnit(DATA, unitId).length;
  if (!confirm(`"${unit.name}" 단원을 삭제하시겠습니까?\n포함된 문제 ${count}개도 함께 삭제됩니다.`)) return;
  DATA.units = DATA.units.filter(u => u.id !== unitId);
  DATA.questions = DATA.questions.filter(q => q.unitId !== unitId);
  saveData(DATA);
  if (currentUnitId === unitId) {
    currentUnitId = DATA.units.length ? DATA.units[0].id : null;
  }
  renderUnitList();
  renderQuestionList();
  showToast("단원이 삭제되었습니다");
}

/* ---------------- Question list (manage view) ---------------- */
function renderQuestionList() {
  const label = document.getElementById("currentUnitLabel");
  const countEl = document.getElementById("currentUnitCount");
  const list = document.getElementById("questionList");

  if (!currentUnitId) {
    label.textContent = "단원을 선택하세요";
    countEl.textContent = "";
    list.innerHTML = `<div class="empty">좌측에서 단원을 선택하거나<br>새 단원을 추가해주세요.</div>`;
    return;
  }

  const unit = DATA.units.find(u => u.id === currentUnitId);
  const qs = getQuestionsByUnit(DATA, currentUnitId);

  label.innerHTML = `${escapeHtml(unit.name)}
    <button class="small ghost" style="margin-left:8px" onclick="renameUnit('${unit.id}')">이름수정</button>
    <button class="small danger" onclick="deleteUnit('${unit.id}')">단원삭제</button>`;
  countEl.textContent = `${qs.length}문항`;

  if (qs.length === 0) {
    list.innerHTML = `<div class="empty">등록된 문제가 없습니다.<br>아래 폼에서 문제를 추가해보세요.</div>`;
    return;
  }

  list.innerHTML = "";
  qs.forEach((q, i) => {
    const row = document.createElement("div");
    row.className = "q-row";
    row.innerHTML = `
      <span class="q-idx">${i + 1}</span>
      <span class="q-body">
        ${escapeHtml(q.text)}
        ${q.explain ? `<div class="hint">해설: ${escapeHtml(q.explain)}</div>` : ""}
      </span>
      <span class="q-ans ${q.answer === "O" ? "o" : "x"}">${q.answer}</span>
      <span class="q-actions">
        <button class="small ghost" onclick="editQuestion('${q.id}')">수정</button>
        <button class="small danger" onclick="deleteQuestion('${q.id}')">삭제</button>
      </span>
    `;
    list.appendChild(row);
  });
}

/* ---------------- Add / Edit / Delete question ---------------- */

// O/X 라디오 토글 스타일
document.querySelectorAll('input[name="newAns"]').forEach(r => {
  r.addEventListener("change", updateAnsToggle);
});
function updateAnsToggle() {
  const val = document.querySelector('input[name="newAns"]:checked').value;
  document.getElementById("optO").classList.toggle("checked", val === "O");
  document.getElementById("optX").classList.toggle("checked", val === "X");
}

function addQuestion() {
  if (!currentUnitId) { showToast("먼저 단원을 선택/추가하세요"); return; }
  const text = document.getElementById("newQText").value.trim();
  if (!text) { showToast("문제 내용을 입력하세요"); return; }
  const answer = document.querySelector('input[name="newAns"]:checked').value;
  const explain = document.getElementById("newQExplain").value.trim();

  DATA.questions.push({ id: genId("q"), unitId: currentUnitId, text, answer, explain });
  saveData(DATA);

  document.getElementById("newQText").value = "";
  document.getElementById("newQExplain").value = "";
  document.querySelector('input[name="newAns"][value="O"]').checked = true;
  updateAnsToggle();

  renderUnitList();
  renderQuestionList();
  showToast("문제가 추가되었습니다");
}

function editQuestion(qId) {
  const q = DATA.questions.find(q => q.id === qId);
  if (!q) return;

  const newText = prompt("문제 내용 수정", q.text);
  if (newText === null) return;
  const trimmed = newText.trim();
  if (!trimmed) { showToast("문제 내용을 입력하세요"); return; }

  const ansInput = prompt("정답 (O 또는 X)", q.answer);
  if (ansInput === null) return;
  const ans = ansInput.trim().toUpperCase();
  if (ans !== "O" && ans !== "X") { showToast("정답은 O 또는 X로 입력하세요"); return; }

  const explainInput = prompt("해설 (선택, 비워두면 삭제)", q.explain || "");
  const explain = explainInput === null ? q.explain : explainInput.trim();

  q.text = trimmed;
  q.answer = ans;
  q.explain = explain;
  saveData(DATA);
  renderQuestionList();
  showToast("문제가 수정되었습니다");
}

function deleteQuestion(qId) {
  if (!confirm("이 문제를 삭제하시겠습니까?")) return;
  DATA.questions = DATA.questions.filter(q => q.id !== qId);
  saveData(DATA);
  renderUnitList();
  renderQuestionList();
  showToast("문제가 삭제되었습니다");
}

/* ---------------- Bulk add ---------------- */
function bulkAdd() {
  if (!currentUnitId) { showToast("먼저 단원을 선택/추가하세요"); return; }
  const raw = document.getElementById("bulkText").value;
  const lines = raw.split("\n").map(l => l.trim()).filter(l => l.length > 0);
  if (lines.length === 0) { showToast("입력된 내용이 없습니다"); return; }

  let added = 0, skipped = 0;
  lines.forEach(line => {
    const parts = line.split("|").map(p => p.trim());
    const text = parts[0];
    let ans = (parts[1] || "").toUpperCase();
    const explain = parts[2] || "";

    if (!text) { skipped++; return; }
    if (ans !== "O" && ans !== "X") { skipped++; return; }

    DATA.questions.push({ id: genId("q"), unitId: currentUnitId, text, answer: ans, explain });
    added++;
  });

  saveData(DATA);
  document.getElementById("bulkText").value = "";
  renderUnitList();
  renderQuestionList();
  showToast(`${added}개 추가됨${skipped > 0 ? `, ${skipped}개 형식오류로 건너뜀` : ""}`);
}

/* ---------------- Export / Import ---------------- */
function exportData() {
  const blob = new Blob([JSON.stringify(DATA, null, 2)], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = "ox_questions_backup.json";
  a.click();
  URL.revokeObjectURL(url);
}

function importData(event) {
  const file = event.target.files[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = e => {
    try {
      const parsed = JSON.parse(e.target.result);
      if (!parsed.units || !parsed.questions) throw new Error("형식 오류");
      if (!confirm("현재 데이터를 덮어씁니다. 계속하시겠습니까?")) return;
      DATA = parsed;
      saveData(DATA);
      currentUnitId = DATA.units.length ? DATA.units[0].id : null;
      renderUnitList();
      renderQuestionList();
      showToast("데이터를 가져왔습니다");
    } catch (err) {
      showToast("올바른 JSON 파일이 아닙니다");
    }
  };
  reader.readAsText(file);
  event.target.value = "";
}

/* ---------------- Generate view ---------------- */
function renderGenerateView() {
  const list = document.getElementById("genUnitList");
  list.innerHTML = "";

  if (DATA.units.length === 0) {
    list.innerHTML = `<div class="empty">등록된 단원이 없습니다.<br>문제 관리 탭에서 먼저 단원과 문제를 추가하세요.</div>`;
    updateGenTotal();
    return;
  }

  DATA.units.forEach(unit => {
    const total = getQuestionsByUnit(DATA, unit.id).length;
    const row = document.createElement("div");
    row.className = "unit-check" + (total === 0 ? " disabled" : "");
    row.innerHTML = `
      <input type="checkbox" data-unit="${unit.id}" ${total === 0 ? "disabled" : ""} onchange="onUnitCheckChange('${unit.id}')">
      <span class="uname">${escapeHtml(unit.name)}</span>
      <span class="ucount">전체 ${total}문항</span>
      <input type="number" class="ucount-input" min="0" max="${total}" value="0" data-unit-count="${unit.id}"
             ${total === 0 ? "disabled" : ""} oninput="onUnitCountInput('${unit.id}', ${total})">
    `;
    list.appendChild(row);
  });
  updateGenTotal();
}

function onUnitCheckChange(unitId) {
  const checkbox = document.querySelector(`input[data-unit="${unitId}"]`);
  const countInput = document.querySelector(`input[data-unit-count="${unitId}"]`);
  const total = getQuestionsByUnit(DATA, unitId).length;
  if (checkbox.checked) {
    countInput.value = total; // 선택 시 기본값: 해당 단원 전체 문항
  } else {
    countInput.value = 0;
  }
  updateGenTotal();
}

function onUnitCountInput(unitId, total) {
  const countInput = document.querySelector(`input[data-unit-count="${unitId}"]`);
  const checkbox = document.querySelector(`input[data-unit="${unitId}"]`);
  let val = parseInt(countInput.value, 10);
  if (isNaN(val) || val < 0) val = 0;
  if (val > total) val = total;
  countInput.value = val;
  checkbox.checked = val > 0;
  updateGenTotal();
}

function updateGenTotal() {
  let total = 0;
  document.querySelectorAll("[data-unit-count]").forEach(inp => {
    total += parseInt(inp.value, 10) || 0;
  });
  document.getElementById("genTotal").textContent = total;
}

function selectAllUnits(select) {
  DATA.units.forEach(unit => {
    const total = getQuestionsByUnit(DATA, unit.id).length;
    if (total === 0) return;
    const checkbox = document.querySelector(`input[data-unit="${unit.id}"]`);
    const countInput = document.querySelector(`input[data-unit-count="${unit.id}"]`);
    checkbox.checked = select;
    countInput.value = select ? total : 0;
  });
  updateGenTotal();
}

/* shuffle */
function shuffle(arr) {
  const a = arr.slice();
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

function generateTest() {
  const title = document.getElementById("genTitle").value.trim() || "O / X 테스트";
  const meta = document.getElementById("genMeta").value.trim();

  const sections = [];
  let total = 0;

  DATA.units.forEach(unit => {
    const countInput = document.querySelector(`input[data-unit-count="${unit.id}"]`);
    if (!countInput) return;
    const count = parseInt(countInput.value, 10) || 0;
    if (count <= 0) return;

    const all = getQuestionsByUnit(DATA, unit.id);
    const picked = shuffle(all).slice(0, count);
    sections.push({ unitName: unit.name, questions: picked });
    total += picked.length;
  });

  if (total === 0) {
    showToast("출제할 문항을 1개 이상 선택하세요");
    return;
  }

  const payload = { title, meta, sections, total };
  sessionStorage.setItem("ox_generated_test", JSON.stringify(payload));
  window.open("print.html", "_blank");
}

/* ---------------- Util ---------------- */
function escapeHtml(str) {
  return String(str)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

/* ---------------- Init ---------------- */
renderUnitList();
renderQuestionList();
updateAnsToggle();
