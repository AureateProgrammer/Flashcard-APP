// Data structures
let decks = [];
let activeDeckId = null;
let currentCardIndex = 0;
let isStudyMode = false;
let shuffledIndices = [];
let searchTerm = '';

// DOM elements
const deckList = document.getElementById('deck-list');
const deckTitle = document.getElementById('deck-title');
const searchInput = document.getElementById('search');
const shuffleBtn = document.getElementById('shuffle-btn');
const newCardBtn = document.getElementById('new-card-btn');
const editDeckBtn = document.getElementById('edit-deck-btn');
const card = document.getElementById('card');
const cardFront = document.querySelector('.card-front');
const cardBack = document.querySelector('.card-back');
const prevBtn = document.getElementById('prev-btn');
const flipBtn = document.getElementById('flip-btn');
const nextBtn = document.getElementById('next-btn');
const newDeckBtn = document.getElementById('new-deck-btn');

// Modals
const newDeckModal = document.getElementById('new-deck-modal');
const newCardModal = document.getElementById('new-card-modal');
const editDeckModal = document.getElementById('edit-deck-modal');
const editCardModal = document.getElementById('edit-card-modal');

// Modal inputs
const deckNameInput = document.getElementById('deck-name-input');
const cardFrontInput = document.getElementById('card-front-input');
const cardBackInput = document.getElementById('card-back-input');
const editDeckNameInput = document.getElementById('edit-deck-name-input');
const editCardFrontInput = document.getElementById('edit-card-front-input');
const editCardBackInput = document.getElementById('edit-card-back-input');

const editDeckBtn = document.getElementById('edit-deck-btn');
const createDeckBtn = document.getElementById('create-deck-btn');
const cancelDeckBtn = document.getElementById('cancel-deck-btn');
const createCardBtn = document.getElementById('create-card-btn');
const cancelCardBtn = document.getElementById('cancel-card-btn');
const saveDeckBtn = document.getElementById('save-deck-btn');
const deleteDeckBtn = document.getElementById('delete-deck-btn');
const cancelEditDeckBtn = document.getElementById('cancel-edit-deck-btn');
const saveCardBtn = document.getElementById('save-card-btn');
const deleteCardBtn = document.getElementById('delete-card-btn');
const cancelEditCardBtn = document.getElementById('cancel-edit-card-btn');

// Initialize app
document.addEventListener('DOMContentLoaded', () => {
    loadState();
    renderDecks();
    updateUI();
    setupEventListeners();
});

// Event listeners
function setupEventListeners() {
    newDeckBtn.addEventListener('click', openNewDeckModal);
    newCardBtn.addEventListener('click', openNewCardModal);
    editDeckBtn.addEventListener('click', openEditDeckModal);
    shuffleBtn.addEventListener('click', shuffleCards);
    searchInput.addEventListener('input', handleSearch);
    prevBtn.addEventListener('click', prevCard);
    flipBtn.addEventListener('click', flipCard);
    nextBtn.addEventListener('click', nextCard);

    // Modal events
    createDeckBtn.addEventListener('click', createDeck);
    cancelDeckBtn.addEventListener('click', closeNewDeckModal);
    createCardBtn.addEventListener('click', createCard);
    cancelCardBtn.addEventListener('click', closeNewCardModal);
    saveDeckBtn.addEventListener('click', saveDeck);
    deleteDeckBtn.addEventListener('click', deleteDeck);
    cancelEditDeckBtn.addEventListener('click', closeEditDeckModal);
    saveCardBtn.addEventListener('click', saveCard);
    deleteCardBtn.addEventListener('click', deleteCard);
    cancelEditCardBtn.addEventListener('click', closeEditCardModal);

    // Keyboard shortcuts
    document.addEventListener('keydown', handleKeydown);

    // Delegated events for deck list
    deckList.addEventListener('click', handleDeckClick);
    card.addEventListener('dblclick', openEditCardModal);
}

// Storage helpers
function loadState() {
    const stored = localStorage.getItem('flashcards-app');
    if (stored) {
        try {
            const data = JSON.parse(stored);
            decks = data.decks || [];
            activeDeckId = data.activeDeckId || null;
        } catch (e) {
            console.error('Failed to load state:', e);
        }
    }
}

function saveState() {
    const data = { decks, activeDeckId };
    localStorage.setItem('flashcards-app', JSON.stringify(data));
}

// Deck CRUD
function createDeck() {
    const name = deckNameInput.value.trim();
    if (!name) return;
    const id = Date.now().toString();
    decks.push({ id, name, cards: [] });
    activeDeckId = id;
    saveState();
    renderDecks();
    updateUI();
    closeNewDeckModal();
}

function deleteDeck() {
    if (!confirm('Are you sure you want to delete this deck?')) return;
    decks = decks.filter(d => d.id !== activeDeckId);
    activeDeckId = decks.length > 0 ? decks[0].id : null;
    saveState();
    renderDecks();
    updateUI();
    closeEditDeckModal();
}

function saveDeck() {
    const deck = decks.find(d => d.id === activeDeckId);
    if (deck) {
        deck.name = editDeckNameInput.value.trim();
        saveState();
        renderDecks();
        updateUI();
    }
    closeEditDeckModal();
}

// Card CRUD
function createCard() {
    const deck = decks.find(d => d.id === activeDeckId);
    if (!deck) return;
    const front = cardFrontInput.value.trim();
    const back = cardBackInput.value.trim();
    if (!front || !back) return;
    const id = Date.now().toString();
    deck.cards.push({ id, front, back });
    saveState();
    updateUI();
    closeNewCardModal();
}

function saveCard() {
    const deck = decks.find(d => d.id === activeDeckId);
    if (!deck) return;
    const card = deck.cards[currentCardIndex];
    if (card) {
        card.front = editCardFrontInput.value.trim();
        card.back = editCardBackInput.value.trim();
        saveState();
        updateUI();
    }
    closeEditCardModal();
}

function deleteCard() {
    const deck = decks.find(d => d.id === activeDeckId);
    if (!deck) return;
    if (!confirm('Are you sure you want to delete this card?')) return;
    deck.cards.splice(currentCardIndex, 1);
    if (currentCardIndex >= deck.cards.length) currentCardIndex = Math.max(0, deck.cards.length - 1);
    saveState();
    updateUI();
    closeEditCardModal();
}

// UI updates
function renderDecks() {
    deckList.innerHTML = '';
    decks.forEach(deck => {
        const li = document.createElement('li');
        li.className = `deck-item ${deck.id === activeDeckId ? 'active' : ''}`;
        li.dataset.id = deck.id;
        li.textContent = deck.name;
        deckList.appendChild(li);
    });
}

function updateUI() {
    const deck = decks.find(d => d.id === activeDeckId);
    if (deck) {
        deckTitle.textContent = deck.name;
        renderCard();
        newCardBtn.disabled = false;
        editDeckBtn.disabled = false;
        shuffleBtn.disabled = deck.cards.length === 0;
        prevBtn.disabled = deck.cards.length <= 1;
        nextBtn.disabled = deck.cards.length <= 1;
    } else {
        deckTitle.textContent = 'Select a Deck';
        cardFront.textContent = 'No deck selected';
        cardBack.textContent = '';
        card.classList.remove('is-flipped');
        newCardBtn.disabled = true;
        editDeckBtn.disabled = true;
        shuffleBtn.disabled = true;
        prevBtn.disabled = true;
        nextBtn.disabled = true;
        flipBtn.disabled = true;
    }
    searchInput.disabled = !deck || deck.cards.length === 0;
}

function renderCard() {
    const deck = decks.find(d => d.id === activeDeckId);
    if (!deck || deck.cards.length === 0) {
        cardFront.textContent = 'No cards in this deck';
        cardBack.textContent = '';
        return;
    }
    const cardData = deck.cards[currentCardIndex];
    cardFront.textContent = cardData.front;
    cardBack.textContent = cardData.back;
    card.classList.remove('is-flipped');
}

// Study mode
function shuffleCards() {
    const deck = decks.find(d => d.id === activeDeckId);
    if (!deck || deck.cards.length === 0) return;
    shuffledIndices = Array.from({ length: deck.cards.length }, (_, i) => i);
    for (let i = shuffledIndices.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [shuffledIndices[i], shuffledIndices[j]] = [shuffledIndices[j], shuffledIndices[i]];
    }
    currentCardIndex = 0;
    renderCard();
}

function prevCard() {
    const deck = decks.find(d => d.id === activeDeckId);
    if (!deck || deck.cards.length <= 1) return;
    currentCardIndex = (currentCardIndex - 1 + deck.cards.length) % deck.cards.length;
    renderCard();
}

function nextCard() {
    const deck = decks.find(d => d.id === activeDeckId);
    if (!deck || deck.cards.length <= 1) return;
    currentCardIndex = (currentCardIndex + 1) % deck.cards.length;
    renderCard();
}

function flipCard() {
    card.classList.toggle('is-flipped');
}

// Search
function handleSearch() {
    searchTerm = searchInput.value.toLowerCase();
    // For simplicity, filter and show only matching cards
    // In a full app, might show a list, but here we'll just navigate to first match
    const deck = decks.find(d => d.id === activeDeckId);
    if (!deck) return;
    const matchingIndices = deck.cards
        .map((card, index) => ({ card, index }))
        .filter(({ card }) => card.front.toLowerCase().includes(searchTerm) || card.back.toLowerCase().includes(searchTerm))
        .map(({ index }) => index);
    if (matchingIndices.length > 0) {
        currentCardIndex = matchingIndices[0];
        renderCard();
    }
}

// Keyboard
function handleKeydown(e) {
    if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA') return;
    switch (e.key) {
        case ' ':
            e.preventDefault();
            flipCard();
            break;
        case 'ArrowLeft':
            prevCard();
            break;
        case 'ArrowRight':
            nextCard();
            break;
    }
}

// Deck selection
function handleDeckClick(e) {
    if (e.target.classList.contains('deck-item')) {
        const id = e.target.dataset.id;
        activeDeckId = id;
        currentCardIndex = 0;
        searchTerm = '';
        searchInput.value = '';
        saveState();
        renderDecks();
        updateUI();
    }
}

// Modals
// Modal focus trap and accessibility
function openModal(modal, firstFocusable) {
    modal.setAttribute('aria-hidden', 'false');
    const focusableElements = modal.querySelectorAll('button, input, textarea');
    const firstElement = firstFocusable || focusableElements[0];
    const lastElement = focusableElements[focusableElements.length - 1];

    modal.addEventListener('keydown', function trapFocus(e) {
        if (e.key === 'Tab') {
            if (e.shiftKey) {
                if (document.activeElement === firstElement) {
                    e.preventDefault();
                    lastElement.focus();
                }
            } else {
                if (document.activeElement === lastElement) {
                    e.preventDefault();
                    firstElement.focus();
                }
            }
        } else if (e.key === 'Escape') {
            closeModal(modal);
        }
    });

    firstElement.focus();
    modal._trapFocus = trapFocus;
}

function closeModal(modal) {
    modal.setAttribute('aria-hidden', 'true');
    if (modal._trapFocus) {
        modal.removeEventListener('keydown', modal._trapFocus);
    }
}

// Update modal open functions
function openNewDeckModal() {
    openModal(newDeckModal, deckNameInput);
}

function closeNewDeckModal() {
    closeModal(newDeckModal);
    newDeckBtn.focus();
}

function openNewCardModal() {
    openModal(newCardModal, cardFrontInput);
}

function closeNewCardModal() {
    closeModal(newCardModal);
    newCardBtn.focus();
}

function openEditDeckModal() {
    const deck = decks.find(d => d.id === activeDeckId);
    if (!deck) return;
    editDeckNameInput.value = deck.name;
    openModal(editDeckModal, editDeckNameInput);
}

function closeEditDeckModal() {
    closeModal(editDeckModal);
}

function openEditCardModal() {
    const deck = decks.find(d => d.id === activeDeckId);
    if (!deck || deck.cards.length === 0) return;
    const cardData = deck.cards[currentCardIndex];
    editCardFrontInput.value = cardData.front;
    editCardBackInput.value = cardData.back;
    openModal(editCardModal, editCardFrontInput);
}

function closeEditCardModal() {
    closeModal(editCardModal);
}

// Add right-click context menu for decks and cards
deckList.addEventListener('contextmenu', e => {
    e.preventDefault();
    if (e.target.classList.contains('deck-item')) {
        activeDeckId = e.target.dataset.id;
        openEditDeckModal();
    }
});

card.addEventListener('contextmenu', e => {
    e.preventDefault();
    openEditCardModal();
});