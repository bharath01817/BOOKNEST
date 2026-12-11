// BookNest showcase: 3D carousel, live counters, book of the day, walk-in shelf, top readers, flying books
(function () {
  const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const wow = document.createElement("div");
  $("hero").after(wow);
  let counted = false;
  const colours = ["#6e2f35", "#2f3e46", "#9a6a32", "#4f5d45", "#4a3558"];
  const open = (b, cls, inner, style = "") => `<button class="${cls}" data-act="view" data-id="${b.id}" style="${style}" aria-label="${esc(b.title)}">${inner}</button>`;

  function show() {
    const today = db.books[Math.floor(Date.now() / DAY) % db.books.length];
    const ring = [...db.books].sort((a, b) => borrowed(b.id) - borrowed(a.id) || (b.cover || 0) - (a.cover || 0)).slice(0, 10);
    const readers = db.users.filter(u => !u.admin)
      .map(u => ({ name: u.name, n: db.loans.filter(l => l.user === u.name).length }))
      .filter(r => r.n).sort((a, b) => b.n - a.n).slice(0, 3);
    const counts = [[db.books.length, "books"], [new Set(db.books.map(b => b.genre)).size, "categories"],
      [db.users.filter(u => !u.admin).length, "members"], [db.loans.filter(l => !l.returned).length, "borrowed now"]];

    wow.innerHTML = `
      <section class="stage"><h2>Turning right now</h2><div class="ring-wrap"><div class="ring">
        ${ring.map((b, i) => open(b, "face", coverArt(b), `--a:${i * 36}deg`)).join("")}</div></div></section>
      <section class="counters">${counts.map(([n, t]) => `<p><b data-count="${n}">${counted || calm ? n : 0}</b>${t}</p>`).join("")}</section>
      <section class="today"><div class="today-cover">${coverArt(today)}</div><div>
        <h2>Book of the day</h2><h3>${esc(today.title)}</h3><p>${esc(today.author)}, ${esc(today.genre)}</p>
        <p>${esc(typeof summary === "function" ? summary(today.title) : "")}</p>${open(today, "explore-btn", "Read more")}</div></section>
      <section class="walk"><h2>Walk the shelves</h2><div class="spines">
        ${db.books.slice(0, 40).map((b, i) => open(b, "spine", `<span>${esc(b.title)}</span>`, `background:${colours[i % 5]};height:${170 + (i * 37) % 60}px`)).join("")}</div></section>
      <section class="podium"><h2>Top readers</h2><div>${readers.length
        ? readers.map((r, i) => `<p class="step s${i + 1}"><b>${i + 1}</b>${esc(r.name)}<small>${r.n} borrowed</small></p>`).join("")
        : "<p>Borrow a book to claim the first place.</p>"}</div></section>`;
  }

  // counters roll up the first time they come into view
  function roll() {
    const box = wow.querySelector(".counters");
    if (counted || calm || !box) return;
    new IntersectionObserver((entries, watcher) => {
      if (!entries[0].isIntersecting) return;
      watcher.disconnect();
      counted = true;
      const start = performance.now();
      const tick = now => {
        const p = Math.min(1, (now - start) / 1400);
        wow.querySelectorAll("[data-count]").forEach(el => (el.textContent = Math.round(el.dataset.count * (1 - (1 - p) ** 3))));
        if (p < 1) requestAnimationFrame(tick);
      };
      requestAnimationFrame(tick);
    }).observe(box);
  }

  const renderShow = render;
  render = function () {
    renderShow();
    wow.hidden = page !== "home";
    if (!wow.hidden) { show(); roll(); }
  };

  // a borrowed book flies into My Library
  document.addEventListener("click", e => {
    const el = e.target.closest('[data-act="borrow"]');
    if (!el || calm || !db.me) return;
    const id = Number(el.dataset.id);
    if (has(id, db.me)) return;
    const from = el.getBoundingClientRect();
    setTimeout(() => {
      if (!has(id, db.me) || $("box").open) return;
      const to = document.querySelector('.nav-links [data-page="mine"]').getBoundingClientRect();
      const fly = document.createElement("div");
      fly.className = "fly";
      fly.innerHTML = coverArt(book(id));
      fly.style.left = from.left + "px";
      fly.style.top = from.top - 100 + "px";
      document.body.appendChild(fly);
      const x = to.left - from.left, y = to.top - from.top + 100;
      fly.animate([
        { transform: "none" },
        { transform: `translate(${x / 2}px, ${y / 2 - 140}px) rotate(180deg) scale(1.2)`, offset: .5 },
        { transform: `translate(${x}px, ${y}px) rotate(360deg) scale(.1)` }
      ], { duration: 1000, easing: "ease-in-out" }).onfinish = () => {
        fly.remove();
        document.querySelector('.nav-links [data-page="mine"]').animate([{ scale: 1 }, { scale: 1.35 }, { scale: 1 }], { duration: 400 });
      };
    });
  }, true);
  render();
})();
