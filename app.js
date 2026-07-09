const suggestions = [
  {
    id: "local-1",
    mode: "seriesAfter",
    confidence: 1,
    placement: {
      relationToFocus: "afterSelected",
      anchorNodeId: "contact-a-001",
      anchorNodeVar: "a",
      insertAfterNodeId: "contact-a-001",
      insertBeforeNodeId: "end-node-line",
      parallelToNodeId: "",
      branchFromNodeId: "",
      branchToNodeId: "",
      portName: "",
      text: "在 a 常开触点(contact-a-001) 和结束线(end-node-line) 之间串联一个常开触点",
    },
    addElement: {
      nodeType: "contact",
      displayLabel: "常开触点",
      variableSource: "userInput",
      variableName: "",
      dataType: "BOOL",
      userInputRequired: true,
      blockType: "",
      instanceSource: "",
      instanceName: "",
    },
  },
  {
    id: "local-2",
    mode: "functionBlockAfter",
    confidence: 1,
    placement: {
      relationToFocus: "afterSelected",
      anchorNodeId: "contact-a-001",
      anchorNodeVar: "a",
      insertAfterNodeId: "contact-a-001",
      insertBeforeNodeId: "end-node-line",
      parallelToNodeId: "",
      branchFromNodeId: "",
      branchToNodeId: "",
      portName: "",
      text: "在 a 常开触点(contact-a-001) 和结束线(end-node-line) 之间插入一个 TON 功能块",
    },
    addElement: {
      nodeType: "functionBlock",
      displayLabel: "TON 功能块",
      variableSource: "userInput",
      variableName: "",
      dataType: "TON",
      userInputRequired: true,
      blockType: "TON",
      instanceSource: "userInput",
      instanceName: "",
    },
  },
  {
    id: "local-3",
    mode: "parallelBranch",
    confidence: 1,
    placement: {
      relationToFocus: "parallelWithSelected",
      anchorNodeId: "contact-a-001",
      anchorNodeVar: "a",
      insertAfterNodeId: "",
      insertBeforeNodeId: "",
      parallelToNodeId: "contact-a-001",
      branchFromNodeId: "start-node-line",
      branchToNodeId: "end-node-line",
      portName: "",
      text: "与 a 常开触点(contact-a-001) 并联一个常开触点",
    },
    addElement: {
      nodeType: "contact",
      displayLabel: "常开触点",
      variableSource: "userInput",
      variableName: "",
      dataType: "BOOL",
      userInputRequired: true,
      blockType: "",
      instanceSource: "",
      instanceName: "",
    },
  },
  {
    id: "local-4",
    mode: "outputCoil",
    confidence: 1,
    placement: {
      relationToFocus: "afterSelected",
      anchorNodeId: "contact-a-001",
      anchorNodeVar: "a",
      insertAfterNodeId: "contact-a-001",
      insertBeforeNodeId: "end-node-line",
      parallelToNodeId: "",
      branchFromNodeId: "",
      branchToNodeId: "",
      portName: "",
      text: "当前回路还没有输出节点，在 a 常开触点(contact-a-001) 后添加一个线圈",
    },
    addElement: {
      nodeType: "coil",
      displayLabel: "线圈",
      variableSource: "userInput",
      variableName: "",
      dataType: "BOOL",
      userInputRequired: true,
      blockType: "",
      instanceSource: "",
      instanceName: "",
    },
  },
];

const state = {
  activeIndex: 0,
  previewVisible: true,
  acceptedIndex: null,
  listOpen: false,
};

const ghostLayer = document.querySelector("#ghostLayer");
const acceptedLayer = document.querySelector("#acceptedLayer");
const counter = document.querySelector("#counter");
const candidateTitle = document.querySelector("#candidateTitle");
const candidateMode = document.querySelector("#candidateMode");
const candidateText = document.querySelector("#candidateText");
const candidateList = document.querySelector("#candidateList");
const candidateDrawer = document.querySelector("#candidateDrawer");
const statusText = document.querySelector("#statusText");
const togglePreview = document.querySelector("#togglePreview");
const resetDemo = document.querySelector("#resetDemo");
const prevSuggestion = document.querySelector("#prevSuggestion");
const nextSuggestion = document.querySelector("#nextSuggestion");
const acceptSuggestion = document.querySelector("#acceptSuggestion");
const toggleList = document.querySelector("#toggleList");
const closeList = document.querySelector("#closeList");

function render() {
  const suggestion = suggestions[state.activeIndex];

  counter.textContent = `${state.activeIndex + 1} / ${suggestions.length}`;
  candidateTitle.textContent = titleFromSuggestion(suggestion);
  candidateMode.textContent = suggestion.mode;
  candidateText.textContent = suggestion.placement.text;
  togglePreview.textContent = state.previewVisible ? "隐藏预览" : "显示预览";
  candidateDrawer.classList.toggle("collapsed", !state.listOpen);
  toggleList.textContent = state.listOpen ? "收起" : "列表";

  renderGhost(suggestion);
  renderAccepted();
  renderList();
}

function renderGhost(suggestion) {
  ghostLayer.innerHTML = "";
  if (!state.previewVisible) {
    statusText.textContent =
      state.acceptedIndex === null
        ? "预览已隐藏，按“显示预览”或左右键继续查看候选。"
        : `已接受：${suggestions[state.acceptedIndex].placement.text}`;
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
      <span>${index + 1}. ${escapeHtml(titleFromSuggestion(suggestion))}</span>
      <small>${escapeHtml(suggestion.mode)} · 新增 ${escapeHtml(suggestion.addElement.displayLabel)}</small>
    `;
    button.addEventListener("mouseenter", () => selectSuggestion(index));
    button.addEventListener("focus", () => selectSuggestion(index));
    button.addEventListener("click", () => selectSuggestion(index));
    item.appendChild(button);
    candidateList.appendChild(item);
  });
}

function titleFromSuggestion(suggestion) {
  const label = suggestion.addElement.displayLabel;
  switch (suggestion.mode) {
    case "seriesBefore":
      return `前串联 ${label}`;
    case "seriesAfter":
      return `后串联 ${label}`;
    case "functionBlockBefore":
      return `前插入 ${label}`;
    case "functionBlockAfter":
      return `后插入 ${label}`;
    case "parallelBranch":
      return `并联 ${label}`;
    case "outputCoil":
      return `添加 ${label}`;
    default:
      return suggestion.placement.text;
  }
}

function suggestionMarkup(suggestion, layer) {
  const isGhost = layer === "ghost";
  const nodeClass = isGhost ? "ghost-node" : "accepted-node";
  const wireClass = isGhost ? "ghost-wire" : "accepted-wire";
  const boxClass = isGhost ? "ghost-box" : "accepted-box";
  const coilClass = isGhost ? "ghost-coil" : "accepted-coil";
  const labelClass = isGhost ? "ghost-label" : "accepted-label";
  const portClass = isGhost ? "ghost-port" : "port-label";
  const text = suggestion.placement.text;

  if (suggestion.mode === "seriesAfter") {
    return `
      <g aria-label="${escapeHtml(text)}">
        <line class="${wireClass}" x1="148" y1="150" x2="262" y2="150" />
        <text x="300" y="101" class="${labelClass}">new</text>
        <line class="${nodeClass}" x1="286" y1="119" x2="286" y2="179" />
        <line class="${nodeClass}" x1="314" y1="119" x2="314" y2="179" />
        <line class="${wireClass}" x1="314" y1="150" x2="760" y2="150" />
      </g>
    `;
  }

  if (suggestion.mode === "functionBlockAfter") {
    const blockType = suggestion.addElement.blockType || "FB";
    return `
      <g aria-label="${escapeHtml(text)}" filter="${isGhost ? "url(#softShadow)" : ""}">
        <line class="${wireClass}" x1="148" y1="150" x2="270" y2="150" />
        <rect class="${boxClass}" x="270" y="87" width="116" height="126" rx="4" />
        <text x="328" y="73" class="${labelClass}">${escapeHtml(blockType.toLowerCase())}1</text>
        <text x="328" y="113" class="${labelClass}">${escapeHtml(blockType)}</text>
        <text x="280" y="147" class="${portClass}">EN</text>
        <text x="356" y="147" class="${portClass}">ENO</text>
        <text x="280" y="179" class="${portClass}">IN</text>
        <text x="356" y="179" class="${portClass}">Q</text>
        <line class="${wireClass}" x1="386" y1="150" x2="760" y2="150" />
      </g>
    `;
  }

  if (suggestion.mode === "parallelBranch") {
    return `
      <g aria-label="${escapeHtml(text)}">
        <path class="${wireClass}" d="M 54 150 L 54 247 L 214 247 L 214 150" />
        <text x="136" y="221" class="${labelClass}">new</text>
        <line class="${nodeClass}" x1="122" y1="233" x2="122" y2="273" />
        <line class="${nodeClass}" x1="150" y1="233" x2="150" y2="273" />
      </g>
    `;
  }

  if (suggestion.mode === "outputCoil") {
    return `
      <g aria-label="${escapeHtml(text)}">
        <line class="${wireClass}" x1="148" y1="150" x2="654" y2="150" />
        <text x="690" y="101" class="${labelClass}">out1</text>
        <path class="${coilClass}" d="M 676 120 C 656 133 656 167 676 180" fill="none" />
        <path class="${coilClass}" d="M 704 120 C 724 133 724 167 704 180" fill="none" />
        <line class="${wireClass}" x1="724" y1="150" x2="760" y2="150" />
      </g>
    `;
  }

  return "";
}

function selectSuggestion(index) {
  const normalizedIndex = (index + suggestions.length) % suggestions.length;
  if (state.acceptedIndex !== null && state.acceptedIndex !== normalizedIndex) {
    state.acceptedIndex = null;
  }

  state.activeIndex = normalizedIndex;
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
  state.listOpen = false;
  statusText.classList.remove("toast");
  void statusText.offsetWidth;
  statusText.classList.add("toast");
  render();
}

function reset() {
  state.activeIndex = 0;
  state.previewVisible = true;
  state.acceptedIndex = null;
  state.listOpen = false;
  render();
}

function escapeHtml(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

prevSuggestion.addEventListener("click", prev);
nextSuggestion.addEventListener("click", next);
acceptSuggestion.addEventListener("click", acceptActive);
resetDemo.addEventListener("click", reset);
togglePreview.addEventListener("click", () => {
  state.previewVisible = !state.previewVisible;
  render();
});
toggleList.addEventListener("click", () => {
  state.listOpen = !state.listOpen;
  render();
});
closeList.addEventListener("click", () => {
  state.listOpen = false;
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
    state.listOpen = false;
    render();
  }
});

render();
