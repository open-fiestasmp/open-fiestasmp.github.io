(function () {
  "use strict";

  var apiMeta = document.querySelector('meta[name="fiestasmp-stats-api"]');
  var apiBase = apiMeta ? apiMeta.content.trim().replace(/\/+$/, "") : "";
  var status = document.getElementById("stats-status");
  var state = { period: "all", board: "playtime", summaryLoaded: false };
  var periodWords = { all: "all time", month: "this month", week: "this week", today: "today" };
  var boardLabels = {
    playtime: "Playtime",
    player_kills: "Player kills",
    mob_kills: "Mob kills",
    deaths: "Deaths",
    blocks_mined: "Blocks mined",
    blocks_placed: "Blocks placed"
  };

  function setStatus(message, error) {
    if (!status) return;
    status.textContent = message;
    status.classList.toggle("stats-error", Boolean(error));
  }

  function setNotice(title, copy) {
    var heading = document.getElementById("stats-notice-title");
    var description = document.getElementById("stats-notice-copy");
    if (heading) heading.textContent = title;
    if (description) description.textContent = copy;
  }

  function enableControls(enabled) {
    document.querySelectorAll("#stats-app button, #stats-app input").forEach(function (control) {
      control.disabled = !enabled;
    });
  }

  function number(value) {
    if (value === null || typeof value === "undefined") return "Unavailable";
    return typeof value === "number" && Number.isFinite(value)
      ? new Intl.NumberFormat().format(value)
      : "—";
  }

  function duration(seconds) {
    if (seconds === null || typeof seconds === "undefined") return "Unavailable";
    if (typeof seconds !== "number" || !Number.isFinite(seconds) || seconds < 0) return "—";
    var totalHours = Math.floor(seconds / 3600);
    var days = Math.floor(totalHours / 24);
    var hours = totalHours % 24;
    var minutes = Math.floor((seconds % 3600) / 60);
    if (days) return days + "d " + hours + "h";
    if (totalHours) return totalHours + "h " + minutes + "m";
    return minutes + "m";
  }

  function api(path, params) {
    var url = new URL(path, apiBase);
    Object.keys(params || {}).forEach(function (key) {
      url.searchParams.set(key, params[key]);
    });
    var controller = typeof AbortController === "function" ? new AbortController() : null;
    var timeout = controller ? window.setTimeout(function () { controller.abort(); }, 8000) : null;
    return fetch(url.toString(), {
      method: "GET",
      mode: "cors",
      credentials: "omit",
      cache: "no-store",
      headers: { Accept: "application/json" },
      signal: controller ? controller.signal : undefined
    }).then(function (response) {
      if (!response.ok) {
        return response.json().catch(function () { return {}; }).then(function (body) {
          var error = new Error(body && body.message ? String(body.message) : "Stats request failed");
          error.status = response.status;
          error.body = body;
          throw error;
        });
      }
      return response.json();
    }).finally(function () {
      if (timeout) window.clearTimeout(timeout);
    });
  }

  function setText(selector, value) {
    var element = document.querySelector(selector);
    if (element) element.textContent = value;
  }

  function formatDate(value) {
    if (!value) return "";
    var date = new Date(value);
    if (Number.isNaN(date.getTime())) return "";
    return new Intl.DateTimeFormat("en-IN", {
      year: "numeric",
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
      timeZone: "Asia/Kolkata",
      timeZoneName: "short"
    }).format(date);
  }

  function renderSummary(data) {
    var players = data.players || {};
    var peak = data.peakOnline || {};
    var totals = data.totals || {};
    var values = {
      online: number((data.online || {}).count),
      playersTotal: number(players.total),
      playersActive: number(players.active),
      peakOnline: number(peak.count),
      playtime: duration(totals.playtimeSeconds),
      playerKills: number(totals.playerKills),
      mobKills: number(totals.mobKills),
      deaths: number(totals.deaths),
      blocksMined: number(totals.blocksMined),
      blocksPlaced: number(totals.blocksPlaced)
    };
    Object.keys(values).forEach(function (key) {
      setText('[data-metric="' + key + '"]', values[key]);
    });
    setText('[data-metric-label="peakOnline"]', peak.at ? "Peak online · " + formatDate(peak.at) : "Peak online");
    setText("#stats-updated", "Last checked: " + (formatDate(data.generatedAt) || "time unavailable"));
    var deathCausesAvailable = Array.isArray(data.deathCauses);
    var mobStatsAvailable = Array.isArray(data.topMobs);
    renderBars("#death-bars", data.deathCauses, deathCausesAvailable ? "No death records for " + periodWords[state.period] + "." : "Death breakdown is not available.");
    renderBars("#mob-bars", data.topMobs, mobStatsAvailable ? "No mob records for " + periodWords[state.period] + "." : "Mob breakdown is not available.");
    setText("#death-note", deathCausesAvailable ? (data.deathCauses.length ? "Most common recorded causes" : "No records for this period.") : "No verified breakdown available.");
    setText("#mob-note", mobStatsAvailable ? (data.topMobs.length ? "Most frequently recorded mobs" : "No records for this period.") : "No verified breakdown available.");
    renderCoverage(data.coverage);
    state.summaryLoaded = true;
  }

  function renderCoverage(coverage) {
    var summary = document.getElementById("stats-coverage-summary");
    var notes = document.getElementById("stats-coverage-notes");
    if (!summary || !notes) return;
    notes.replaceChildren();
    if (!coverage || typeof coverage !== "object") {
      summary.textContent = "Coverage details are unavailable.";
      return;
    }
    var message = coverage.complete === true ? "The source reports complete coverage" : "The source reports incomplete coverage";
    var from = formatDate(coverage.from);
    var through = formatDate(coverage.through);
    if (from && through) message += " from " + from + " through " + through;
    else if (from) message += " from " + from;
    else if (through) message += " through " + through;
    summary.textContent = message + ".";
    if (Array.isArray(coverage.notes) && coverage.notes.length) {
      coverage.notes.forEach(function (note) {
        var item = document.createElement("li");
        item.textContent = String(note);
        notes.appendChild(item);
      });
    } else {
      var item = document.createElement("li");
      item.textContent = "No additional coverage notes were provided.";
      notes.appendChild(item);
    }
  }

  function renderBars(selector, items, emptyText) {
    var container = document.querySelector(selector);
    if (!container) return;
    container.replaceChildren();
    if (!Array.isArray(items) || !items.length) {
      var empty = document.createElement("p");
      empty.className = "stats-empty";
      empty.textContent = emptyText;
      container.appendChild(empty);
      return;
    }
    var max = Math.max.apply(null, items.map(function (item) { return Number(item.count) || 0; })) || 1;
    items.slice(0, 6).forEach(function (item) {
      var row = document.createElement("div");
      row.className = "stats-bar-row";
      var fill = document.createElement("span");
      fill.className = "stats-bar-fill";
      fill.style.width = Math.max(0, Math.min(100, (Number(item.count) / max) * 100)) + "%";
      fill.setAttribute("aria-hidden", "true");
      var label = document.createElement("span");
      label.className = "stats-bar-label";
      label.textContent = String(item.label || "Unknown");
      var count = document.createElement("span");
      count.className = "stats-bar-value";
      count.textContent = number(item.count);
      row.append(fill, label, count);
      container.appendChild(row);
    });
  }

  function formatBoardValue(board, value) {
    return board === "playtime" ? duration(value) : number(value);
  }

  function lookup(name) {
    var input = document.getElementById("player-name");
    var result = document.getElementById("player-result");
    var cleanName = (name || "").trim();
    if (!cleanName || cleanName.length > 16) {
      result.textContent = "Enter a player name up to 16 characters long.";
      return Promise.resolve();
    }
    result.textContent = "Looking up " + cleanName + "…";
    return api("/api/stats/v1/player", { name: cleanName, period: state.period }).then(function (player) {
      result.replaceChildren();
      var title = document.createElement("h3");
      title.className = "stats-player-card-title";
      title.textContent = player.name || cleanName;
      var grid = document.createElement("div");
      grid.className = "stats-player-grid";
      var stats = player.stats || {};
      [
        ["Playtime", duration(stats.playtimeSeconds)],
        ["Player kills", number(stats.playerKills)],
        ["Mob kills", number(stats.mobKills)],
        ["Deaths", number(stats.deaths)],
        ["Blocks mined", number(stats.blocksMined)],
        ["Blocks placed", number(stats.blocksPlaced)]
      ].forEach(function (pair) {
        var item = document.createElement("div");
        item.className = "stats-player-item";
        var value = document.createElement("strong");
        value.textContent = pair[1];
        var label = document.createElement("span");
        label.textContent = pair[0];
        item.append(value, label);
        grid.appendChild(item);
      });
      result.append(title, grid);
      var when = formatDate(player.generatedAt);
      if (when) result.setAttribute("aria-label", "Stats for " + (player.name || cleanName) + ", checked " + when);
    }).catch(function (error) {
      result.textContent = error && error.body && error.body.message
        ? String(error.body.message)
        : "Could not load public stats for that name right now.";
    });
  }

  function loadBoard() {
    var list = document.getElementById("leaderboard");
    setText("#leaderboard-note", "Loading " + boardLabels[state.board].toLowerCase() + "…");
    return api("/api/stats/v1/leaderboard", { board: state.board, period: state.period, limit: 10 }).then(function (data) {
      list.replaceChildren();
      var rows = Array.isArray(data.rows) ? data.rows : [];
      if (data.available === false) {
        var unavailable = document.createElement("li");
        unavailable.className = "stats-empty";
        unavailable.textContent = "No retained game-wide leaderboard data is available.";
        list.appendChild(unavailable);
        setText("#leaderboard-note", "Leaderboard data unavailable.");
        return;
      }
      if (!rows.length) {
        var empty = document.createElement("li");
        empty.className = "stats-empty";
        empty.textContent = "No leaderboard entries were returned for this period.";
        list.appendChild(empty);
      }
      rows.slice(0, 10).forEach(function (row, index) {
        var item = document.createElement("li");
        var rank = document.createElement("span");
        rank.className = "stats-rank";
        rank.textContent = "#" + (Number(row.rank) || index + 1);
        var name = document.createElement("button");
        name.type = "button";
        name.className = "stats-player-link";
        name.textContent = String(row.name || "Player");
        name.setAttribute("aria-label", "Look up " + name.textContent);
        name.addEventListener("click", function () { lookup(name.textContent); });
        var value = document.createElement("span");
        value.className = "stats-board-value";
        value.textContent = formatBoardValue(state.board, row.value);
        item.append(rank, name, value);
        list.appendChild(item);
      });
      setText("#leaderboard-note", data.generatedAt ? "Updated " + formatDate(data.generatedAt) : "Updated from recorded stats");
    }).catch(function () {
      list.replaceChildren();
      var empty = document.createElement("li");
      empty.className = "stats-empty";
      empty.textContent = "Could not load this leaderboard right now.";
      list.appendChild(empty);
      setText("#leaderboard-note", "Stats service unavailable.");
    });
  }

  function loadSummary() {
    return api("/api/stats/v1/summary", { period: state.period }).then(function (data) {
      renderSummary(data);
      setNotice("Live count is available", "The API is connected. Unsupported historical stats remain marked unavailable, and the live count excludes the queue waiting room.");
      setStatus("Stats API connected. The displayed online count is from the live main-server status.", false);
    }).catch(function () {
      if (state.summaryLoaded) {
        setNotice("Stats service temporarily unavailable", "Any values shown are from the last successful check; the online count may be stale.");
        setStatus("Stats service unavailable. Values shown are from the last successful check.", true);
      } else {
        setNotice("Stats service unavailable", "The stats API could not be reached. No values are being shown.");
        setStatus("The stats service could not be reached. No values are being shown.", true);
      }
    });
  }

  function refresh() {
    Promise.all([loadSummary(), loadBoard()]);
  }

  if (!apiBase) {
    setNotice("Stats are not live yet", "The stats API is not connected. No sample or unverified figures are shown.");
    setStatus("The stats API is not live yet. No values or player records are being shown.", false);
    enableControls(false);
    return;
  }

  if (!/^https:\/\//i.test(apiBase)) {
    setNotice("Stats service configuration is unavailable", "No stats are being shown until a valid HTTPS API address is configured.");
    setStatus("The stats API configuration is not valid.", true);
    enableControls(false);
    return;
  }

  enableControls(true);
  document.querySelectorAll("[data-period]").forEach(function (button) {
    button.addEventListener("click", function () {
      state.period = button.dataset.period;
      document.querySelectorAll("[data-period]").forEach(function (other) {
        other.setAttribute("aria-pressed", String(other === button));
      });
      refresh();
    });
  });
  document.querySelectorAll("[data-board]").forEach(function (button) {
    button.addEventListener("click", function () {
      state.board = button.dataset.board;
      document.querySelectorAll("[data-board]").forEach(function (other) {
        other.setAttribute("aria-pressed", String(other === button));
      });
      loadBoard();
    });
  });
  document.getElementById("player-lookup").addEventListener("submit", function (event) {
    event.preventDefault();
    lookup(document.getElementById("player-name").value);
  });
  refresh();
  window.setInterval(loadSummary, 60000);
})();
