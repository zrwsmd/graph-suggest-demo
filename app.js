const suggestions = [
  {
    id: "local-1",
    mode: "seriesAfter",
    title: "在触点后串联常开触点",
    text: "在 a 常开触点(contact-a-001) 和结束线之间串联一个常开触点",
    add: "常开触点",
  },
  {
    id: "local-2",
    mode: "functionBlockAfter",
    title: "在触点后插入功能块",
    text: "在 a 常开触点(contact-a-001) 和结束线之间插入一个 TON 功能块",
    add: "TON 功能块",
  },
  {
    id: "local-3",
    mode: "parallelBranch",
    title: "与当前触点并联触点",
    text: "与 a 常开触点(contact-a-001) 并联一个常开触点",
    add: "常开触点",
  },
  {
    id: "local-4",
    mode: "outputCoil",
    title: "在回路末尾添加线圈",
    text: "当前回路还没有输出节点，在 a 常开触点(contact-a-001) 后添加一个线圈",
    add: "线圈",
  },
];

const state = {
  activeIndex: 0,
  previewVisible: true,
  acceptedIndex: null,
};

const ghostLayer = document.querySelector("#ghostLayer");
const acceptedLayer = document.querySelector("#acceptedLayer");
const counter = document.querySelector("#counter");
const candidateTitle = document.querySelector("#candidateTitle");
const candidateMode = document.querySelector("#candidateMode");
const candidateText = document.querySelector("#candidateText");
const candidateList = document.querySelector("#candidateList");
const statusText = document.querySelector("#statusText");
const togglePreview = document.querySelector("#togglePreview");
const resetDemo = document.querySelector("#resetDemo");
const prevSuggestion = document.querySelector("#prevSuggestion");
const nextSuggestion = document.querySelector("#nextSuggestion");
const acceptSuggestion = document.querySelector("#acceptSuggestion");
const miniCounter = document.querySelector("#miniCounter");
const miniPrevSuggestion = document.querySelector("#miniPrevSuggestion");
const miniNextSuggestion = document.querySelector("#miniNextSuggestion");
const miniAcceptSuggestion = document.querySelector("#miniAcceptSuggestion");

function render() {
  const suggestion = suggestions[state.activeIndex];

  counter.textContent = `${state.activeIndex + 1} / ${suggestions.length}`;
  miniCounter.textContent = `${state.activeIndex + 1} / ${suggestions.length}`;
  candidateTitle.textContent = suggestion.title;
  candidateMode.textContent = suggestion.mode;
  candidateText.textContent = suggestion.text;
  togglePreview.textContent = state.previewVisible ? "隐藏预览" : "显示预览";

  renderGhost(suggestion);
  renderAccepted();
  renderList();
}

function renderGhost(suggestion) {
  ghostLayer.innerHTML = "";
  if (!state.previewVisible) {
    statusText.textContent = "预览已隐藏，按“显示预览”或左右键继续查看候选。";
    return;
  }

  ghostLayer.innerHTML = suggestionMarkup(suggestion, "ghost");
  statusText.textContent = `选中 a 常开触点，当前显示第 ${state.activeIndex + 1} 条 ghost 预览。`;
}

function renderAccepted() {
  acceptedLayer.innerHTML = "";
  if (state.acceptedIndex === null) {
    return;
  }

  acceptedLayer.innerHTML = suggestionMarkup(suggestions[state.acceptedIndex], "accepted");
}

function renderList() {
  candidateList.innerHTML = "";

  suggestions.forEach((suggestion, index) => {
    const item = document.createElement("li");
    const button = document.createElement("button");
    button.type = "button";
    button.className = index === state.activeIndex ? "active" : "";
    button.innerHTML = `
      <span>${index + 1}. ${suggestion.title}</span>
      <small>${suggestion.mode} · 新增 ${suggestion.add}</small>
    `;
    button.addEventListener("mouseenter", () => selectSuggestion(index));
    button.addEventListener("focus", () => selectSuggestion(index));
    button.addEventListener("click", () => acceptActive());
    item.appendChild(button);
    candidateList.appendChild(item);
  });
}

function suggestionMarkup(suggestion, layer) {
  const isGhost = layer === "ghost";
  const nodeClass = isGhost ? "ghost-node" : "accepted-node";
  const wireClass = isGhost ? "ghost-wire" : "accepted-wire";
  const boxClass = isGhost ? "ghost-box" : "accepted-box";
  const coilClass = isGhost ? "ghost-coil" : "accepted-coil";
  const labelClass = isGhost ? "ghost-label" : "accepted-label";

  if (suggestion.mode === "seriesAfter") {
    return `
      <g aria-label="${escapeHtml(suggestion.text)}">
        <line class="${wireClass}" x1="148" y1="135" x2="262" y2="135" />
        <text x="300" y="86" class="${labelClass}">new</text>
        <line class="${nodeClass}" x1="286" y1="104" x2="286" y2="164" />
        <line class="${nodeClass}" x1="314" y1="104" x2="314" y2="164" />
        <line class="${wireClass}" x1="314" y1="135" x2="760" y2="135" />
      </g>
    `;
  }

  if (suggestion.mode === "functionBlockAfter") {
    return `
      <g aria-label="${escapeHtml(suggestion.text)}" filter="${isGhost ? "url(#softShadow)" : ""}">
        <line class="${wireClass}" x1="148" y1="135" x2="270" y2="135" />
        <rect class="${boxClass}" x="270" y="72" width="116" height="126" rx="4" />
        <text x="328" y="58" class="${labelClass}">ton1</text>
        <text x="328" y="98" class="${labelClass}">TON</text>
        <text x="280" y="132" class="ghost-port">EN</text>
        <text x="356" y="132" class="ghost-port">ENO</text>
        <text x="280" y="164" class="ghost-port">IN</text>
        <text x="356" y="164" class="ghost-port">Q</text>
        <line class="${wireClass}" x1="386" y1="135" x2="760" y2="135" />
      </g>
    `;
  }

  if (suggestion.mode === "parallelBranch") {
    return `
      <g aria-label="${escapeHtml(suggestion.text)}">
        <path class="${wireClass}" d="M 54 135 L 54 232 L 214 232 L 214 135" />
        <text x="136" y="206" class="${labelClass}">new</text>
        <line class="${nodeClass}" x1="122" y1="218" x2="122" y2="258" />
        <line class="${nodeClass}" x1="150" y1="218" x2="150" y2="258" />
      </g>
    `;
  }

  if (suggestion.mode === "outputCoil") {
    return `
      <g aria-label="${escapeHtml(suggestion.text)}">
        <line class="${wireClass}" x1="148" y1="135" x2="654" y2="135" />
        <text x="690" y="86" class="${labelClass}">out1</text>
        <path class="${coilClass}" d="M 676 105 C 656 118 656 152 676 165" fill="none" />
        <path class="${coilClass}" d="M 704 105 C 724 118 724 152 704 165" fill="none" />
        <line class="${wireClass}" x1="724" y1="135" x2="760" y2="135" />
      </g>
    `;
  }

  return "";
}

function selectSuggestion(index) {
  state.activeIndex = (index + suggestions.length) % suggestions.length;
  state.previewVisible = true;
  render();
}

function next() {
  selectSuggestion(state.activeIndex + 1);
}

function prev() {
  selectSuggestion(state.activeIndex - 1);
}

function acceptActive() {
  state.acceptedIndex = state.activeIndex;
  state.previewVisible = false;
  statusText.textContent = `已接受：${suggestions[state.activeIndex].text}`;
  statusText.classList.remove("toast");
  void statusText.offsetWidth;
  statusText.classList.add("toast");
  render();
}

function reset() {
  state.activeIndex = 0;
  state.previewVisible = true;
  state.acceptedIndex = null;
  render();
}

function escapeHtml(value) {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

prevSuggestion.addEventListener("click", prev);
nextSuggestion.addEventListener("click", next);
acceptSuggestion.addEventListener("click", acceptActive);
miniPrevSuggestion.addEventListener("click", prev);
miniNextSuggestion.addEventListener("click", next);
miniAcceptSuggestion.addEventListener("click", acceptActive);
resetDemo.addEventListener("click", reset);
togglePreview.addEventListener("click", () => {
  state.previewVisible = !state.previewVisible;
  render();
});

window.addEventListener("keydown", (event) => {
  if (event.key === "ArrowLeft") {
    event.preventDefault();
    prev();
  }

  if (event.key === "ArrowRight") {
    event.preventDefault();
    next();
  }

  if (event.key === "Tab" || event.key === "Enter") {
    event.preventDefault();
    acceptActive();
  }

  if (event.key === "Escape") {
    state.previewVisible = false;
    render();
  }
});

render();
