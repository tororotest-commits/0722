const FILTERS = ["All", "P0", "P1", "P2", "Camera", "Battery", "Connectivity", "Foldable UX", "UI", "Performance"];
let triagedIssues = [];
let activeFilter = "All";

async function requestJson(url, options) {
  const response = await fetch(url, options);
  if (!response.ok) throw new Error("Request failed: " + response.status);
  return response.json();
}

function escapeHtml(value) {
  return String(value == null ? "" : value).replace(/&/g, "&amp;").replace(/</g, "&lt;")
    .replace(/>/g, "&gt;").replace(/\"/g, "&quot;").replace(/'/g, "&#39;");
}

function renderFilters() {
  const bar = document.getElementById("filter-bar");
  bar.innerHTML = FILTERS.map((filter) => '<button type="button" class="filter-button' +
    (filter === activeFilter ? " is-active" : "") + '" data-filter="' + escapeHtml(filter) + '">' +
    escapeHtml(filter) + "</button>").join("");
  bar.querySelectorAll(".filter-button").forEach((button) => button.addEventListener("click", () => {
    activeFilter = button.dataset.filter;
    renderFilters();
    renderBoard();
  }));
}

function renderSummary() {
  const counts = { P0: 0, P1: 0, P2: 0, review: 0 };
  triagedIssues.forEach(({ result }) => {
    counts[result.priority] += 1;
    if (result.ownerReview) counts.review += 1;
  });
  document.getElementById("summary-p0").textContent = counts.P0;
  document.getElementById("summary-p1").textContent = counts.P1;
  document.getElementById("summary-p2").textContent = counts.P2;
  document.getElementById("summary-review").textContent = counts.review;
}

function issueMatchesFilter(item) {
  return activeFilter === "All" || item.result.priority === activeFilter || item.issue.area === activeFilter;
}

function renderBoard() {
  const board = document.getElementById("issue-board");
  const visible = triagedIssues.filter(issueMatchesFilter);
  if (!visible.length) {
    board.innerHTML = '<p class="placeholder">No issues match this filter.</p>';
    return;
  }
  board.innerHTML = visible.map(({ issue, result }) => {
    const tests = (result.requiredTests || []).map(escapeHtml).join(", ");
    return '<article class="card ' + (result.priority === "P0" ? "card-p0" : "") + '">' +
      '<div class="card-header"><span class="priority priority-' + escapeHtml(result.priority) + '">' + escapeHtml(result.priority) +
      '</span><span class="area">' + escapeHtml(issue.area) + '</span></div>' +
      '<h2>' + escapeHtml(issue.title) + '</h2><p class="card-meta">' + escapeHtml(issue.id) + " · " + escapeHtml(issue.device) +
      '</p><dl class="card-details"><div><dt>Severity</dt><dd>' + escapeHtml(issue.severity) + '</dd></div><div><dt>Repro</dt><dd>' +
      escapeHtml(issue.reproRate) + '%</dd></div><div><dt>Impact</dt><dd>' + escapeHtml(issue.impactScope) +
      '</dd></div></dl><p class="tests"><strong>Tests</strong> ' + tests + '</p><p class="owner"><strong>Owner</strong> ' +
      escapeHtml(result.owner) + (result.ownerReview ? ' <span class="review-badge">Review required</span>' : "") +
      '</p></article>';
  }).join("");
}

async function triageIssue(issue) {
  return requestJson("/api/triage", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(issue),
  });
}

async function loadIssues() {
  const issues = await requestJson("/api/issues");
  triagedIssues = await Promise.all(issues.map(async (issue) => ({ issue, result: await triageIssue(issue) })));
  renderSummary();
  renderFilters();
  renderBoard();
}

loadIssues().catch((error) => {
  console.error("[app]", error);
  const panel = document.getElementById("error-panel");
  if (panel) panel.textContent = "Unable to load issue triage results. Check that the server is running.";
});
