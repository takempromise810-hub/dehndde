const SAMPLE_QUESTIONS = [
  {
    id: "q1",
    course: "Database Systems",
    question: "Which normal form eliminates transitive dependencies from a relational table?",
    options: ["First Normal Form (1NF)", "Second Normal Form (2NF)", "Third Normal Form (3NF)", "Domain-Key Normal Form"],
    answerIndex: 2,
    explanation: "3NF requires the table to be in 2NF and have all non-key attributes depend directly on the primary key, not on other non-key attributes."
  },
  {
    id: "q2",
    course: "Networking",
    question: "Which OSI layer is primarily responsible for logical routing of packets between networks?",
    options: ["Data Link Layer (Layer 2)", "Network Layer (Layer 3)", "Transport Layer (Layer 4)", "Session Layer (Layer 5)"],
    answerIndex: 1,
    explanation: "Layer 3 (Network Layer) handles logical addressing (such as IP) and packet routing across different networks."
  },
  {
    id: "q3",
    course: "Software Engineering",
    question: "What is the main goal of unit testing during software development?",
    options: [
      "Test the full system with live end-users",
      "Verify individual functions or modules in isolation",
      "Measure server hardware power consumption",
      "Deploy code directly to production"
    ],
    answerIndex: 1,
    explanation: "Unit tests isolate small units of code (like functions or components) to catch logic bugs early."
  }
];

let questions = [...SAMPLE_QUESTIONS];
let filteredQuestions = [...questions];
let currentIndex = 0;
let score = 0;
let answeredCurrent = false;
let bookmarks = JSON.parse(localStorage.getItem("dehndde_bookmarks") || "[]");

const courseSelect = document.getElementById("course-select");
const qCourse = document.getElementById("q-course");
const qCounter = document.getElementById("q-counter");
const qText = document.getElementById("q-text");
const optionsList = document.getElementById("options-list");
const explanationBox = document.getElementById("explanation-box");
const nextBtn = document.getElementById("next-btn");
const bookmarkBtn = document.getElementById("bookmark-btn");
const scorePill = document.getElementById("score-pill");
const bookmarksList = document.getElementById("bookmarks-list");

function populateCourses() {
  const courses = [...new Set(questions.map((q) => q.course))];
  courseSelect.innerHTML = `<option value="all">All Subjects</option>`;
  courses.forEach((c) => {
    const opt = document.createElement("option");
    opt.value = c;
    opt.textContent = c;
    courseSelect.appendChild(opt);
  });
}

function renderQuestion() {
  answeredCurrent = false;
  explanationBox.classList.add("hidden");
  explanationBox.textContent = "";

  if (!filteredQuestions.length) {
    qText.textContent = "No questions found for this subject.";
    optionsList.innerHTML = "";
    return;
  }

  const q = filteredQuestions[currentIndex];
  qCourse.textContent = q.course;
  qCounter.textContent = `${currentIndex + 1} / ${filteredQuestions.length}`;
  qText.textContent = q.question;
  bookmarkBtn.textContent = bookmarks.includes(q.id) ? "Bookmarked" : "Bookmark";

  optionsList.innerHTML = "";
  q.options.forEach((optText, idx) => {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "option-btn";
    btn.textContent = optText;
    btn.addEventListener("click", () => handleAnswer(idx, btn, q));
    optionsList.appendChild(btn);
  });
}

function handleAnswer(selectedIdx, clickedBtn, q) {
  if (answeredCurrent) return;
  answeredCurrent = true;

  const allOptionBtns = optionsList.querySelectorAll(".option-btn");
  allOptionBtns.forEach((btn, idx) => {
    btn.disabled = true;
    if (idx === q.answerIndex) {
      btn.classList.add("correct");
    }
  });

  if (selectedIdx === q.answerIndex) {
    score += 1;
    scorePill.textContent = `Score: ${score}`;
  } else {
    clickedBtn.classList.add("wrong");
  }

  explanationBox.textContent = q.explanation || "No explanation provided.";
  explanationBox.classList.remove("hidden");
}

function renderBookmarks() {
  const saved = questions.filter((q) => bookmarks.includes(q.id));
  if (!saved.length) {
    bookmarksList.innerHTML = `<div class="card"><p class="muted">No bookmarked questions yet. Tap "Bookmark" on any question while practicing.</p></div>`;
    return;
  }

  bookmarksList.innerHTML = saved
    .map(
      (q) => `
      <article class="card">
        <span class="chip">${q.course}</span>
        <h3 class="q-text" style="margin-top:10px;">${q.question}</h3>
        <p class="muted"><strong>Answer:</strong> ${q.options[q.answerIndex]}</p>
        <p class="muted">${q.explanation}</p>
      </article>
    `
    )
    .join("");
}

courseSelect.addEventListener("change", () => {
  const val = courseSelect.value;
  filteredQuestions = val === "all" ? [...questions] : questions.filter((q) => q.course === val);
  currentIndex = 0;
  renderQuestion();
});

nextBtn.addEventListener("click", () => {
  if (!filteredQuestions.length) return;
  currentIndex = (currentIndex + 1) % filteredQuestions.length;
  renderQuestion();
});

bookmarkBtn.addEventListener("click", () => {
  const q = filteredQuestions[currentIndex];
  if (!q) return;
  if (bookmarks.includes(q.id)) {
    bookmarks = bookmarks.filter((id) => id !== q.id);
  } else {
    bookmarks.push(q.id);
  }
  localStorage.setItem("dehndde_bookmarks", JSON.stringify(bookmarks));
  bookmarkBtn.textContent = bookmarks.includes(q.id) ? "Bookmarked" : "Bookmark";
  renderBookmarks();
});

document.querySelectorAll(".nav-btn").forEach((btn) => {
  btn.addEventListener("click", () => {
    document.querySelectorAll(".nav-btn").forEach((b) => b.classList.remove("active"));
    document.querySelectorAll(".tab-panel").forEach((p) => p.classList.remove("active"));
    btn.classList.add("active");
    document.getElementById(`tab-${btn.dataset.tab}`).classList.add("active");
    if (btn.dataset.tab === "bookmarks") renderBookmarks();
  });
});

populateCourses();
renderQuestion();
renderBookmarks();