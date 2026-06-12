/* ============================================================
   data.js
   - localStorage 기반 문제 데이터(units, questions) 관리
   - print.html과 index.html 양쪽에서 공통으로 사용
   ============================================================ */

const STORAGE_KEY = "oxtest_data_v1";

/* 데이터 구조
{
  units: [ { id: "u1", name: "지각과 생명체의 구성 원소" }, ... ],
  questions: [
    { id: "q1", unitId: "u1", text: "...", answer: "O", explain: "" },
    ...
  ]
}
*/

const SAMPLE_DATA = {
  units: [
    { id: "u1", name: "지각과 생명체의 구성 원소" },
    { id: "u2", name: "규산염 사면체와 광물" },
    { id: "u3", name: "화성암과 지각의 분화" }
  ],
  questions: [
    { id: "q1", unitId: "u1", text: "지각에서 질량비가 가장 큰 원소는 산소(O)이다.", answer: "O", explain: "" },
    { id: "q2", unitId: "u1", text: "지각의 원소 질량비 순서는 O > Si > Al > Fe > Ca > Na > K > Mg이다.", answer: "O", explain: "" },
    { id: "q3", unitId: "u1", text: "생명체의 원소 질량비 순서는 O > C > H > N이다.", answer: "O", explain: "" },
    { id: "q4", unitId: "u1", text: "지각과 생명체의 구성 원소는 대부분 별의 진화 과정에서 생성되었다.", answer: "O", explain: "" },
    { id: "q5", unitId: "u1", text: "지각의 두 번째로 많은 원소는 C(탄소)이고, 생명체의 두 번째로 많은 원소는 Si(규소)이다.", answer: "X", explain: "지각의 2위는 Si, 생명체의 2위는 C이다." },
    { id: "q6", unitId: "u2", text: "규산염 광물은 산소와 규소로 이루어진 규산염 사면체를 기본 단위체로 하는 광물이다.", answer: "O", explain: "" },
    { id: "q7", unitId: "u2", text: "규산염 사면체에서 규소 원자 1개는 산소 원자 6개와 결합한다.", answer: "X", explain: "산소 원자 4개와 결합한다." },
    { id: "q8", unitId: "u2", text: "규산염 사면체가 서로 결합하는 정도에 따라 광물의 결정구조가 달라진다.", answer: "O", explain: "" },
    { id: "q9", unitId: "u3", text: "화강암은 어두운 색을 띠는 대표적인 화성암이다.", answer: "X", explain: "화강암은 밝은 색의 화성암이다." },
    { id: "q10", unitId: "u3", text: "화성암은 마그마가 냉각되어 굳어진 암석이다.", answer: "O", explain: "" }
  ]
};

function loadData() {
  const raw = localStorage.getItem(STORAGE_KEY);
  if (!raw) {
    saveData(SAMPLE_DATA);
    return JSON.parse(JSON.stringify(SAMPLE_DATA));
  }
  try {
    return JSON.parse(raw);
  } catch (e) {
    console.error("데이터 파싱 오류, 샘플 데이터로 초기화합니다.", e);
    saveData(SAMPLE_DATA);
    return JSON.parse(JSON.stringify(SAMPLE_DATA));
  }
}

function saveData(data) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
}

function genId(prefix) {
  return prefix + "_" + Date.now().toString(36) + "_" + Math.random().toString(36).slice(2, 7);
}

function getQuestionsByUnit(data, unitId) {
  return data.questions.filter(q => q.unitId === unitId);
}
