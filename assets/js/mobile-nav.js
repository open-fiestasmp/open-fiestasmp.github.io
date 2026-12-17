/**
 * FiestaSMP - Lightweight UI Scripts (Mobile Navigation, Copy IP, Back to Top, Live Server Stats)
 * Optimized for low memory and smooth performance on low-end hardware.
 */
(function() {
  function init() {
    // 1. Mobile Navigation Toggle
    var msToggle = document.querySelector(".ms-mobile-toggle");
    var msNavbar = document.querySelector(".ms-navbar");
    if (msToggle && msNavbar) {
      if (!msNavbar.id) msNavbar.id = "site-navigation";
      msToggle.setAttribute("aria-controls", msNavbar.id);
      msToggle.setAttribute("aria-expanded", "false");
      function setMenuOpen(open) {
        msNavbar.classList.toggle("open", open);
        msToggle.setAttribute("aria-expanded", String(open));
      }
      msToggle.addEventListener("click", function(e) {
        e.preventDefault();
        e.stopPropagation();
        setMenuOpen(!msNavbar.classList.contains("open"));
      });
      document.addEventListener("click", function(e) {
        if (!msNavbar.contains(e.target) && !msToggle.contains(e.target)) setMenuOpen(false);
      });
      document.addEventListener("keydown", function(e) {
        if (e.key === "Escape" && msNavbar.classList.contains("open")) {
          setMenuOpen(false);
          msToggle.focus();
        }
      });
      var navLinks = msNavbar.querySelectorAll("a");
      for (var i = 0; i < navLinks.length; i++) {
        navLinks[i].addEventListener("click", function() { setMenuOpen(false); });
      }
    }

    var toastTimeout = null;
    function showToast(msg) {
      var toast = document.querySelector(".fiesta-toast");
      if (!toast) {
        toast = document.createElement("div");
        toast.className = "fiesta-toast";
        toast.setAttribute("role", "status");
        toast.setAttribute("aria-live", "polite");
        document.body.appendChild(toast);
      }
      toast.textContent = msg;
      toast.classList.add("show");
      if (toastTimeout) clearTimeout(toastTimeout);
      toastTimeout = setTimeout(function() {
        toast.classList.remove("show");
      }, 2500);
    }

    function copyAddress(value) {
      function fallback() {
        var field = document.createElement("textarea");
        var previous = document.activeElement;
        field.value = value;
        field.setAttribute("readonly", "");
        field.style.position = "fixed";
        field.style.opacity = "0";
        document.body.appendChild(field);
        field.select();
        var copied = false;
        try {
          copied = document.execCommand("copy");
        } catch (_) {
          copied = false;
        } finally {
          document.body.removeChild(field);
          if (previous && previous.focus) previous.focus({ preventScroll: true });
        }
        if (!copied) throw new Error("Copy unavailable");
      }
      if (navigator.clipboard && navigator.clipboard.writeText) {
        return navigator.clipboard.writeText(value).catch(fallback);
      }
      return Promise.resolve().then(fallback);
    }

    var copyButtons = document.querySelectorAll(".copyable-ip");
    for (var j = 0; j < copyButtons.length; j++) {
      (function(btn) {
        btn.addEventListener("click", function(e) {
          e.preventDefault();
          var address = btn.getAttribute("data-ip") || btn.textContent.trim();
          var port = btn.getAttribute("data-port");
          var span = btn.querySelector("span");
          var original = span ? span.textContent : null;
          copyAddress(address).then(function() {
            showToast("Address copied: " + address + (port ? ". Enter port " + port + " separately." : "."));
            if (span) span.textContent = "Copied!";
            btn.classList.add("copied");
            setTimeout(function() {
              if (span && original) span.textContent = original;
              btn.classList.remove("copied");
            }, 2000);
          }).catch(function() {
            showToast("Could not copy. Select and copy the address shown on the page.");
          });
        });
      })(copyButtons[j]);
    }

    var btt = document.querySelector(".back-to-top");
    if (!btt) {
      btt = document.createElement("button");
      btt.className = "back-to-top";
      btt.setAttribute("type", "button");
      btt.setAttribute("aria-label", "Back to top");
      btt.setAttribute("title", "Back to top");
      btt.innerHTML = '<svg viewBox="0 0 24 24" focusable="false" width="18" height="18" fill="currentColor"><path d="M12 4l-8 8h5v8h6v-8h5z"/></svg>';
      document.body.appendChild(btt);
    }

    btt.addEventListener("click", function() {
      window.scrollTo(0, 0);
    });

    var footer = document.querySelector(".ms-footer-bottom");
    if (footer && !footer.querySelector(".footer-back-to-top")) {
      var footerTop = document.createElement("a");
      footerTop.className = "footer-back-to-top";
      footerTop.href = "#top";
      footerTop.textContent = "Back to top ↑";
      footer.appendChild(footerTop);
    }

    var isTicking = false;
    var isVisible = false;
    window.addEventListener("scroll", function() {
      if (!isTicking) {
        window.requestAnimationFrame(function() {
          var shouldBeVisible = (window.pageYOffset || document.documentElement.scrollTop || document.body.scrollTop || 0) > 280;
          if (shouldBeVisible !== isVisible) {
            isVisible = shouldBeVisible;
            if (isVisible) {
              btt.classList.add("visible");
            } else {
              btt.classList.remove("visible");
            }
          }
          isTicking = false;
        });
        isTicking = true;
      }
    }, { passive: true });

    // 4. Live Minecraft Server Status, MOTD, Player Count & User Latency (Ping)
    var liveMonitor = document.getElementById("live-server-monitor");
    if (liveMonitor) {
      var statusDot = document.getElementById("status-dot");
      var statusState = document.getElementById("status-state");
      var livePlayers = document.getElementById("live-players");
      var livePing = document.getElementById("live-ping");
      var liveMotd = document.getElementById("live-motd");
      var wireStatus = document.getElementById("wire-status-text");

      var tStart = performance.now();

      function applyStatus(data, ms) {
        if (livePing) {
          livePing.textContent = "Status check: " + ms + " ms";
        }

        if (data && data.online) {
          if (statusDot) statusDot.className = "ms-status-indicator online";
          if (statusState) statusState.textContent = "Server Online";

          var on = (data.players && typeof data.players.online === "number") ? data.players.online : "--";

          if (livePlayers) {
            livePlayers.textContent = on;
          }

          if (wireStatus) {
            wireStatus.innerHTML = "Server is online (" + on + " active players, " + ms + "ms status check) &bull; Java &amp; Bedrock: fiesta.debarkak.xyz &bull; Any type of accounts are welcome";
          }

          if (liveMotd) {
            if (data.motd && data.motd.html) {
              liveMotd.innerHTML = data.motd.html;
            } else if (data.motd && data.motd.clean) {
              var clean = Array.isArray(data.motd.clean) ? data.motd.clean.join("\n") : data.motd.clean;
              liveMotd.textContent = clean;
            }
          }
        } else {
          if (statusDot) statusDot.className = "ms-status-indicator offline";
          if (statusState) statusState.textContent = "Offline";
          if (livePlayers) livePlayers.textContent = "--";
          if (liveMotd) liveMotd.textContent = "Server is currently offline or unreachable.";
        }
      }

      // 4.5s AbortController timeout so 2G/3G connections do not hang sockets
      var primaryController = (typeof AbortController !== "undefined") ? new AbortController() : null;
      var primaryTimer = primaryController ? setTimeout(function() { primaryController.abort(); }, 4500) : null;

      // Query primary fast status API
      fetch("https://api.mcstatus.io/v2/status/java/fiesta.debarkak.xyz", {
        cache: "no-cache",
        signal: primaryController ? primaryController.signal : undefined
      })
        .then(function(res) {
          if (primaryTimer) clearTimeout(primaryTimer);
          if (!res.ok) throw new Error("HTTP " + res.status);
          return res.json();
        })
        .then(function(data) {
          var latency = Math.round(performance.now() - tStart);
          applyStatus(data, latency);
        })
        .catch(function() {
          if (primaryTimer) clearTimeout(primaryTimer);
          // If on slow connection or save-data, do not retry secondary API to preserve bandwidth
          var conn = navigator.connection || navigator.mozConnection || navigator.webkitConnection;
          if (conn && (conn.saveData || conn.effectiveType === "2g")) {
            if (livePing) livePing.textContent = "Status check: --";
            if (statusDot) statusDot.className = "ms-status-indicator";
            if (statusState) statusState.textContent = "Status unavailable";
            if (livePlayers) livePlayers.textContent = "--";
            if (liveMotd) liveMotd.textContent = "Could not check server status.";
            return;
          }

          // Fallback to secondary status API with 4s timeout
          var fbStart = performance.now();
          var fbController = (typeof AbortController !== "undefined") ? new AbortController() : null;
          var fbTimer = fbController ? setTimeout(function() { fbController.abort(); }, 4000) : null;

          fetch("https://api.mcsrvstat.us/3/fiesta.debarkak.xyz", {
            signal: fbController ? fbController.signal : undefined
          })
            .then(function(res) {
              if (fbTimer) clearTimeout(fbTimer);
              if (!res.ok) throw new Error("HTTP " + res.status);
              return res.json();
            })
            .then(function(data) {
              var latency = Math.round(performance.now() - fbStart);
              applyStatus(data, latency);
            })
            .catch(function() {
              if (fbTimer) clearTimeout(fbTimer);
              if (livePing) livePing.textContent = "Status check: --";
              if (statusDot) statusDot.className = "ms-status-indicator";
              if (statusState) statusState.textContent = "Status unavailable";
              if (livePlayers) livePlayers.textContent = "--";
              if (liveMotd) liveMotd.textContent = "Could not check server status.";
            });
        });
    }

    // 5. Register the freshness-checking service worker and check for updates.
    if ("serviceWorker" in navigator) {
      window.addEventListener("load", function() {
        navigator.serviceWorker.register("/sw.js?v=20261218-1", { updateViaCache: "none" })
          .then(function(registration) { return registration.update(); })
          .catch(function() {});
      });
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
