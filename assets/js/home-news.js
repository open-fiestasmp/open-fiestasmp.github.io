/* Keep the homepage's static news cards in step with the news index. */
(function() {
  var grid = document.querySelector(".ms-home-news-grid");
  if (!grid || !window.fetch || !window.DOMParser) return;

  function element(tag, className, text) {
    var node = document.createElement(tag);
    if (className) node.className = className;
    if (text) node.textContent = text;
    return node;
  }

  function newsCard(source) {
    var title = source.querySelector(".ms-news-card-title a");
    var date = source.querySelector(".ms-news-card-date");
    var summary = source.querySelector(".ms-news-card-summary");
    var author = source.querySelector(".ms-news-card-author");
    if (!title || !date || !summary || !author) return null;
    var url = new URL(title.getAttribute("href"), location.origin);
    if (url.origin !== location.origin || url.pathname.indexOf("/news/") !== 0) return null;

    var card = element("article", "ms-home-news-card");
    var body = element("div", "ms-home-news-card-body");
    var heading = element("h3", "ms-home-news-card-title");
    var titleLink = element("a", "", title.textContent.trim());
    titleLink.href = url.pathname;
    heading.appendChild(titleLink);
    body.appendChild(element("div", "ms-home-news-date", date.textContent.trim()));
    body.appendChild(heading);
    body.appendChild(element("p", "ms-home-news-card-desc", summary.textContent.trim()));
    var footer = element("div", "ms-home-news-footer");
    footer.appendChild(element("span", "ms-home-news-byline", author.textContent.trim()));
    var read = element("a", "ms-home-news-read-link", "Read ›");
    read.href = url.pathname;
    footer.appendChild(read);
    body.appendChild(footer);
    card.appendChild(body);
    return card;
  }

  fetch("/news/", { cache: "no-cache" }).then(function(response) {
    if (!response.ok) throw new Error("News unavailable");
    return response.text();
  }).then(function(html) {
    var page = new DOMParser().parseFromString(html, "text/html");
    var sources = Array.prototype.slice.call(page.querySelectorAll(".ms-news-card"), 0, 3);
    var cards = sources.map(newsCard);
    if (cards.length !== 3 || cards.some(function(card) { return !card; })) return;
    grid.replaceChildren.apply(grid, cards);
  }).catch(function() {
    // The server-rendered cards remain available if the feed cannot be read.
  });
})();
