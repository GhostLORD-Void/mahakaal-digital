(() => {
  "use strict";
  const $ = (selector, root = document) => root.querySelector(selector);
  const output = $("#terminal-output");
  const form = $("#terminal-form");
  const input = $("#terminal-input");
  const print = (text, className = "") => {
    if (!output) return;
    const line = document.createElement("p");
    if (className) line.className = className;
    line.textContent = text;
    output.append(line);
    output.scrollTop = output.scrollHeight;
  };
  const commands = {
    help: () => ["AVAILABLE COMMANDS","help       show this command index","about      identity and philosophy","projects   featured open-source builds","skills     areas of exploration","github     open the public GitHub profile","clear      clear this terminal view"],
    about: () => ["GHOSTLORD VOID / MAHAKAAL × GHOSTLORD","Independent builder exploring AI, defensive security, automation and open source.","Build boldly. Stay grounded. Let the work speak."],
    projects: () => ["PROJECT INDEX","APEX Cyber Intelligence — defensive security research","Async CrawlForge — async data automation","UNIT-X2 Instagram MCP — read-only Graph API integration","REA Ω — evidence-led static analysis","Use the Project Command Center to open a repository."],
    skills: () => ["THE ARSENAL","Python · JavaScript · APIs · FastAPI · MCP","AI workflows · defensive analysis · automation · developer tooling"],
    github: () => ["OPENING github.com/GhostLORD-Void","https://github.com/GhostLORD-Void"]
  };
  const run = raw => {
    const command = raw.trim().toLowerCase().split(/\s+/)[0];
    if (!command) return;
    print("guest@ghostlord:~$ " + raw, "terminal-command");
    if (command === "clear") { output.replaceChildren(); return; }
    if (commands[command]) commands[command]().forEach(line => print(line));
    else print("Command not found: " + command + " — type help.", "terminal-error");
    if (command === "github") window.open("https://github.com/GhostLORD-Void", "_blank", "noopener,noreferrer");
  };
  if (form && input && output) {
    form.addEventListener("submit", event => {
      event.preventDefault();
      run(input.value);
      input.value = "";
    });
    document.querySelectorAll("[data-terminal-command]").forEach(button => button.addEventListener("click", () => run(button.dataset.terminalCommand || "")));
  }
  const filters = [...document.querySelectorAll("[data-project-filter]")];
  const cards = [...document.querySelectorAll("[data-project-category]")];
  filters.forEach(button => button.addEventListener("click", () => {
    const filter = button.dataset.projectFilter;
    filters.forEach(item => { const active = item === button; item.classList.toggle("is-active", active); item.setAttribute("aria-pressed", String(active)); });
    cards.forEach(card => { card.hidden = filter !== "all" && card.dataset.projectCategory !== filter; });
  }));
  const repoSync = $("[data-repo-sync]");
  if (repoSync) {
    fetch("https://api.github.com/users/GhostLORD-Void/repos?per_page=1&sort=updated", {headers:{Accept:"application/vnd.github+json"}})
      .then(response => { if (!response.ok) throw new Error("GitHub API " + response.status); return response.json(); })
      .then(repos => { if (repos.length) { const date = new Date(repos[0].updated_at); repoSync.textContent = "LATEST PUBLIC REPOSITORY UPDATE · " + date.toLocaleDateString(); } })
      .catch(() => { repoSync.textContent = "CURATED REPOSITORY INDEX · LIVE SYNC UNAVAILABLE"; });
  }
})();
