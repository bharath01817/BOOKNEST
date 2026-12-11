// BookNest: data is saved in this browser (localStorage)
const KEY = "booknestV2", DAY = 86400000, FINE = 5, LIMIT = 3;
const $ = id => document.getElementById(id);
const esc = t => String(t).replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const makeBook = (id, title, author, genre, shelf, copies) => ({ id, title, author, genre, shelf, copies });

let db = {
  books: [
    makeBook(1, "The Silent Patient", "Alex Michaelides", "Thriller", "A1", 3),
    makeBook(2, "Atomic Habits", "James Clear", "Self-improvement", "B2", 2),
    makeBook(3, "The Alchemist", "Paulo Coelho", "Fiction", "A3", 4),
    makeBook(4, "Ikigai", "Hector Garcia", "Wellbeing", "C1", 1)
  ],
  users: [{ name: "admin", pin: "1234", admin: true }],
  loans: [], queue: [], favs: [], reviews: [], me: null
};
try { db = JSON.parse(localStorage.getItem(KEY)) || db; } catch (e) {}
// More books: [title, author, genre, shelf]
const more = [
  ["To Kill a Mockingbird","Harper Lee","Fiction","A4"], ["Pride and Prejudice","Jane Austen","Fiction","A5"],
  ["The Kite Runner","Khaled Hosseini","Fiction","A6"], ["1984","George Orwell","Fiction","A7"],
  ["Ponniyin Selvan","Kalki","Historical fiction","A8"], ["The Hobbit","J.R.R. Tolkien","Fantasy","D1"],
  ["The Name of the Wind","Patrick Rothfuss","Fantasy","D2"], ["Gone Girl","Gillian Flynn","Thriller","D3"],
  ["The Da Vinci Code","Dan Brown","Thriller","D4"], ["Deep Work","Cal Newport","Self-improvement","B3"],
  ["The 7 Habits of Highly Effective People","Stephen R. Covey","Self-improvement","B4"],
  ["The Psychology of Money","Morgan Housel","Finance","B5"], ["Rich Dad Poor Dad","Robert Kiyosaki","Finance","B6"],
  ["Sapiens","Yuval Noah Harari","History","C2"], ["A Brief History of Time","Stephen Hawking","Science","C3"],
  ["Wings of Fire","A.P.J. Abdul Kalam","Biography","C4"], ["The Diary of a Young Girl","Anne Frank","Biography","C5"],
  ["Let Us C","Yashavant Kanetkar","Technology","E1"], ["Python Crash Course","Eric Matthes","Technology","E2"],
  ["Clean Code","Robert C. Martin","Technology","E3"]
];
if (!db.seeded) {
  more.forEach(([title, author, genre, shelf], i) => {
    if (!db.books.some(b => b.title === title)) db.books.push(makeBook(100 + i, title, author, genre, shelf, 2));
  });
  db.seeded = true;
}
let page = "home", timer;

// ---------- helpers ----------
const me = () => db.users.find(u => u.name === db.me);
const book = id => db.books.find(b => b.id === id);
const out = id => db.loans.filter(l => l.bookId === id && !l.returned);
const free = b => b.copies - out(b.id).length;
const queueFor = id => db.queue.filter(q => q.bookId === id);
const has = (id, name) => out(id).find(l => l.user === name);
const date = t => new Date(t).toLocaleDateString("en-IN");
const fine = l => l.paid ? 0 : Math.max(0, Math.floor(((l.returned || Date.now()) - l.due) / DAY)) * FINE;
const borrowed = id => db.loans.filter(l => l.bookId === id).length;
const rating = id => {
  const r = db.reviews.filter(x => x.bookId === id);
  return r.length ? r.reduce((s, x) => s + x.stars, 0) / r.length : 0;
};
// A returned copy is held for the people who reserved first
const canBorrow = (b, name) => {
  const q = queueFor(b.id), pos = q.findIndex(x => x.user === name);
  return free(b) > (pos < 0 ? q.length : pos);
};
function say(text) {
  $("toast").textContent = text;
  $("toast").hidePopover();
  $("toast").showPopover();
  clearTimeout(timer);
  timer = setTimeout(() => $("toast").hidePopover(), 3000);
}
function save() {
  try { localStorage.setItem(KEY, JSON.stringify(db)); } catch (e) { say("Could not save."); }
  render();
}
function issue(id, name) {
  const b = book(id), mine = db.loans.filter(l => l.user === name);
  if (has(id, name)) return say("Already borrowed.");
  if (mine.filter(l => !l.returned).length >= LIMIT) return say(`Limit is ${LIMIT} books.`);
  if (mine.some(l => fine(l) > 0)) return say("Return overdue books and pay fines first.");
  if (!canBorrow(b, name)) return say("No copy available. Reserve it.");
  db.loans.push({ id: Date.now(), out: Date.now(), bookId: id, title: b.title, user: name, due: Date.now() + 14 * DAY });
  db.queue = db.queue.filter(q => !(q.bookId === id && q.user === name));
  say("Book issued for 14 days.");
}

// ---------- covers and the online catalogue (Open Library, free) ----------
const coverArt = b => `<div class="card-cover" style="background:${["#2f3e46", "#9a6a32", "#6e2f35", "#4f5d45"][(b.id || 0) % 4]}">${esc(b.title)}
  ${b.cover ? `<img src="https://covers.openlibrary.org/b/id/${Number(b.cover)}-M.jpg" alt="Cover of ${esc(b.title)}" loading="lazy" onerror="this.remove()">` : ""}</div>`;
const api = async params => {
  const res = await fetch("https://openlibrary.org/search.json?" + new URLSearchParams(params));
  if (!res.ok) throw new Error(res.status);
  return res.json();
};
let found = [], total = 0, next = 1, query = {}, busy = false, request = 0;
async function discover(more) {
  if (more && busy) return;
  if (!more) {
    const words = $("online").value.trim();
    query = { q: words || "subject:" + $("subject").value };
    found = []; total = 0; next = 1;
  }
  const mine = ++request;
  busy = true; render();
  try {
    const data = await api({ ...query, page: next, limit: 40, fields: "key,title,author_name,cover_i" });
    if (mine !== request) return; // a newer search has started
    found = found.concat(data.docs); total = data.numFound; next++;
  } catch (e) {
    if (mine === request) say("Could not reach Open Library. Check your internet and try again.");
  }
  if (mine === request) { busy = false; render(); }
}
function openOnline(i) {
  const d = found[i];
  let b = db.books.find(x => x.key === d.key || x.title.toLowerCase() === d.title.toLowerCase());
  if (!b) {
    b = { id: Date.now(), key: d.key, title: d.title, author: d.author_name?.[0] || "Unknown",
      genre: query.q.startsWith("subject:") ? $("subject").selectedOptions[0].text : "General",
      shelf: "Online", copies: 2, cover: d.cover_i };
    db.books.push(b);
    save();
  }
  details(b.id);
}
async function findCovers() { // fetch covers for the starter books, one at a time
  for (const b of db.books.filter(x => x.cover === undefined)) {
    try {
      const data = await api({ title: b.title, author: b.author, limit: 1, fields: "cover_i" });
      b.cover = data.docs[0]?.cover_i || 0;
      save();
    } catch (e) { return; }
    await new Promise(done => setTimeout(done, 1100));
  }
}
function exportCSV() {
  const safe = v => `"${String(v).replace(/^[=+\-@]/, "'$&").replace(/"/g, '""')}"`;
  const rows = [["Book", "Student", "Due", "Returned", "Fine"], ...db.loans.map(l => [l.title, l.user, date(l.due), l.returned ? date(l.returned) : "", fine(l)])];
  const link = document.createElement("a");
  link.href = URL.createObjectURL(new Blob([rows.map(r => r.map(safe).join(",")).join("\n")], { type: "text/csv" }));
  link.download = "booknest-report.csv";
  link.click();
}

// ---------- drawing the page ----------
const card = b => `<article class="card">
  ${coverArt(b)}
  <h3>${esc(b.title)}</h3><p>${esc(b.author)}</p>
  <p>${free(b)} of ${b.copies} available${rating(b.id) ? `, ★ ${rating(b.id).toFixed(1)}` : ""}</p>
  <button data-act="view" data-id="${b.id}">View details</button></article>`;
const btn = (act, id, label) => `<button data-act="${act}" data-id="${id}">${label}</button>`;
const list = (title, rows) => `<h3>${title}</h3>${rows.join("") || "<p>Nothing here yet.</p>"}`;
const row = (text, buttons = "") => `<div class="row"><span>${text}</span><span>${buttons}</span></div>`;
const stats = items => `<div class="stats">${items.map(([n, t]) => `<p><b>${n}</b>${t}</p>`).join("")}</div>`;

function render() {
  const user = me();
  if (page === "admin" && !user?.admin) page = "home";
  $("loginBtn").textContent = user ? `Sign out (${user.name})` : "Sign In";
  $("adminTab").hidden = !user?.admin;
  $("hero").hidden = page !== "home";
  $("toolbar").hidden = page !== "books";
  $("discoverBar").hidden = page !== "discover";
  document.querySelectorAll("[data-page]").forEach(e => e.classList.toggle("on", e.dataset.page === page));
  $("heading").textContent = { home: "Popular books", books: "Our collection", mine: "My library", admin: "Librarian desk", discover: "Discover millions of books" }[page];
  let books = [], html = "";

  if (page === "home") books = [...db.books].sort((a, b) => borrowed(b.id) - borrowed(a.id)).slice(0, 8);

  if (page === "books") {
    const chosen = $("genre").value, sort = $("sort").value, words = $("search").value.toLowerCase().trim();
    const genres = [...new Set(db.books.map(b => b.genre))];
    $("genre").innerHTML = `<option value="">All genres</option>` + genres.map(g => `<option>${esc(g)}</option>`).join("");
    $("genre").value = genres.includes(chosen) ? chosen : "";
    books = db.books.filter(b => `${b.title} ${b.author}`.toLowerCase().includes(words)
      && (!$("genre").value || b.genre === $("genre").value)
      && (sort !== "available" || free(b) > 0));
    books.sort((a, b) => sort === "popular" ? borrowed(b.id) - borrowed(a.id)
      : sort === "rating" ? rating(b.id) - rating(a.id) : a.title.localeCompare(b.title));
    if (!books.length) html = "<p>No books found.</p>";
  }

  if (page === "mine") {
    if (!user) html = "<p>Sign in to see your books.</p>";
    else {
      const loans = db.loans.filter(l => l.user === user.name);
      const done = loans.filter(l => l.returned);
      const count = {};
      loans.forEach(l => { const g = book(l.bookId)?.genre; if (g) count[g] = (count[g] || 0) + 1; });
      const top = Object.keys(count).sort((a, b) => count[b] - count[a])[0];
      html = stats([[done.length, "books returned"], [top ? esc(top) : "None", "favourite genre"], ["₹" + loans.reduce((s, l) => s + fine(l), 0), "fines due"]])
        + list("Borrowed now", loans.filter(l => !l.returned).map(l => row(`${esc(l.title)}: due ${date(l.due)}, fine ₹${fine(l)}`, btn("return", l.id, "Return"))))
        + list("Reservations", db.queue.filter(q => q.user === user.name).map(q => row(`${esc(book(q.bookId).title)}: ${canBorrow(book(q.bookId), user.name) ? "ready to borrow" : "waiting"}`, btn("view", q.bookId, "Open"))))
        + list("Favourites", db.favs.filter(f => f.user === user.name && book(f.bookId)).map(f => row(esc(book(f.bookId).title), btn("view", f.bookId, "Open"))))
        + list("Recommended for you", db.books.filter(b => b.genre === top && !loans.some(l => l.bookId === b.id)).map(b => row(esc(b.title), btn("view", b.id, "Open"))))
        + list("History", done.map(l => row(`${esc(l.title)}: returned ${date(l.returned)}${fine(l) ? `, fine ₹${fine(l)}` : ""}`)));
    }
  }

  if (page === "admin") {
    const open = db.loans.filter(l => !l.returned);
    const students = db.users.filter(u => !u.admin);
    html = stats([[db.books.length, "titles"], [db.books.reduce((s, b) => s + b.copies, 0), "copies"], [open.length, "issued"],
        [open.filter(l => fine(l) > 0).length, "overdue"], [students.length, "students"], ["₹" + db.loans.reduce((s, l) => s + fine(l), 0), "unpaid fines"]])
      + `<div class="toolbar">${btn("edit", 0, "Add book")}${btn("issueForm", 0, "Issue book")}${btn("export", 0, "Download report")}</div>`
      + list("Issued books and fines", db.loans.filter(l => !l.returned || fine(l)).map(l => row(
        `${esc(l.title)}, ${esc(l.user)}: ${l.returned ? "returned" : "due " + date(l.due)}, fine ₹${fine(l)}`,
        l.returned ? btn("paid", l.id, "Mark paid") : btn("return", l.id, "Return") + btn("late", l.id, "Test overdue"))))
      + list("Inventory", db.books.map(b => row(`${esc(b.title)}: shelf ${esc(b.shelf)}, ${free(b)}/${b.copies} free`, btn("edit", b.id, "Edit") + btn("delete", b.id, "Delete"))))
      + list("Students", students.map(u => row(`${u.id}: ${esc(u.name)}${u.dept ? ", " + esc(u.dept) : ""}`, `<button data-f="reset" data-id="${u.id}">Reset PIN</button>` + btn("removeUser", esc(u.name), "Remove"))));
  }

  $("bookGrid").innerHTML = books.map(card).join("");
  if (page === "discover") {
    $("bookGrid").innerHTML = found.map((d, i) => `<article class="card">${coverArt({ title: d.title, cover: d.cover_i, id: i })}
      <h3>${esc(d.title)}</h3><p>${esc(d.author_name?.[0] || "Unknown")}</p>${btn("online", i, "View details")}</article>`).join("");
    html = busy ? "<p>Loading books…</p>" : `<p>${total.toLocaleString("en-IN")} books found.</p>`
      + (found.length < total ? btn("more", 0, "Load more") : "");
  }
  $("panel").innerHTML = html;
}

// ---------- pop-up boxes ----------
function popup(html) {
  $("box").innerHTML = html + `<button type="button" data-act="close">Close</button>`;
  if (!$("box").open) $("box").showModal();
}
function details(id) {
  const b = book(id), u = db.me;
  const waiting = queueFor(id).some(q => q.user === u);
  const fav = db.favs.some(f => f.user === u && f.bookId === id);
  const read = db.loans.some(l => l.user === u && l.bookId === id);
  popup(`<div class="mini">${coverArt(b)}</div><h3>${esc(b.title)}</h3><p>${esc(b.author)}<br>${esc(b.genre)}, shelf ${esc(b.shelf)}<br>
    ${free(b)} of ${b.copies} available, ${queueFor(id).length} waiting</p>
    ${has(id, u) ? btn("return", has(id, u).id, "Return") : btn("borrow", id, "Borrow")}
    ${!has(id, u) && (waiting || !canBorrow(b, u)) ? btn("reserve", id, waiting ? "Cancel reservation" : "Reserve") : ""}
    ${btn("fav", id, fav ? "Remove favourite" : "Add favourite")}
    ${list("Reviews", db.reviews.filter(r => r.bookId === id).map(r => `<p>★ ${r.stars} ${esc(r.user)}: ${esc(r.text)}</p>`))}
    ${read ? `<form data-form="review" data-id="${id}"><select name="stars"><option>5</option><option>4</option><option>3</option><option>2</option><option>1</option></select>
      <textarea name="text" placeholder="Your review" required></textarea><button>Post review</button></form>` : ""}`);
}
const field = (name, label, value = "", type = "text") =>
  `<input name="${name}" type="${type}" placeholder="${label}" aria-label="${label}" value="${esc(value)}" ${type === "number" ? 'min="1"' : ""} required>`;
const loginForm = () => popup(`<h3>Sign in</h3>
  <form data-form="login">${field("uid", "Member ID, e.g. BN001")}${field("pin", "4-digit PIN", "", "password")}<button>Sign in</button></form>
  <h3>New student? Register</h3>
  <form data-form="register">${field("name", "Full name")}${field("dept", "Department, e.g. B.Tech IT")}${field("pin", "Choose a 4-digit PIN", "", "password")}<button>Create my ID</button></form>`);
// every account gets a member ID
const newId = () => "BN" + String(Math.max(0, ...db.users.filter(u => !u.admin && u.id).map(u => Number(u.id.slice(2)))) + 1).padStart(3, "0");
db.users.forEach(u => { if (!u.id) u.id = u.admin ? "LIB001" : newId(); });

// ---------- clicks ----------
document.addEventListener("click", e => {
  const el = e.target.closest("[data-page], [data-act]");
  if (!el) return;
  if (el.dataset.page) {
    page = el.dataset.page;
    return page === "discover" && !found.length ? discover() : render();
  }
  const act = el.dataset.act, id = Number(el.dataset.id), inBox = $("box").open;
  if (act === "close") return $("box").close();
  if (act === "online") return openOnline(id);
  if (act === "more") return discover(true);
  if (act === "export") return exportCSV();
  if (act === "theme") {
    const dark = document.body.classList.toggle("dark");
    try { localStorage.setItem("booknestDark", dark ? "1" : ""); } catch (x) {}
    return;
  }
  if (act === "view") return details(id);
  if (act === "login") {
    if (!db.me) return loginForm();
    db.me = null;
    return save();
  }
  if (!db.me) return loginForm();
  const loan = db.loans.find(l => l.id === id);
  let bookId = id;
  if (act === "borrow") issue(id, db.me);
  if (act === "return") { loan.returned = Date.now(); bookId = loan.bookId; say(`Returned "${loan.title}" on ${date(loan.returned)}. Fine: ₹${fine(loan)}.`); }
  if (act === "paid") loan.paid = true;
  if (act === "late") loan.due = Date.now() - 3 * DAY;
  if (act === "reserve" || act === "fav") {
    const key = act === "fav" ? "favs" : "queue";
    const i = db[key].findIndex(x => x.user === db.me && x.bookId === id);
    i < 0 ? db[key].push({ user: db.me, bookId: id }) : db[key].splice(i, 1);
  }
  if (act === "edit") {
    const b = book(id) || {};
    return popup(`<h3>${id ? "Edit" : "Add"} book</h3><form data-form="book" data-id="${id}">
      ${field("title", "Title", b.title)}${field("author", "Author", b.author)}${field("genre", "Genre", b.genre)}
      ${field("shelf", "Shelf", b.shelf)}${field("copies", "Copies", b.copies || 1, "number")}<button>Save</button></form>`);
  }
  if (act === "issueForm") {
    return popup(`<h3>Issue a book</h3><form data-form="issue">
      <select name="user">${db.users.filter(u => !u.admin).map(u => `<option value="${esc(u.name)}">${u.id}: ${esc(u.name)}</option>`).join("")}</select>
      <select name="bookId">${db.books.map(b => `<option value="${b.id}">${esc(b.title)}</option>`).join("")}</select>
      <button>Issue</button></form>`);
  }
  if (act === "delete") {
    if (out(id).length) return say("This book is still issued.");
    if (!confirm("Delete this book?")) return;
    db.books = db.books.filter(b => b.id !== id);
    ["queue", "favs", "reviews"].forEach(k => (db[k] = db[k].filter(x => x.bookId !== id)));
  }
  if (act === "removeUser") {
    const name = el.dataset.id;
    if (db.loans.some(l => l.user === name && (!l.returned || fine(l)))) return say("Student has books or fines.");
    if (!confirm("Remove this student?")) return;
    db.users = db.users.filter(u => u.name !== name);
    ["loans", "queue", "favs", "reviews"].forEach(k => (db[k] = db[k].filter(x => x.user !== name)));
  }
  save();
  if (inBox && book(bookId)) details(bookId);
});

// ---------- forms ----------
$("box").addEventListener("submit", e => {
  e.preventDefault();
  const form = e.target, id = Number(form.dataset.id), v = Object.fromEntries(new FormData(form));
  if (form.dataset.form === "login") {
    const user = db.users.find(u => u.id === v.uid.trim().toUpperCase());
    if (!user || user.pin !== v.pin) return say("Wrong member ID or PIN.");
    db.me = user.name;
    const late = db.loans.filter(l => l.user === user.name && !l.returned && l.due - Date.now() < 2 * DAY).length;
    if (late) say(`${late} book(s) are overdue or due within 2 days.`);
  }
  if (form.dataset.form === "register") {
    const name = v.name.trim();
    if (!name || !/^\d{4}$/.test(v.pin)) return say("Enter your name and a 4-digit PIN.");
    if (db.users.some(u => u.name.toLowerCase() === name.toLowerCase())) return say("That name is registered. Sign in or add an initial.");
    const user = { id: newId(), name, dept: v.dept.trim(), pin: v.pin };
    db.users.push(user);
    db.me = name;
    save();
    return popup(`<h3>Welcome, ${esc(name)}</h3><p>Your member ID is <b>${user.id}</b>. Use it with your PIN to sign in.</p>`);
  }
  if (form.dataset.form === "book") {
    const copies = Number(v.copies);
    if (id && copies < out(id).length) return say("Copies cannot be fewer than issued books.");
    if (id) Object.assign(book(id), v, { copies });
    else db.books.push({ ...v, id: Date.now(), copies });
  }
  if (form.dataset.form === "issue") {
    if (!v.user) return say("No students yet.");
    issue(Number(v.bookId), v.user);
  }
  if (form.dataset.form === "review") {
    db.reviews = db.reviews.filter(r => !(r.bookId === id && r.user === db.me));
    db.reviews.push({ bookId: id, user: db.me, stars: Number(v.stars), text: v.text });
    save();
    return details(id);
  }
  $("box").close();
  save();
});

$("discoverForm").addEventListener("submit", e => { e.preventDefault(); discover(); });
$("subject").addEventListener("change", () => { $("online").value = ""; discover(); });
try { document.body.classList.toggle("dark", !!localStorage.getItem("booknestDark")); } catch (e) {}
["search", "genre", "sort"].forEach(x => $(x).addEventListener("input", render));
render();
findCovers();
