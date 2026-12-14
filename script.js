const STORAGE_KEY = "codealpha_flashcards_v1";

const DEFAULT_CARDS = [
  {
    id: "card-1",
    category: "HTML & CSS",
    question: "What does the CSS `box-sizing: border-box` property do?",
    answer: "It includes padding and border inside an element's specified width and height."
  },
  {
    id: "card-2",
    category: "JavaScript",
    question: "What is the difference between `let` and `const` in JavaScript?",
    answer: "`let` allows reassignment of the variable, while `const` creates a binding that cannot be reassigned."
  },
  {
    id: "card-3",
    category: "JavaScript",
    question: "What does `Array.prototype.map()` return?",
    answer: "A new array populated with the results of calling a provided function on every element in the array."
  },
  {
    id: "card-4",
    category: "Web APIs",
    question: "Where does `localStorage` store data, and how long does it persist?",
    answer: "It stores key-value pairs in the user's browser and persists even after the browser is closed."
  },
  {
    id: "card-5",
    category: "HTML & CSS",
    question: "Which HTML tag is used to create a hyperlink?",
    answer: "The `<a>` (anchor) tag with the `href` attribute."
  },
  {
    id: "card-6",
    category: "Computer Science",
    question: "What is the time complexity of binary search on a sorted array?",
    answer: "O(log n), because the search space is halved on each step."
  }
];

const state = {
  cards: [],
  selectedCategory: "All",
  currentIndex: 0,
  isFlipped: false,
  editingId: null
};

const els = {
  categorySelect: document.getElementById("categorySelect"),
  cardCounter: document.getElementById("cardCounter"),
  progressFill: document.getElementById("progressFill"),
  emptyState: document.getElementById("emptyState"),
  flashcardContainer: document.getElementById("flashcardContainer"),
  flashcard: document.getElementById("flashcard"),
  cardCategoryFront: document.getElementById("cardCategoryFront"),
  cardCategoryBack: document.getElementById("cardCategoryBack"),
  questionText: document.getElementById("questionText"),
  answerText: document.getElementById("answerText"),
  controlsRow: document.getElementById("controlsRow"),
  manageRow: document.getElementById("manageRow"),
  prevBtn: document.getElementById("prevBtn"),
  nextBtn: document.getElementById("nextBtn"),
  toggleAnswerBtn: document.getElementById("toggleAnswerBtn"),
  addCardBtn: document.getElementById("addCardBtn"),
  emptyAddBtn: document.getElementById("emptyAddBtn"),
  editCardBtn: document.getElementById("editCardBtn"),
  deleteCardBtn: document.getElementById("deleteCardBtn"),
  shuffleBtn: document.getElementById("shuffleBtn"),
  cardModal: document.getElementById("cardModal"),
  modalTitle: document.getElementById("modalTitle"),
  closeModalBtn: document.getElementById("closeModalBtn"),
  cancelModalBtn: document.getElementById("cancelModalBtn"),
  cardForm: document.getElementById("cardForm"),
  categoryInput: document.getElementById("categoryInput"),
  questionInput: document.getElementById("questionInput"),
  answerInput: document.getElementById("answerInput")
};

function loadCards() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      state.cards = [...DEFAULT_CARDS];
      saveCards();
      return;
    }
    const parsed = JSON.parse(raw);
    state.cards = Array.isArray(parsed) ? parsed : [...DEFAULT_CARDS];
  } catch {
    state.cards = [...DEFAULT_CARDS];
  }
}

function saveCards() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(state.cards));
}

function getFilteredCards() {
  if (state.selectedCategory === "All") {
    return state.cards;
  }
  return state.cards.filter((card) => card.category === state.selectedCategory);
}

function renderCategories() {
  const categories = ["All", ...new Set(state.cards.map((c) => c.category))];
  if (!categories.includes(state.selectedCategory)) {
    state.selectedCategory = "All";
  }

  els.categorySelect.innerHTML = "";
  categories.forEach((cat) => {
    const option = document.createElement("option");
    option.value = cat;
    option.textContent = cat === "All" ? "All Categories" : cat;
    option.selected = cat === state.selectedCategory;
    els.categorySelect.appendChild(option);
  });
}

function setFlipped(flipped) {
  state.isFlipped = flipped;
  els.flashcard.classList.toggle("is-flipped", flipped);
  els.flashcard.setAttribute("aria-pressed", String(flipped));
  els.toggleAnswerBtn.textContent = flipped ? "Show Question" : "Show Answer";
}

function render() {
  renderCategories();
  const visibleCards = getFilteredCards();

  if (visibleCards.length === 0) {
    els.emptyState.classList.remove("hidden");
    els.flashcardContainer.classList.add("hidden");
    els.controlsRow.classList.add("hidden");
    els.manageRow.classList.add("hidden");
    els.cardCounter.textContent = "0 / 0";
    els.progressFill.style.width = "0%";
    return;
  }

  if (state.currentIndex >= visibleCards.length) {
    state.currentIndex = visibleCards.length - 1;
  }
  if (state.currentIndex < 0) {
    state.currentIndex = 0;
  }

  const activeCard = visibleCards[state.currentIndex];

  els.emptyState.classList.add("hidden");
  els.flashcardContainer.classList.remove("hidden");
  els.controlsRow.classList.remove("hidden");
  els.manageRow.classList.remove("hidden");

  els.cardCategoryFront.textContent = activeCard.category;
  els.cardCategoryBack.textContent = activeCard.category;
  els.questionText.textContent = activeCard.question;
  els.answerText.textContent = activeCard.answer;

  const position = state.currentIndex + 1;
  els.cardCounter.textContent = `${position} / ${visibleCards.length}`;
  els.progressFill.style.width = `${(position / visibleCards.length) * 100}%`;

  els.prevBtn.disabled = state.currentIndex === 0;
  els.nextBtn.disabled = state.currentIndex === visibleCards.length - 1;
  setFlipped(state.isFlipped);
}

function navigate(delta) {
  const visibleCards = getFilteredCards();
  const nextIdx = state.currentIndex + delta;
  if (nextIdx < 0 || nextIdx >= visibleCards.length) return;
  state.currentIndex = nextIdx;
  state.isFlipped = false;
  render();
}

function openModal(card = null) {
  if (card) {
    state.editingId = card.id;
    els.modalTitle.textContent = "Edit Flashcard";
    els.categoryInput.value = card.category;
    els.questionInput.value = card.question;
    els.answerInput.value = card.answer;
  } else {
    state.editingId = null;
    els.modalTitle.textContent = "Add Flashcard";
    els.categoryInput.value = state.selectedCategory === "All" ? "" : state.selectedCategory;
    els.questionInput.value = "";
    els.answerInput.value = "";
  }
  els.cardModal.classList.remove("hidden");
  els.categoryInput.focus();
}

function closeModal() {
  els.cardModal.classList.add("hidden");
  state.editingId = null;
}

function handleFormSubmit(event) {
  event.preventDefault();
  const category = els.categoryInput.value.trim() || "General";
  const question = els.questionInput.value.trim();
  const answer = els.answerInput.value.trim();
  if (!question || !answer) return;

  if (state.editingId) {
    const idx = state.cards.findIndex((c) => c.id === state.editingId);
    if (idx !== -1) {
      state.cards[idx] = { ...state.cards[idx], category, question, answer };
    }
  } else {
    const newCard = {
      id: `card-${Date.now()}`,
      category,
      question,
      answer
    };
    state.cards.push(newCard);
    state.selectedCategory = "All";
    state.currentIndex = state.cards.length - 1;
  }

  state.isFlipped = false;
  saveCards();
  closeModal();
  render();
}

function deleteCurrentCard() {
  const visibleCards = getFilteredCards();
  const activeCard = visibleCards[state.currentIndex];
  if (!activeCard) return;

  state.cards = state.cards.filter((c) => c.id !== activeCard.id);
  state.isFlipped = false;
  saveCards();
  render();
}

function shuffleCards() {
  for (let i = state.cards.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [state.cards[i], state.cards[j]] = [state.cards[j], state.cards[i]];
  }
  state.currentIndex = 0;
  state.isFlipped = false;
  saveCards();
  render();
}

function bindEvents() {
  els.flashcard.addEventListener("click", () => setFlipped(!state.isFlipped));
  els.flashcard.addEventListener("keydown", (e) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      setFlipped(!state.isFlipped);
    }
  });

  els.toggleAnswerBtn.addEventListener("click", () => setFlipped(!state.isFlipped));
  els.prevBtn.addEventListener("click", () => navigate(-1));
  els.nextBtn.addEventListener("click", () => navigate(1));

  els.categorySelect.addEventListener("change", (e) => {
    state.selectedCategory = e.target.value;
    state.currentIndex = 0;
    state.isFlipped = false;
    render();
  });

  els.addCardBtn.addEventListener("click", () => openModal());
  els.emptyAddBtn.addEventListener("click", () => openModal());
  els.editCardBtn.addEventListener("click", () => {
    const visibleCards = getFilteredCards();
    const activeCard = visibleCards[state.currentIndex];
    if (activeCard) openModal(activeCard);
  });
  els.deleteCardBtn.addEventListener("click", deleteCurrentCard);
  els.shuffleBtn.addEventListener("click", shuffleCards);

  els.closeModalBtn.addEventListener("click", closeModal);
  els.cancelModalBtn.addEventListener("click", closeModal);
  els.cardModal.addEventListener("click", (e) => {
    if (e.target === els.cardModal) closeModal();
  });
  els.cardForm.addEventListener("submit", handleFormSubmit);

  document.addEventListener("keydown", (e) => {
    if (!els.cardModal.classList.contains("hidden")) {
      if (e.key === "Escape") closeModal();
      return;
    }
    if (e.key === "ArrowLeft") navigate(-1);
    if (e.key === "ArrowRight") navigate(1);
  });
}

loadCards();
bindEvents();
render();
