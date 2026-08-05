(() => {
  "use strict";

  const data = window.WEFLOW_DATA || [];
  if (!data.length || typeof renderer === "undefined") return;

  const originalControls = document.querySelector(".controls");
  const originalStats = document.querySelector(".stats");
  if (!originalControls || !originalStats) return;

  // Replace the exporter controls so its old filter listeners cannot hide the
  // surrounding conversation after a search.
  const controls = originalControls.cloneNode(false);
  controls.classList.add("enhanced-controls");
  originalControls.replaceWith(controls);

  const makeInput = (id, type, placeholder) => {
    const input = document.createElement("input");
    input.id = id;
    input.type = type;
    input.placeholder = placeholder;
    return input;
  };
  const makeButton = (id, label, title) => {
    const button = document.createElement("button");
    button.id = id;
    button.type = "button";
    button.textContent = label;
    button.title = title || label;
    return button;
  };

  const searchInput = makeInput("chatSearchInput", "search", "搜索聊天记录，回车定位");
  const previousButton = makeButton("previousResult", "上一个", "定位到上一个搜索结果");
  const nextButton = makeButton("nextResult", "下一个", "定位到下一个搜索结果");
  const dateInput = makeInput("chatDateInput", "date", "选择日期");
  const dateButton = makeButton("jumpToDate", "跳到当天", "定位到当天第一条消息");
  const clearButton = makeButton("clearLocation", "回到最新", "清除定位并回到最新消息");
  const stats = originalStats.cloneNode(false);
  const status = document.createElement("span");
  status.id = "locationStatus";
  stats.appendChild(status);

  controls.append(searchInput, previousButton, nextButton, dateInput, dateButton, clearButton, stats);

  const style = document.createElement("style");
  style.textContent = `
    .enhanced-controls { gap: 8px; }
    .enhanced-controls input[type="search"] { width: min(260px, 100%); }
    .enhanced-controls input[type="date"] { width: 145px; }
    .enhanced-controls button { white-space: nowrap; }
    .message.location-highlight .bubble { outline: 3px solid #f59e0b; outline-offset: 2px; box-shadow: 0 0 0 5px rgba(245, 158, 11, .2); }
    @media (max-width: 640px) { .enhanced-controls input[type="search"] { width: 100%; flex-basis: 100%; } }
  `;
  document.head.appendChild(style);

  let results = [];
  let activeResult = -1;
  let highlightTimer;
  const searchText = new Map();

  const formatTime = (item) => {
    const match = item.b.match(/message-time">([^<]+)/);
    return match ? match[1] : new Date(item.t * 1000).toLocaleString("zh-CN", { hour12: false });
  };
  const messageText = (item) => {
    if (!searchText.has(item.i)) {
      // Ignore markup and media data while keeping the actual message text.
      searchText.set(item.i, item.b.replace(/<[^>]*>/g, " ").replace(/&[a-z#0-9]+;/gi, " ").toLowerCase());
    }
    return searchText.get(item.i);
  };
  const setStatus = (text) => { status.textContent = text; };

  const showFrom = (absoluteIndex, label) => {
    const contextBefore = 80;
    const start = Math.max(0, absoluteIndex - contextBefore);
    const view = data.slice(start);
    renderer.setData(view);

    // The target is in the initial 100-message batch, so it is available
    // immediately; scrolling further down keeps loading the rest of the chat.
    const relativeIndex = absoluteIndex - start;
    requestAnimationFrame(() => {
      renderer.scrollToIndex(relativeIndex);
      const element = renderer.list.children[relativeIndex];
      if (!element) return;
      element.classList.add("location-highlight");
      clearTimeout(highlightTimer);
      highlightTimer = setTimeout(() => element.classList.remove("location-highlight"), 4500);
    });
    setStatus(label);
  };

  const selectResult = (index) => {
    if (!results.length) return;
    activeResult = (index + results.length) % results.length;
    const absoluteIndex = results[activeResult];
    showFrom(absoluteIndex, `第 ${activeResult + 1}/${results.length} 条：${formatTime(data[absoluteIndex])}`);
  };

  const runSearch = () => {
    const keyword = searchInput.value.trim().toLowerCase();
    if (!keyword) {
      results = [];
      activeResult = -1;
      setStatus(`共 ${data.length} 条消息`);
      return;
    }
    results = [];
    for (let index = 0; index < data.length; index++) {
      if (messageText(data[index]).includes(keyword)) results.push(index);
    }
    activeResult = -1;
    if (!results.length) {
      setStatus("没有找到相关消息");
      return;
    }
    selectResult(0);
  };

  searchInput.addEventListener("keydown", (event) => {
    if (event.key === "Enter") {
      event.preventDefault();
      runSearch();
    }
  });
  searchInput.addEventListener("search", () => {
    if (!searchInput.value) runSearch();
  });
  nextButton.addEventListener("click", () => {
    if (!results.length) runSearch();
    else selectResult(activeResult + 1);
  });
  previousButton.addEventListener("click", () => {
    if (!results.length) runSearch();
    else selectResult(activeResult - 1);
  });
  dateButton.addEventListener("click", () => {
    if (!dateInput.value) {
      setStatus("请先选择日期");
      return;
    }
    const dayStart = new Date(`${dateInput.value}T00:00:00`).getTime() / 1000;
    const dayEnd = dayStart + 24 * 60 * 60;
    const index = data.findIndex((item) => item.t >= dayStart && item.t < dayEnd);
    if (index === -1) {
      setStatus("这一天没有聊天记录");
      return;
    }
    showFrom(index, `已定位到 ${dateInput.value} 的第一条消息`);
  });
  dateInput.addEventListener("change", () => dateButton.click());
  clearButton.addEventListener("click", () => {
    results = [];
    activeResult = -1;
    searchInput.value = "";
    dateInput.value = "";
    renderer.setData(data);
    setStatus(`共 ${data.length} 条消息`);
  });

  setStatus(`共 ${data.length} 条消息`);
})();
