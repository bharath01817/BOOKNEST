// BookNest final features: membership card, renew, change PIN, backup and restore
const renderPrev = render;
render = function () {
  renderPrev();
  const u = me();
  if (!u) return;
  $("loginBtn").textContent = `Sign out (${u.id})`;
  if (page === "mine") {
    const open = db.loans.filter(l => l.user === u.name && !l.returned);
    $("panel").insertAdjacentHTML("afterbegin", `<div class="member"><small>BookNest member card</small>
        <h3>${esc(u.name)}</h3><p>${u.id}${u.dept ? " · " + esc(u.dept) : ""}</p></div>
      <div class="toolbar"><button data-f="pin">Change PIN</button></div>
      ${list("Renew a book (once, adds 7 days)", open.map(l => row(`${esc(l.title)}: due ${date(l.due)}`,
        `<button data-f="renew" data-id="${l.id}" ${l.renewed || l.due < Date.now() || queueFor(l.bookId).length ? "disabled" : ""}>${l.renewed ? "Renewed" : "Renew"}</button>`)))}`);
  }
  if (page === "admin") {
    $("panel").insertAdjacentHTML("beforeend", `<h3>Backup</h3><div class="toolbar">
      <button data-f="backup">Save a backup file</button><label>Restore: <input type="file" accept=".json" data-restore></label></div>`);
  }
};

document.addEventListener("click", e => {
  const el = e.target.closest("[data-f]");
  if (!el) return;
  const act = el.dataset.f;
  if (act === "renew") {
    const loan = db.loans.find(l => l.id === Number(el.dataset.id));
    loan.due += 7 * DAY;
    loan.renewed = true;
    save();
    say(`Renewed until ${date(loan.due)}.`);
  }
  if (act === "pin" || act === "reset") {
    const id = act === "pin" ? me().id : el.dataset.id;
    popup(`<h3>New PIN for ${id}</h3><input type="password" id="newPin" placeholder="4 digits" aria-label="New PIN">
      <button data-f="setPin" data-id="${id}">Save PIN</button>`);
  }
  if (act === "setPin") {
    const pin = $("newPin").value;
    if (!/^\d{4}$/.test(pin)) return say("The PIN must be 4 digits.");
    db.users.find(u => u.id === el.dataset.id).pin = pin;
    $("box").close();
    save();
    say("PIN changed.");
  }
  if (act === "backup") {
    const link = document.createElement("a");
    link.href = URL.createObjectURL(new Blob([JSON.stringify(db)], { type: "application/json" }));
    link.download = "booknest-backup.json";
    link.click();
  }
});

$("panel").addEventListener("change", async e => {
  if (!e.target.matches("[data-restore]")) return;
  try {
    const copy = JSON.parse(await e.target.files[0].text());
    if (!["books", "users", "loans", "queue", "favs", "reviews"].every(k => Array.isArray(copy[k]))) throw new Error();
    if (!confirm("Replace all current data with this backup?")) return;
    localStorage.setItem(KEY, JSON.stringify(copy));
    location.reload();
  } catch (x) {
    say("That is not a BookNest backup file.");
  }
});
save();

// Borrow and Return buttons on every book card
const renderCards = render;
render = function () {
  renderCards();
  if (page === "discover") return;
  document.querySelectorAll("#bookGrid .card").forEach(el => {
    const view = el.querySelector('[data-act="view"]');
    const b = book(Number(view.dataset.id));
    const loan = me() && has(b.id, db.me);
    view.insertAdjacentHTML("beforebegin", loan
      ? `<p><b>Due ${date(loan.due)}</b></p>${btn("return", loan.id, "Return")} `
      : `<button data-act="borrow" data-id="${b.id}" ${me() && !canBorrow(b, db.me) ? "disabled" : ""}>Borrow</button> `);
  });
};
render();
