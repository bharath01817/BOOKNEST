// BookNest: tidy layout for My Library and borrowed books. Load this file LAST.
const renderPlain = render;
render = function () {
  renderPlain();
  const user = me();
  if (page !== "mine" || !user) return;
  const panel = $("panel"), tiles = {};
  const make = (name, html = "") => Object.assign(document.createElement("section"), { className: name, innerHTML: html });
  const member = panel.querySelector(".member"), stats = panel.querySelector(".stats");

  // put each heading and its rows into its own box
  let tile = null;
  [...panel.children].forEach(el => {
    if (el.tagName === "H3") {
      tile = make("tile");
      tiles[el.textContent.split(":")[0].split(" (")[0]] = tile;
    }
    if (el.matches(".member, .stats, .toolbar")) tile = null;
    if (tile) tile.appendChild(el);
  });

  const loans = db.loans.filter(l => l.user === user.name && !l.returned);
  const slips = loans.map(l => {
    const b = book(l.bookId);
    const left = Math.ceil((l.due - Date.now()) / DAY);
    const blocked = l.renewed || left <= 0 || queueFor(l.bookId).length;
    return `<article class="slip ${left <= 0 ? "late" : ""}">
      <div class="mini">${coverArt(b)}</div>
      <div><h3>${esc(l.title)}</h3><p>${esc(b.author)}</p>
        <p>Due ${date(l.due)}. <b>${left > 0 ? left + " days left" : "Overdue, fine ₹" + fine(l)}</b></p>
        <progress max="14" value="${Math.max(0, Math.min(14, 14 - left))}" aria-label="Loan time used"></progress>
        <p>${btn("return", l.id, "Return")} <button data-f="renew" data-id="${l.id}" ${blocked ? "disabled" : ""}>${l.renewed ? "Renewed" : "Renew"}</button></p>
      </div></article>`;
  }).join("");

  const head = make("lib-head");
  member.insertAdjacentHTML("beforeend", `<button data-f="pin">Change PIN</button>`);
  head.append(member, stats);
  const borrowed = make("borrowed", `<h3>Borrowed books (${loans.length} of ${LIMIT})</h3>
    <div class="slips">${slips || '<p>Nothing borrowed yet. <button data-page="books">Browse books</button></p>'}</div>`);
  const grid = make("tiles");
  ["Reading goal", "Reading progress", "Badges", "Reservations", "Favourites", "Recommended for you", "History"]
    .forEach(name => tiles[name] && grid.appendChild(tiles[name]));
  panel.replaceChildren(head, borrowed, grid);
};
render();
