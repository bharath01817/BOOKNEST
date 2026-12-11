// BookNest library: more categories, summaries and new animations
const NEW = `#Classics
Great Expectations|Charles Dickens|An orphan comes into money and learns what truly makes a person good.
Moby-Dick|Herman Melville|A captain's obsession with a white whale drives his crew into danger.
War and Peace|Leo Tolstoy|Russian families face love and loss during the Napoleonic wars.
Crime and Punishment|Fyodor Dostoevsky|A poor student commits murder and is hunted by his own conscience.
Wuthering Heights|Emily Bronte|A fierce love turns into revenge across two generations on the moors.
Frankenstein|Mary Shelley|A scientist creates a living being and then abandons it.
#Horror
Dracula|Bram Stoker|A group of friends tries to stop a vampire who has come to England.
The Shining|Stephen King|A family minding an empty hotel for the winter finds it is haunted.
Coraline|Neil Gaiman|A girl discovers a copy of her home where something sinister waits.
#Romance
Emma|Jane Austen|A confident young woman's matchmaking goes wrong and teaches her about herself.
The Notebook|Nicholas Sparks|An old man reads aloud the story of a lasting love.
Me Before You|Jojo Moyes|A cheerful carer and a paralysed man change each other's lives.
The Fault in Our Stars|John Green|Two teenagers with cancer fall in love and ask what a short life means.
#Philosophy
Meditations|Marcus Aurelius|A Roman emperor's private notes on staying calm and doing right.
The Republic|Plato|Socrates and friends debate what justice and a good state look like.
Man's Search for Meaning|Viktor E. Frankl|A camp survivor explains how purpose helps people endure suffering.
#Business
Zero to One|Peter Thiel|Argues that great companies create something new instead of copying.
The Lean Startup|Eric Ries|Build small, test with real users and improve quickly.
Good to Great|Jim Collins|Studies what helped some ordinary companies become outstanding.
#Psychology
Thinking, Fast and Slow|Daniel Kahneman|How quick instinct and slow reasoning shape our decisions.
Quiet|Susan Cain|Shows the strengths of introverts in a world that rewards talking.
Emotional Intelligence|Daniel Goleman|Why understanding and managing feelings matters in life and work.
#Children
Charlotte's Web|E.B. White|A clever spider works to save her friend, a young pig.
Matilda|Roald Dahl|A brilliant girl stands up to cruel adults with an unusual gift.
The Little Prince|Antoine de Saint-Exupery|A pilot meets a boy from a tiny planet who sees what adults miss.
Alice's Adventures in Wonderland|Lewis Carroll|A girl follows a rabbit into a world where logic turns upside down.
#Poetry
Gitanjali|Rabindranath Tagore|Devotional poems about the soul, nature and the divine.
The Prophet|Kahlil Gibran|A departing sage reflects on love, work, children and freedom.
Milk and Honey|Rupi Kaur|Short poems on pain, love, loss and healing.
#Tamil literature
Sivagamiyin Sabadham|Kalki|A dancer's vow is set against the war between Pallavas and Chalukyas.
Parthiban Kanavu|Kalki|A son works to fulfil his father's dream of a free Chola kingdom.
Thirukkural|Thiruvalluvar|Timeless couplets on virtue, wealth and love.
Silappathikaram|Ilango Adigal|Kannagi demands justice after her husband is wrongly executed.`;

const ABOUT = {};
`The Silent Patient|A woman stops speaking after a killing, and a therapist tries to learn why.
Atomic Habits|Small daily changes, repeated, build good habits and break bad ones.
The Alchemist|A shepherd travels in search of treasure and learns to follow his dream.
Ikigai|Looks at Japanese ideas about purpose and long, contented living.
To Kill a Mockingbird|A girl watches her father defend a Black man unjustly accused in the American South.
Pride and Prejudice|Elizabeth Bennet and Mr Darcy overcome first impressions.
The Kite Runner|A man returns to Afghanistan to make up for betraying a childhood friend.
1984|One man tries to think freely under a government that watches everything.
Ponniyin Selvan|Intrigue surrounds the Chola throne and the young prince Arulmozhi Varman.
The Hobbit|Bilbo joins dwarves on a quest to win back treasure from a dragon.
The Name of the Wind|A legendary wizard tells the true story of his youth.
Gone Girl|A wife vanishes and suspicion falls on her husband.
The Da Vinci Code|A scholar follows clues in art to uncover a hidden religious secret.
Deep Work|How focused, distraction-free effort produces better results.
The 7 Habits of Highly Effective People|Seven principles for managing yourself and working with others.
The Psychology of Money|How behaviour, more than knowledge, decides what we do with money.
Rich Dad Poor Dad|Contrasts two attitudes to earning, saving and owning assets.
Sapiens|A sweeping history of how humans came to dominate the planet.
A Brief History of Time|Explains the universe, black holes and time for general readers.
Wings of Fire|Kalam's life from Rameswaram to India's space and missile programmes.
The Diary of a Young Girl|A Jewish girl records life in hiding during the Second World War.
Let Us C|A beginner's guide to programming in C with many examples.
Python Crash Course|Learn Python basics and then build small projects.
Clean Code|Practical advice for writing code that others can read and maintain.
The Great Gatsby|A rich man's longing for a lost love exposes the emptiness of the Jazz Age.
The Catcher in the Rye|A troubled teenager wanders New York after leaving school.
Little Women|Four sisters grow up with different dreams during hard times.
Jane Eyre|A governess seeks love without giving up her self-respect.
The Book Thief|A girl in Nazi Germany finds comfort in stolen books.
Life of Pi|A boy survives at sea in a lifeboat with a tiger.
The God of Small Things|Twins in Kerala live with a childhood tragedy shaped by caste and family rules.
Malgudi Days|Short stories about everyday people in a fictional South Indian town.
The Guide|A tour guide's twisting life leads him to be taken for a holy man.
Train to Pakistan|A border village is torn apart during Partition.
Harry Potter and the Philosopher's Stone|A boy learns he is a wizard and starts at a school of magic.
A Game of Thrones|Noble families struggle for a throne while an old danger stirs.
The Fellowship of the Ring|Frodo sets out with companions to destroy a powerful ring.
Mistborn|A street thief joins a plan to overthrow an immortal ruler.
The Lion, the Witch and the Wardrobe|Four children enter Narnia through a wardrobe.
Percy Jackson and the Lightning Thief|A boy discovers he is a son of Poseidon and must stop a war of gods.
Dune|A young heir fights for survival on a desert planet that holds a priceless spice.
Foundation|Scientists try to shorten a coming dark age of a galactic empire.
The Martian|A stranded astronaut uses science to stay alive on Mars.
Project Hail Mary|A lone astronaut wakes with no memory and must save the Sun.
Fahrenheit 451|A fireman who burns books begins to question why.
Ender's Game|A gifted child is trained through games to command a war.
And Then There Were None|Ten strangers on an island are killed one by one.
Murder on the Orient Express|Poirot investigates a killing on a snowbound train.
The Hound of the Baskervilles|Sherlock Holmes looks into a family curse and a monstrous dog.
The Girl with the Dragon Tattoo|A journalist and a hacker reopen an old disappearance.
Rebecca|A new bride lives in the shadow of her husband's first wife.
Treasure Island|A boy sails for buried gold among pirates.
The Adventures of Tom Sawyer|A mischievous boy finds trouble and adventure by the Mississippi.
Around the World in Eighty Days|Phileas Fogg bets he can circle the globe in time.
The Call of the Wild|A pet dog is taken to the Yukon and rediscovers his wild nature.
Think and Grow Rich|Lessons on goals and persistence drawn from successful people.
Mindset|Believing abilities can grow changes how we learn.
The Power of Habit|How habits form and how they can be changed.
Grit|Why passion and perseverance matter as much as talent.
How to Win Friends and Influence People|Advice on listening, appreciation and dealing with people.
Cosmos|A tour of the universe and the story of scientific discovery.
The Selfish Gene|Explains evolution from the point of view of genes.
The Origin of Species|Darwin sets out the theory of natural selection.
The Discovery of India|Nehru reflects on India's history and culture, written in prison.
Guns, Germs, and Steel|Argues that geography shaped which societies gained power.
Steve Jobs|A life of Apple's co-founder, his gifts and his flaws.
The Story of My Experiments with Truth|Gandhi recounts his early life and moral struggles.
I Am Malala|A girl's fight for education and her survival after being shot.
Long Walk to Freedom|Mandela's journey from village life through prison to leadership.
The Pragmatic Programmer|Habits and techniques for becoming a better developer.
Code|Shows how computers work, starting from simple signals.
The C Programming Language|The classic compact guide to C by its early authors.
Head First Java|A visual, puzzle-filled introduction to Java.`.split("\n").forEach(line => {
  const [title, text] = line.split("|");
  ABOUT[title] = text;
});

let nextId = 400, genre = "";
NEW.split("\n").forEach(line => {
  if (line[0] === "#") return (genre = line.slice(1));
  const [title, author, text] = line.split("|");
  ABOUT[title] = text;
  if (!db.seeded3 && !db.books.some(b => b.title === title)) {
    db.books.push(makeBook(nextId, title, author, genre, "ABCDE"[nextId % 5] + (nextId % 8 + 1), 2));
  }
  nextId++;
});
db.seeded3 = true;
MOODS.Calm.push("Poetry", "Philosophy", "Children");
MOODS["On edge"].push("Horror");

const summary = title => ABOUT[title] || "No summary available.";
const still = matchMedia("(prefers-reduced-motion: reduce)").matches;

// A page with the summary swings over the cover on hover
const renderBefore = render;
render = function () {
  renderBefore();
  document.querySelectorAll("#bookGrid .card").forEach(el => {
    const text = ABOUT[el.querySelector("h3").textContent];
    if (text) el.querySelector(".card-cover").insertAdjacentHTML("beforeend", `<span class="blurb">${esc(text)}</span>`);
  });
};
const detailsBefore = details;
details = function (id) {
  detailsBefore(id);
  $("box").querySelector("h3 + p").insertAdjacentHTML("afterend", `<p class="about-book">${esc(summary(book(id).title))}</p>`);
};

// A paper page sweeps across when you change tabs
document.addEventListener("click", e => {
  const tab = e.target.closest("[data-page]");
  if (!tab || still) return;
  const sheet = document.createElement("div");
  sheet.className = "turn";
  document.body.appendChild(sheet);
  sheet.animate([
    { transform: "perspective(1600px) rotateY(0deg)", opacity: 1 },
    { transform: "perspective(1600px) rotateY(-110deg)", opacity: .2 }
  ], { duration: 800, easing: "cubic-bezier(.6,0,.25,1)" }).onfinish = () => sheet.remove();
});
render();
