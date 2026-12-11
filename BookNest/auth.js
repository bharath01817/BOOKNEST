// BookNest login and ID creation. Load this file LAST.
(function () {
  const nextId = () => "BN" + String(Math.max(0, ...db.users.map(u => Number((u.id || "").replace(/^BN/, "")) || 0)) + 1).padStart(3, "0");

  // make sure the librarian exists and every account has an ID
  if (!db.users.some(u => u.admin)) db.users.push({ name: "admin", pin: "1234", admin: true });
  db.users.forEach(u => { if (!u.id) u.id = u.admin ? "LIB001" : nextId(); });

  const box = document.createElement("dialog");
  box.id = "authBox";
  document.body.appendChild(box);

  function open(message = "") {
    box.innerHTML = `
      <h3>Sign in</h3>
      <form id="signInForm">
        <input name="uid" placeholder="Member ID or name" aria-label="Member ID or name" required>
        <input name="pin" type="password" placeholder="4-digit PIN" aria-label="PIN" required>
        <button>Sign in</button>
      </form>
      <h3 style="margin-top:22px">New here? Create your ID</h3>
      <form id="registerForm">
        <input name="name" placeholder="Full name" aria-label="Full name" required>
        <input name="dept" placeholder="Department" aria-label="Department" required>
        <input name="pin" type="password" placeholder="Choose a 4-digit PIN" aria-label="New PIN" required>
        <button>Create ID</button>
      </form>
      <p role="alert" id="authError"><b>${message}</b></p>
      <button type="button" data-close>Close</button>`;
    if (!box.open) box.showModal();
  }
  const fail = text => (box.querySelector("#authError").innerHTML = `<b>${text}</b>`);

  box.addEventListener("click", e => { if (e.target.matches("[data-close]")) box.close(); });
  box.addEventListener("submit", e => {
    e.preventDefault();
    const v = Object.fromEntries(new FormData(e.target));
    if (!/^\d{4}$/.test(v.pin)) return fail("The PIN must be exactly 4 digits.");

    if (e.target.id === "signInForm") {
      const typed = v.uid.trim().toLowerCase();
      const user = db.users.find(u => u.id.toLowerCase() === typed || u.name.toLowerCase() === typed);
      if (!user) return fail("No account found. Create your ID below.");
      if (user.pin !== v.pin) return fail("Wrong PIN.");
      db.me = user.name;
      box.close();
      save();
      return say(`Signed in as ${user.id}.`);
    }

    const name = v.name.trim();
    if (!name) return fail("Enter your name.");
    if (db.users.some(u => u.name.toLowerCase() === name.toLowerCase())) return fail("That name already has an ID. Sign in above.");
    const user = { id: nextId(), name, dept: v.dept.trim(), pin: v.pin };
    db.users.push(user);
    db.me = name;
    save();
    box.innerHTML = `<h3>Welcome</h3><p>Your member ID is <b>${user.id}</b>. Write it down. You are now signed in.</p>
      <button type="button" data-close>Continue</button>`;
  });

  // when signed out, send every sign-in request to this box
  document.addEventListener("click", e => {
    const el = e.target.closest("[data-act]");
    if (!el || db.me || !["login", "borrow", "return", "reserve", "fav"].includes(el.dataset.act)) return;
    e.stopPropagation();
    if (document.getElementById("box").open) document.getElementById("box").close();
    open();
  }, true);

  save();
})();
