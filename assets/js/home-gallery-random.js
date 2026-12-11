document.addEventListener("DOMContentLoaded", function () {
  var gallery = document.querySelector(".home-gallery-preview-grid");
  if (!gallery) return;

  fetch("gallery.html", { cache: "no-store" })
    .then(function (response) {
      if (!response.ok) throw new Error("Gallery request failed");
      return response.text();
    })
    .then(function (html) {
      var page = new DOMParser().parseFromString(html, "text/html");
      var newest = Array.from(page.querySelectorAll('.gallery-card[data-date="December 12, 2026"]'));
      if (!newest.length) return;

      for (var i = newest.length - 1; i > 0; i--) {
        var j = Math.floor(Math.random() * (i + 1));
        var swap = newest[i];
        newest[i] = newest[j];
        newest[j] = swap;
      }

      gallery.replaceChildren();
      newest.slice(0, 4).forEach(function (card) {
        var preview = document.createElement("article");
        preview.className = "ms-photo-card home-gallery-card";
        preview.tabIndex = 0;
        preview.setAttribute("role", "link");
        preview.setAttribute("aria-label", card.getAttribute("aria-label") || "Recent FiestaSMP screenshot");
        preview.innerHTML = card.innerHTML;
        preview.addEventListener("click", function () { window.location.href = "gallery.html"; });
        preview.addEventListener("keydown", function (event) {
          if (event.key === "Enter" || event.key === " ") {
            event.preventDefault();
            window.location.href = "gallery.html";
          }
        });
        gallery.appendChild(preview);
      });
    })
    .catch(function () {
      // Keep the newest static fallback cards visible if the gallery cannot be fetched.
    });
});
