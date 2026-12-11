// BookNest extras: more books, mood picker, surprise me, reading goal, badges, progress, shelf map
const SHELF = {
  "Fiction": "The Great Gatsby|F. Scott Fitzgerald;The Catcher in the Rye|J.D. Salinger;Little Women|Louisa May Alcott;Jane Eyre|Charlotte Bronte;The Book Thief|Markus Zusak;Life of Pi|Yann Martel;The God of Small Things|Arundhati Roy;Malgudi Days|R.K. Narayan;The Guide|R.K. Narayan;Train to Pakistan|Khushwant Singh",
  "Fantasy": "Harry Potter and the Philosopher's Stone|J.K. Rowling;A Game of Thrones|George R.R. Martin;The Fellowship of the Ring|J.R.R. Tolkien;Mistborn|Brandon Sanderson;The Lion, the Witch and the Wardrobe|C.S. Lewis;Percy Jackson and the Lightning Thief|Rick Riordan",
  "Science fiction": "Dune|Frank Herbert;Foundation|Isaac Asimov;The Martian|Andy Weir;Project Hail Mary|Andy Weir;Fahrenheit 451|Ray Bradbury;Ender's Game|Orson Scott Card",
  "Mystery": "And Then There Were None|Agatha Christie;Murder on the Orient Express|Agatha Christie;The Hound of the Baskervilles|Arthur Conan Doyle;The Girl with the Dragon Tattoo|Stieg Larsson;Rebecca|Daphne du Maurier",
  "Adventure": "Treasure Island|Robert Louis Stevenson;The Adventures of Tom Sawyer|Mark Twain;Around the World in Eighty Days|Jules Verne;The Call of the Wild|Jack London",
  "Self-improvement": "Think and Grow Rich|Napoleon Hill;Mindset|Carol S. Dweck;The Power of Habit|Charles Duhigg;Grit|Angela Duckworth;How to Win Friends and Influence People|Dale Carnegie",
  "Science": "Cosmos|Carl Sagan;The Selfish Gene|Richard Dawkins;The Origin of Species|Charles Darwin",
  "History": "The Discovery of India|Jawaharlal Nehru;Guns, Germs, and Steel|Jared Diamond",
  "Biography": "Steve Jobs|Walter Isaacson;The Story of My Experiments with Truth|Mahatma Gandhi;I Am Malala|Malala Yousafzai;Long Walk to Freedom|Nelson Mandela",
  "Technology": "The Pragmatic Programmer|Andrew Hunt;Code|Charles Petzold;The C Programming Language|Brian W. Kernighan;Head First Java|Kathy Sierra"
};
if (!db.seeded2) {
  let id = 200;
  Object.entries(SHELF).forEach(([genre, titles], rack) => titles.split(";").forEach((entry, i) => {
    const [title, author] = entry.split("|");
    if (!db.books.some(b => b.title === title)) db.books.push(makeBook(id++, title, author, genre, "ABCDE"[rack % 5] + (i % 8 + 1), 2));
  }));
  db.seeded2 = true;
}
db.progress ||= {}; db.goals ||= {};

const MOODS = {
  "Adventurous": ["Fantasy", "Adventure", "Science fiction"],
  "Curious": ["Science", "History", "Technology"],
  "Motivated": ["Self-improvement", "Finance", "Biography"],
  "On edge": ["Thriller", "Mystery"],
  "Calm": ["Fiction", "Wellbeing", "Historical fiction"]
};
let mood = "";
const bar = document.createElement("div");
bar.className = "toolbar";
$("bookGrid").before(bar);

const baseRender = render;
render = function () {
  baseRender();
  bar.hidden = page !== "home";
  bar.innerHTML = `<button data-x="surprise">Surprise me</button><span>or pick your mood:</span>`
    + Object.keys(MOODS).map(m => `<button data-x="mood" data-v="${m}" aria-pressed="${m === mood}">${m}</button>`).join("");
  if (page === "home" && mood) {
    $("heading").textContent = `Books for when you feel ${mood.toLowerCase()}`;
    $("bookGrid").innerHTML = db.books.filter(b => MOODS[mood].includes(b.genre)).slice(0, 12).map(card).join("");
  }
  if (page === "mine" && me()) $("panel").insertAdjacentHTML("afterbegin", journey(db.me));
};

function journey(name) {
  const loans = db.loans.filter(l => l.user === name), done = loans.filter(l => l.returned);
  const goal = db.goals[name] || 5;
  const badges = [
    ["First borrow", loans.length > 0],
    ["Bookworm: 3 returned", done.length >= 3],
    ["Critic: wrote a review", db.reviews.some(r => r.user === name)],
    ["Explorer: 3 genres", new Set(loans.map(l => book(l.bookId)?.genre)).size >= 3],
    ["Always on time", done.length > 0 && loans.every(l => (l.returned || Date.now()) <= l.due)]
  ];
  return `<h3>Reading goal: ${done.length} of ${goal} books</h3>
    <progress max="${goal}" value="${done.length}"></progress>
    <label> Change goal <input type="number" min="1" max="100" value="${goal}" data-goal></label>
    <h3>Badges</h3><p>${badges.map(([text, won]) => `<span class="badge ${won ? "won" : ""}">${won ? "★" : "☆"} ${text}</span>`).join("")}</p>
    <h3>Reading progress</h3>` + (loans.filter(l => !l.returned).map(l => {
      const value = db.progress[name + l.bookId] || 0;
      return `<div class="row"><span>${esc(l.title)}</span><label><input type="range" step="5" value="${value}" data-progress="${l.bookId}" aria-label="Progress"> <b>${value}%</b></label></div>`;
    }).join("") || "<p>Borrow a book to track it.</p>");
}
$("panel").addEventListener("change", e => {
  const t = e.target;
  if (t.dataset.progress) db.progress[db.me + t.dataset.progress] = Number(t.value);
  else if (t.matches("[data-goal]")) db.goals[db.me] = Math.max(1, Number(t.value) || 5);
  else return;
  save();
});

bar.addEventListener("click", e => {
  const el = e.target.closest("[data-x]");
  if (!el) return;
  if (el.dataset.x === "mood") {
    mood = mood === el.dataset.v ? "" : el.dataset.v;
    return render();
  }
  const pool = db.books.filter(b => free(b) > 0);
  if (!pool.length) return say("No books are available.");
  let turns = 0;
  el.disabled = true;
  const spin = setInterval(() => {
    const pick = pool[Math.floor(Math.random() * pool.length)];
    el.textContent = pick.title;
    if (++turns === 14) { clearInterval(spin); details(pick.id); render(); }
  }, 90);
});

// Shelf map inside the book pop-up
const baseDetails = details;
details = function (id) {
  baseDetails(id);
  const spot = book(id).shelf.toUpperCase();
  const cells = [..."ABCDE"].flatMap(r => [1, 2, 3, 4, 5, 6, 7, 8].map(n => `<i class="${r + n === spot ? "here" : ""}">${r}${n}</i>`));
  $("box").querySelector("h3 + p").insertAdjacentHTML("afterend",
    cells.some(c => c.includes("here")) ? `<p>Find it on the shelf map:</p><div class="map">${cells.join("")}</div>` : "");
};

render();
