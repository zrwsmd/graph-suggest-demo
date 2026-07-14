const suggestions = [
  {
    id: "local-1",
    anchorNodeId: "contact-a-001",
    anchorNodeVar: "a",
    startNodes: ["contact-a-001"],
    endNodes: ["end-node-line"],
    position: "behind",
    serialOrParallel: "serial",
    text: "在 a 常开触点(contact-a-001) 和结束线(end-node-line) 之间串联一个常开触点",
    "contact-local-1": {
      id: "contact-local-1",
      type: "contact",
      varName: {
        name: "",
        value: "???",
        type: "BOOL",
        scope: "VAR",
      },
    },
  },
  {
    id: "local-2",
    anchorNodeId: "contact-a-001",
    anchorNodeVar: "a",
    startNodes: ["contact-a-001"],
    endNodes: ["end-node-line"],
    position: "behind",
    serialOrParallel: "serial",
    text: "在 a 常开触点(contact-a-001) 和结束线(end-node-line) 之间插入一个 TON 功能块",
    "FBD-compartment-TON-local-2": {
      id: "FBD-compartment-TON-local-2",
      type: "FBDCompartment",
      childrenNode: {
        type: "TON",
        isFunction: false,
        portInputs: [
          { name: "EN", value: "", type: "", scope: "" },
          { name: "IN", value: "", type: "BOOL", scope: "VAR_INPUT" },
          { name: "PT", value: "", type: "TIME", scope: "VAR_INPUT" },
        ],
        portOutputs: [
          { name: "ENO", value: "", type: "", scope: "" },
          { name: "Q", value: "", type: "BOOL", scope: "VAR_OUTPUT" },
          { name: "ET", value: "", type: "TIME", scope: "VAR_OUTPUT" },
        ],
      },
    },
  },
  {
    id: "local-3",
    anchorNodeId: "contact-a-001",
    anchorNodeVar: "a",
    startNodes: ["start-node-line"],
    endNodes: ["end-node-line"],
    position: "parallel",
    serialOrParallel: "parallel",
    text: "与 a 常开触点(contact-a-001) 并联一个常开触点",
    "contact-local-3": {
      id: "contact-local-3",
      type: "contact",
      varName: {
        name: "",
        value: "???",
        type: "BOOL",
        scope: "VAR",
      },
    },
  },
  {
    id: "local-4",
    anchorNodeId: "contact-a-001",
    anchorNodeVar: "a",
    startNodes: ["contact-a-001"],
    endNodes: ["end-node-line"],
    position: "behind",
    serialOrParallel: "serial",
    text: "当前回路还没有输出节点，在 a 常开触点(contact-a-001) 后添加一个线圈",
    "coil-local-4": {
      id: "coil-local-4",
      type: "coil",
      varName: {
        name: "",
        value: "???",
        type: "BOOL",
        scope: "VAR",
      },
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
  candidateMode.textContent = suggestionMode(suggestion);
  candidateText.textContent = suggestion.text;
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
        : `已接受：${suggestions[state.acceptedIndex].text}`;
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
      <small>${escapeHtml(suggestionMode(suggestion))} · 新增 ${escapeHtml(addElementLabel(suggestion))}</small>
    `;
    button.addEventListener("mouseenter", () => selectSuggestion(index));
    button.addEventListener("focus", () => selectSuggestion(index));
    button.addEventListener("click", () => selectSuggestion(index));
    item.appendChild(button);
    candidateList.appendChild(item);
  });
}

function titleFromSuggestion(suggestion) {
  const label = addElementLabel(suggestion);
  const mode = suggestionMode(suggestion);
  switch (mode) {
    case "seriesFront":
      return `前串联 ${label}`;
    case "seriesBehind":
      return `后串联 ${label}`;
    case "parallel":
      return `并联 ${label}`;
    case "outputCoil":
      return `添加 ${label}`;
    default:
      return suggestion.text;
  }
}

function suggestionMode(suggestion) {
  const addNode = getAddedNode(suggestion);
  if (suggestion.serialOrParallel === "parallel") {
    return "parallel";
  }
  if (addNode?.type === "coil") {
    return "outputCoil";
  }
  if (suggestion.position === "front" || suggestion.position === "outsideFront") {
    return "seriesFront";
  }
  return "seriesBehind";
}

function getAddedNode(suggestion) {
  const reserved = new Set([
    "id",
    "anchorNodeId",
    "anchorNodeVar",
    "startNodes",
    "endNodes",
    "position",
    "serialOrParallel",
    "text",
  ]);
  const nodeKey = Object.keys(suggestion).find((key) => !reserved.has(key));
  return nodeKey ? suggestion[nodeKey] : undefined;
}

function addElementLabel(suggestion) {
  const node = getAddedNode(suggestion);
  if (!node) {
    return "图元";
  }
  if (node.type === "FBDCompartment") {
    const type = node.childrenNode?.type || "FB";
    return `${type} ${node.childrenNode?.isFunction ? "函数" : "功能块"}`;
  }
  const labels = {
    contact: "常开触点",
    negatedContact: "常闭触点",
    risingContact: "上升沿触点",
    fallingContact: "下降沿触点",
    coil: "线圈",
    setCoil: "置位线圈",
    resetCoil: "复位线圈",
  };
  return labels[node.type] || node.type || "图元";
}

function suggestionMarkup(suggestion, layer) {
  const isGhost = layer === "ghost";
  const nodeClass = isGhost ? "ghost-node" : "accepted-node";
  const wireClass = isGhost ? "ghost-wire" : "accepted-wire";
  const boxClass = isGhost ? "ghost-box" : "accepted-box";
  const coilClass = isGhost ? "ghost-coil" : "accepted-coil";
  const labelClass = isGhost ? "ghost-label" : "accepted-label";
  const portClass = isGhost ? "ghost-port" : "port-label";
  const text = suggestion.text;
  const mode = suggestionMode(suggestion);
  const addedNode = getAddedNode(suggestion);

  if (mode === "outputCoil") {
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

  if (mode === "seriesBehind" && addedNode?.type !== "FBDCompartment") {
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

  if (addedNode?.type === "FBDCompartment") {
    const blockType = addedNode.childrenNode?.type || "FB";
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

  if (mode === "parallel") {
    return `
      <g aria-label="${escapeHtml(text)}">
        <path class="${wireClass}" d="M 54 150 L 54 247 L 214 247 L 214 150" />
        <text x="136" y="221" class="${labelClass}">new</text>
        <line class="${nodeClass}" x1="122" y1="233" x2="122" y2="273" />
        <line class="${nodeClass}" x1="150" y1="233" x2="150" y2="273" />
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
