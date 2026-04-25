const suits = ["♠", "♥", "♦", "♣"];
const ranks = [
  { label: "A", value: 11, sort: 1 },
  { label: "2", value: 2, sort: 2 },
  { label: "3", value: 3, sort: 3 },
  { label: "4", value: 4, sort: 4 },
  { label: "5", value: 5, sort: 5 },
  { label: "6", value: 6, sort: 6 },
  { label: "7", value: 7, sort: 7 },
  { label: "8", value: 8, sort: 8 },
  { label: "9", value: 9, sort: 9 },
  { label: "10", value: 10, sort: 10 },
  { label: "J", value: 10, sort: 10 },
  { label: "Q", value: 10, sort: 10 },
  { label: "K", value: 10, sort: 10 }
];

const RULESETS = {
  "shoe-6-s17": {
    label: "6 Deck S17 DAS",
    summary: "6 decks, dealer stands on soft 17, double after split, no surrender.",
    deckCount: 6,
    dealerHitsSoft17: false,
    doubleAfterSplit: true,
    resplitAces: true,
    surrender: false,
    maxHands: 4,
    strategy: "shoe"
  },
  "double-2-s17-das": {
    label: "Double Deck H17 DAS",
    summary: "2 decks, dealer hits soft 17, DAS, no re-split aces, no surrender.",
    deckCount: 2,
    dealerHitsSoft17: true,
    doubleAfterSplit: true,
    resplitAces: false,
    surrender: false,
    maxHands: 4,
    strategy: "double"
  }
};

const DOUBLE_DECK_DEVIATIONS = [
  { code: "insurance", kind: "insurance", upcard: 11, index: 3, action: "Insurance", reason: "Take insurance once the true count is +3 or higher." },
  { code: "16v10", total: 16, upcard: 10, index: 0, action: "Stand", reason: "At true count 0 or higher, 16 vs 10 moves from hit to stand." },
  { code: "15v10", total: 15, upcard: 10, index: 4, action: "Stand", reason: "At true count +4 or above, 15 vs 10 stands in this double-deck game." },
  { code: "ttv5", pair: "T", upcard: 5, index: 5, action: "Split", reason: "At true count +5 or higher, splitting tens vs 5 becomes the index play." },
  { code: "ttv6", pair: "T", upcard: 6, index: 4, action: "Split", reason: "At true count +4 or higher, splitting tens vs 6 becomes the index play." },
  { code: "10v10", total: 10, upcard: 10, index: 4, action: "Double", reason: "At true count +4 or higher, 10 vs 10 upgrades from hit to double." },
  { code: "12v3", total: 12, upcard: 3, index: 2, action: "Stand", reason: "At true count +2 or higher, 12 vs 3 becomes a stand." },
  { code: "12v2", total: 12, upcard: 2, index: 3, action: "Stand", reason: "At true count +3 or higher, 12 vs 2 becomes a stand." },
  { code: "11vA", total: 11, upcard: 11, index: 1, action: "Double", reason: "At true count +1 or higher, 11 vs Ace upgrades from hit to double." },
  { code: "10vA", total: 10, upcard: 11, index: 4, action: "Double", reason: "At true count +4 or higher, 10 vs Ace upgrades from hit to double." },
  { code: "9v2", total: 9, upcard: 2, index: 1, action: "Double", reason: "At true count +1 or higher, 9 vs 2 becomes a double." },
  { code: "9v7", total: 9, upcard: 7, index: 3, action: "Double", reason: "At true count +3 or higher, 9 vs 7 becomes a double." },
  { code: "16v9", total: 16, upcard: 9, index: 5, action: "Stand", reason: "At true count +5 or higher, 16 vs 9 becomes a stand." },
  { code: "13v2", total: 13, upcard: 2, maxIndex: -1, action: "Hit", reason: "At true count -1 or lower, 13 vs 2 shifts from stand to hit." },
  { code: "12v4", total: 12, upcard: 4, maxIndex: 0, action: "Hit", reason: "At true count 0 or lower, 12 vs 4 shifts from stand to hit." },
  { code: "12v5", total: 12, upcard: 5, maxIndex: -2, action: "Hit", reason: "At true count -2 or lower, 12 vs 5 shifts from stand to hit." },
  { code: "12v6", total: 12, upcard: 6, maxIndex: -1, action: "Hit", reason: "At true count -1 or lower, 12 vs 6 shifts from stand to hit." },
  { code: "13v3", total: 13, upcard: 3, maxIndex: -2, action: "Hit", reason: "At true count -2 or lower, 13 vs 3 shifts from stand to hit." }
];

const elements = {
  appMode: document.getElementById("app-mode"),
  bankroll: document.getElementById("bankroll"),
  currentBet: document.getElementById("current-bet"),
  decksRemaining: document.getElementById("decks-remaining"),
  runningCount: document.getElementById("running-count"),
  runningCountCard: document.getElementById("running-count-card"),
  trueCount: document.getElementById("true-count"),
  trueCountCard: document.getElementById("true-count-card"),
  handsPlayed: document.getElementById("hands-played"),
  wins: document.getElementById("wins"),
  losses: document.getElementById("losses"),
  dealerTotal: document.getElementById("dealer-total"),
  dealerCards: document.getElementById("dealer-cards"),
  playerHands: document.getElementById("player-hands"),
  playerStatus: document.getElementById("player-status"),
  roundStatus: document.getElementById("round-status"),
  overlayModal: document.getElementById("overlay-modal"),
  overlayTitle: document.getElementById("overlay-title"),
  overlayMessage: document.getElementById("overlay-message"),
  overlayConfirmButton: document.getElementById("overlay-confirm-button"),
  overlayCancelButton: document.getElementById("overlay-cancel-button"),
  summaryLabel: document.getElementById("summary-label"),
  summaryAction: document.getElementById("summary-action"),
  summaryReason: document.getElementById("summary-reason"),
  summaryMeta: document.getElementById("summary-meta"),
  basicCard: document.getElementById("basic-card"),
  basicAction: document.getElementById("basic-action"),
  basicReason: document.getElementById("basic-reason"),
  basicMeta: document.getElementById("basic-meta"),
  deviationCard: document.getElementById("deviation-card"),
  deviationAction: document.getElementById("deviation-action"),
  deviationReason: document.getElementById("deviation-reason"),
  deviationMeta: document.getElementById("deviation-meta"),
  roundLog: document.getElementById("round-log"),
  betInput: document.getElementById("bet-input"),
  betUpButton: document.getElementById("bet-up-button"),
  betDownButton: document.getElementById("bet-down-button"),
  dealButton: document.getElementById("deal-button"),
  insuranceButton: document.getElementById("insurance-button"),
  hitButton: document.getElementById("hit-button"),
  standButton: document.getElementById("stand-button"),
  doubleButton: document.getElementById("double-button"),
  splitButton: document.getElementById("split-button"),
  newShoeButton: document.getElementById("new-shoe-button"),
  rulesSelect: document.getElementById("rules-select"),
  dealBias: document.getElementById("deal-bias"),
  rulesSummary: document.getElementById("rules-summary"),
  penetrationMode: document.getElementById("penetration-mode"),
  penetrationValue: document.getElementById("penetration-value"),
  penetrationSuffix: document.getElementById("penetration-suffix")
};

const state = {
  appMode: "standard",
  bankroll: 1000,
  bet: 10,
  rulesKey: "double-2-s17-das",
  dealBias: "standard",
  penetrationMode: "percent",
  penetrationValue: 70,
  shoe: [],
  runningCount: 0,
  handsPlayed: 0,
  wins: 0,
  losses: 0,
  playerHands: [],
  activeHandIndex: 0,
  dealerHand: [],
  roundActive: false,
  dealerHidden: true,
  roundStartingBankroll: 1000,
  insuranceOffered: false,
  insuranceResolved: false,
  insuranceTaken: false,
  insuranceBet: 0,
  pendingPrompt: null
};

const DEFAULTS = {
  bankroll: 1000,
  bet: 10,
  rulesKey: "double-2-s17-das",
  dealBias: "standard",
  penetrationMode: "percent",
  penetrationValue: 70
};

function currentRules() {
  return RULESETS[state.rulesKey];
}

function inDeviationMode() {
  return state.appMode === "deviations";
}

function formatMoney(amount) {
  return `$${Math.round(Number(amount))}`;
}

function clamp(value, min, max) {
  return Math.min(max, Math.max(min, value));
}

function applyCountCardTone(cardElement, countValue) {
  const magnitude = Math.abs(countValue);
  const intensity = clamp(magnitude / 8, 0, 1);

  cardElement.classList.remove("count-card-positive", "count-card-negative", "count-card-neutral");

  if (countValue > 0) {
    const strong = 0.14 + intensity * 0.32;
    const soft = 0.08 + intensity * 0.18;
    cardElement.classList.add("count-card-positive");
    cardElement.style.background = `linear-gradient(180deg, rgba(33, 115, 70, ${strong}), rgba(232, 248, 238, ${0.86 + soft * 0.1}))`;
    cardElement.style.boxShadow = `inset 0 0 0 1px rgba(33, 115, 70, ${0.12 + intensity * 0.18})`;
    return;
  }

  if (countValue < 0) {
    const strong = 0.14 + intensity * 0.32;
    const soft = 0.08 + intensity * 0.18;
    cardElement.classList.add("count-card-negative");
    cardElement.style.background = `linear-gradient(180deg, rgba(154, 49, 49, ${strong}), rgba(252, 236, 233, ${0.86 + soft * 0.1}))`;
    cardElement.style.boxShadow = `inset 0 0 0 1px rgba(154, 49, 49, ${0.12 + intensity * 0.18})`;
    return;
  }

  cardElement.classList.add("count-card-neutral");
  cardElement.style.background = "linear-gradient(180deg, rgba(242, 194, 101, 0.28), rgba(255, 248, 236, 0.88))";
  cardElement.style.boxShadow = "none";
}

function currentHand() {
  return state.playerHands[state.activeHandIndex] || null;
}

function handValue(cards) {
  let total = 0;
  let aces = 0;

  for (const card of cards) {
    total += card.value;
    if (card.label === "A") {
      aces += 1;
    }
  }

  while (total > 21 && aces > 0) {
    total -= 10;
    aces -= 1;
  }

  return total;
}

function isSoft(cards) {
  let total = 0;
  let aces = 0;

  for (const card of cards) {
    total += card.value;
    if (card.label === "A") {
      aces += 1;
    }
  }

  while (total > 21 && aces > 0) {
    total -= 10;
    aces -= 1;
  }

  return aces > 0;
}

function isBlackjack(cards) {
  return cards.length === 2 && handValue(cards) === 21;
}

function handPairCode(hand) {
  if (!hand || hand.cards.length !== 2) {
    return null;
  }

  const [first, second] = hand.cards;
  if (first.value === 10 && second.value === 10) {
    return "T";
  }
  if (first.label === second.label) {
    return first.label;
  }
  return null;
}

function hiLoValue(card) {
  if (card.value >= 10 || card.label === "A") {
    return -1;
  }
  if (card.value >= 2 && card.value <= 6) {
    return 1;
  }
  return 0;
}

function trueCount() {
  const decksRemaining = Math.max(state.shoe.length / 52, 0.25);
  return state.runningCount / decksRemaining;
}

function dealBiasSummary() {
  if (state.dealBias === "positive") {
    return "dealing skews toward a more positive running count";
  }
  if (state.dealBias === "negative") {
    return "dealing skews toward a more negative running count";
  }
  return "dealing is standard random";
}

function totalCardsForRules() {
  return currentRules().deckCount * 52;
}

function sanitizePenetrationValue(value, mode = state.penetrationMode) {
  const numeric = Number.parseInt(String(value), 10);
  if (!Number.isFinite(numeric)) {
    return mode === "percent" ? 70 : Math.max(1, Math.round(totalCardsForRules() * 0.3));
  }

  if (mode === "percent") {
    return Math.min(95, Math.max(1, numeric));
  }

  return Math.min(totalCardsForRules() - 1, Math.max(1, numeric));
}

function cutCardThreshold() {
  if (state.penetrationMode === "cards") {
    return sanitizePenetrationValue(state.penetrationValue, "cards");
  }

  const remaining = Math.round(totalCardsForRules() * (1 - sanitizePenetrationValue(state.penetrationValue, "percent") / 100));
  return Math.min(totalCardsForRules() - 1, Math.max(1, remaining));
}

function penetrationSummary() {
  if (state.penetrationMode === "cards") {
    return `cut card at ${cutCardThreshold()} cards remaining`;
  }

  return `cut card at ${sanitizePenetrationValue(state.penetrationValue, "percent")}% penetration`;
}

function syncPenetrationUi() {
  state.penetrationValue = sanitizePenetrationValue(state.penetrationValue, state.penetrationMode);
  elements.penetrationMode.value = state.penetrationMode;
  elements.penetrationValue.value = String(state.penetrationValue);
  elements.penetrationSuffix.textContent = state.penetrationMode === "percent" ? "%" : "cards";
  elements.penetrationValue.min = "1";
  elements.penetrationValue.max = String(state.penetrationMode === "percent" ? 95 : totalCardsForRules() - 1);
}

function createShoe() {
  const cards = [];
  const rules = currentRules();

  for (let deck = 0; deck < rules.deckCount; deck += 1) {
    for (const suit of suits) {
      for (const rank of ranks) {
        cards.push({ ...rank, suit });
      }
    }
  }

  for (let i = cards.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [cards[i], cards[j]] = [cards[j], cards[i]];
  }

  state.shoe = cards;
  state.runningCount = 0;
}

function removeCardFromShoe(label, suit) {
  const index = state.shoe.findIndex((card) => card.label === label && card.suit === suit);
  if (index === -1) {
    return null;
  }
  const [card] = state.shoe.splice(index, 1);
  return card;
}

function removeFirstMatchingCard(predicate) {
  const index = state.shoe.findIndex(predicate);
  if (index === -1) {
    return null;
  }
  const [card] = state.shoe.splice(index, 1);
  return card;
}

function prepareCard(card, faceUp = true) {
  return { ...card, faceUp };
}

function buildHardTotalCards(total) {
  const options = {
    9: [["4", "5"], ["2", "7"]],
    10: [["6", "4"], ["7", "3"]],
    11: [["6", "5"], ["8", "3"]],
    12: [["10", "2"], ["9", "3"]],
    13: [["10", "3"], ["8", "5"]],
    15: [["10", "5"], ["8", "7"]],
    16: [["10", "6"], ["9", "7"]]
  };
  return options[total] || [["10", String(total - 10)]];
}

function randomOffsetFromIndex() {
  return Math.floor(Math.random() * 7) - 3;
}

function normalizedDeviationThreshold(deviation) {
  if (typeof deviation.index === "number") {
    return deviation.index;
  }
  return deviation.maxIndex;
}

function chooseDeviationScenario() {
  return DOUBLE_DECK_DEVIATIONS[Math.floor(Math.random() * DOUBLE_DECK_DEVIATIONS.length)];
}

function setTrainingCount(targetTrueCount) {
  const decksRemaining = Math.max(state.shoe.length / 52, 0.25);
  state.runningCount = Math.round(targetTrueCount * decksRemaining);
}

function buildDeviationRound() {
  const deviation = chooseDeviationScenario();
  const targetTrueCount = normalizedDeviationThreshold(deviation) + randomOffsetFromIndex();
  createShoe();

  let playerCards = [];
  let dealerUp;
  let dealerHole;

  if (deviation.kind === "insurance") {
    playerCards = [
      prepareCard(removeCardFromShoe("10", "♠") || removeFirstMatchingCard((card) => card.value === 10)),
      prepareCard(removeCardFromShoe("6", "♣") || removeFirstMatchingCard((card) => card.label === "6"))
    ];
    dealerUp = prepareCard(removeCardFromShoe("A", "♥") || removeFirstMatchingCard((card) => card.label === "A"));
    dealerHole = prepareCard(removeFirstMatchingCard((card) => card.label !== "A"), false);
  } else if (deviation.pair === "T") {
    playerCards = [
      prepareCard(removeCardFromShoe("10", "♠") || removeFirstMatchingCard((card) => card.value === 10)),
      prepareCard(removeCardFromShoe("K", "♣") || removeFirstMatchingCard((card) => card.value === 10))
    ];
    dealerUp = prepareCard(removeFirstMatchingCard((card) => String(Math.min(card.value, 10)) === String(deviation.upcard)));
    dealerHole = prepareCard(removeFirstMatchingCard((card) => card.label !== "A"), false);
  } else {
    const pair = buildHardTotalCards(deviation.total)[Math.floor(Math.random() * buildHardTotalCards(deviation.total).length)];
    playerCards = [
      prepareCard(removeFirstMatchingCard((card) => card.label === pair[0])),
      prepareCard(removeFirstMatchingCard((card) => card.label === pair[1]))
    ];
    dealerUp = prepareCard(
      removeFirstMatchingCard((card) => (deviation.upcard === 11 ? card.label === "A" : Math.min(card.value, 10) === deviation.upcard))
    );
    dealerHole = prepareCard(removeFirstMatchingCard((card) => card.label !== "A" || deviation.upcard !== 11), false);
  }

  state.playerHands = [makeHand(playerCards, state.bet)];
  state.activeHandIndex = 0;
  state.dealerHand = [dealerUp, dealerHole];
  state.roundActive = true;
  state.dealerHidden = true;
  state.insuranceOffered = dealerUpcardValue() === 11;
  state.insuranceResolved = ![10, 11].includes(dealerUpcardValue());
  state.insuranceTaken = false;
  state.insuranceBet = 0;
  state.roundStartingBankroll = state.bankroll;
  state.bankroll -= state.bet;
  setTrainingCount(targetTrueCount);
  elements.roundStatus.textContent = `Deviation drill: ${deviation.code}.`;
  return deviation;
}

function weightedRandomIndex(items, weightFn) {
  const weights = items.map(weightFn);
  const totalWeight = weights.reduce((sum, value) => sum + value, 0);
  if (totalWeight <= 0) {
    return Math.floor(Math.random() * items.length);
  }

  let roll = Math.random() * totalWeight;
  for (let index = 0; index < items.length; index += 1) {
    roll -= weights[index];
    if (roll <= 0) {
      return index;
    }
  }
  return items.length - 1;
}

function drawIndexForBias() {
  if (state.dealBias === "standard" || state.shoe.length <= 1) {
    return state.shoe.length - 1;
  }

  return weightedRandomIndex(state.shoe, (card) => {
    const countValue = hiLoValue(card);
    if (state.dealBias === "positive") {
      if (countValue === 1) {
        return 5;
      }
      if (countValue === 0) {
        return 2;
      }
      return 0.9;
    }

    if (countValue === -1) {
      return 5;
    }
    if (countValue === 0) {
      return 2;
    }
    return 0.9;
  });
}

function drawCard(faceUp = true) {
  if (state.shoe.length <= cutCardThreshold()) {
    addLog(`The ${currentRules().label} shoe was reshuffled.`);
    createShoe();
    openPrompt({
      title: "Reshuffling",
      message: "End of Shoe. Reshuffling.",
      onConfirm: () => {
        resetTableState();
        elements.roundStatus.textContent = `${currentRules().label} shoe ready.`;
        updateStats();
      },
      confirmLabel: "Continue"
    });
  }

  const drawIndex = drawIndexForBias();
  const [card] = state.shoe.splice(drawIndex, 1);
  card.faceUp = faceUp;

  if (faceUp) {
    state.runningCount += hiLoValue(card);
  }

  return card;
}

function revealDealerHoleCard() {
  const hiddenCard = state.dealerHand.find((card) => !card.faceUp);
  if (hiddenCard) {
    hiddenCard.faceUp = true;
    state.runningCount += hiLoValue(hiddenCard);
  }
}

function addLog(message) {
  if (!elements.roundLog) {
    return;
  }
  const item = document.createElement("li");
  item.textContent = message;
  elements.roundLog.prepend(item);
  while (elements.roundLog.children.length > 7) {
    elements.roundLog.removeChild(elements.roundLog.lastChild);
  }
}

function resetTableState() {
  state.playerHands = [];
  state.activeHandIndex = 0;
  state.dealerHand = [];
  state.roundActive = false;
  state.dealerHidden = true;
  state.insuranceOffered = false;
  state.insuranceResolved = false;
  state.insuranceTaken = false;
  state.insuranceBet = 0;
}

function resetSession() {
  closePrompt();
  state.bankroll = DEFAULTS.bankroll;
  state.bet = DEFAULTS.bet;
  state.handsPlayed = 0;
  state.wins = 0;
  state.losses = 0;
  state.roundStartingBankroll = DEFAULTS.bankroll;
  state.dealBias = DEFAULTS.dealBias;
  if (!inDeviationMode()) {
    state.rulesKey = DEFAULTS.rulesKey;
    state.penetrationMode = DEFAULTS.penetrationMode;
    state.penetrationValue = DEFAULTS.penetrationValue;
  } else {
    state.rulesKey = "double-2-s17-das";
  }
  elements.rulesSelect.value = state.rulesKey;
  elements.dealBias.value = state.dealBias;
  syncPenetrationUi();
  syncBet(state.bet);
  resetShoe();
}

function makeHand(cards, bet, options = {}) {
  return {
    cards,
    bet,
    stood: false,
    finished: false,
    hasDoubled: false,
    isSplitAceHand: Boolean(options.isSplitAceHand),
    splitOrigin: options.splitOrigin || null,
    result: "",
    resultClass: ""
  };
}

function dealerUpcardValue() {
  const upcard = state.dealerHand.find((card) => card.faceUp);
  if (!upcard) {
    return null;
  }
  return upcard.label === "A" ? 11 : Math.min(upcard.value, 10);
}

function canDouble(hand = currentHand()) {
  if (!hand || !state.roundActive) {
    return false;
  }

  const isFirstDecision = hand.cards.length === 2;
  const isPostSplitAllowed = currentRules().doubleAfterSplit || !hand.splitOrigin;
  return isFirstDecision && isPostSplitAllowed && state.bankroll >= hand.bet && !hand.hasDoubled;
}

function canSplit(hand = currentHand()) {
  if (!hand || !state.roundActive || hand.cards.length !== 2 || state.playerHands.length >= currentRules().maxHands) {
    return false;
  }

  const pair = handPairCode(hand);
  if (!pair) {
    return false;
  }

  if (pair === "A" && hand.splitOrigin === "A" && !currentRules().resplitAces) {
    return false;
  }

  return state.bankroll >= hand.bet;
}

function canTakeInsurance() {
  const hand = currentHand();
  if (!hand || !state.roundActive || state.insuranceResolved || state.insuranceTaken) {
    return false;
  }
  if (!state.insuranceOffered || !state.dealerHidden || state.playerHands.length !== 1 || hand.cards.length !== 2) {
    return false;
  }
  return state.bankroll >= hand.bet / 2;
}

function shouldTakeInsurance() {
  return Math.trunc(trueCount()) >= 3;
}

function insuranceDecisionMessage(tookInsurance) {
  const tcRounded = Math.trunc(trueCount());
  const correct = shouldTakeInsurance();
  return tookInsurance === correct
    ? `Correct insurance decision at true count ${tcRounded >= 0 ? "+" : ""}${tcRounded}.`
    : `Incorrect insurance decision at true count ${tcRounded >= 0 ? "+" : ""}${tcRounded}.`;
}

function isPromptOpen() {
  return Boolean(state.pendingPrompt);
}

function openPrompt({ title, message, onConfirm, onCancel, confirmLabel, cancelLabel }) {
  state.pendingPrompt = { onConfirm, onCancel };
  elements.overlayTitle.textContent = title;
  elements.overlayMessage.textContent = message;
  elements.overlayConfirmButton.textContent = confirmLabel || (title === "Reshuffling" ? "Continue" : "Yes (Y)");
  elements.overlayCancelButton.textContent = cancelLabel || "No (N)";
  elements.overlayCancelButton.style.display = typeof onCancel === "function" ? "" : "none";
  elements.overlayModal.classList.remove("hidden");
}

function closePrompt() {
  state.pendingPrompt = null;
  elements.overlayModal.classList.add("hidden");
}

function confirmPrompt() {
  const prompt = state.pendingPrompt;
  closePrompt();
  if (prompt && typeof prompt.onConfirm === "function") {
    prompt.onConfirm();
  }
}

function cancelPrompt() {
  const prompt = state.pendingPrompt;
  closePrompt();
  if (prompt && typeof prompt.onCancel === "function") {
    prompt.onCancel();
  }
}

function currentRecommendedAction() {
  const recommendation = recommendationState();
  if (recommendation.recommended === "deviation" && recommendation.deviation.action) {
    return recommendation.deviation.action;
  }
  return recommendation.basic.action || "";
}

function maybeWarnIncorrectAction(actionTaken) {
  if (!state.roundActive || isPromptOpen()) {
    return;
  }

  const recommended = currentRecommendedAction();
  if (!recommended || recommended === "No Deviation") {
    return;
  }

  if (recommended.toLowerCase() === actionTaken.toLowerCase()) {
    return;
  }

  openPrompt({
    title: "Incorrect Move",
    message: `You chose ${actionTaken}, but the correct move here was ${recommended}.`,
    onConfirm: () => {},
    confirmLabel: "OK"
  });
}

function hasOpeningBlackjack() {
  return state.playerHands.length === 1 && isBlackjack(state.playerHands[0].cards);
}

function dealerShouldHit() {
  const total = handValue(state.dealerHand);
  if (total < 17) {
    return true;
  }
  if (total > 17) {
    return false;
  }
  return currentRules().dealerHitsSoft17 && isSoft(state.dealerHand);
}

function pairActionForDoubleDeck(pair, upcard) {
  if (pair === "A" || pair === "8") {
    return "Split";
  }
  if (pair === "T") {
    return "Stand";
  }
  if (pair === "9") {
    return [2, 3, 4, 5, 6, 8, 9].includes(upcard) ? "Split" : "Stand";
  }
  if (pair === "7") {
    return [2, 3, 4, 5, 6, 7].includes(upcard) ? "Split" : "Hit";
  }
  if (pair === "6") {
    return [2, 3, 4, 5, 6, 7].includes(upcard) ? "Split" : "Hit";
  }
  if (pair === "5") {
    return [2, 3, 4, 5, 6, 7, 8, 9].includes(upcard) ? "Double" : "Hit";
  }
  if (pair === "4") {
    return [4, 5, 6].includes(upcard) ? "Split" : "Hit";
  }
  if (pair === "3" || pair === "2") {
    return [2, 3, 4, 5, 6, 7].includes(upcard) ? "Split" : "Hit";
  }
  return null;
}

function pairActionForShoe(pair, upcard) {
  if (pair === "A" || pair === "8") {
    return "Split";
  }
  if (pair === "T") {
    return "Stand";
  }
  if (pair === "9") {
    return [2, 3, 4, 5, 6, 8, 9].includes(upcard) ? "Split" : "Stand";
  }
  if (pair === "7") {
    return [2, 3, 4, 5, 6, 7].includes(upcard) ? "Split" : "Hit";
  }
  if (pair === "6") {
    return [2, 3, 4, 5, 6].includes(upcard) ? "Split" : "Hit";
  }
  if (pair === "5") {
    return [2, 3, 4, 5, 6, 7, 8, 9].includes(upcard) ? "Double" : "Hit";
  }
  if (pair === "4") {
    return [5, 6].includes(upcard) ? "Split" : "Hit";
  }
  if (pair === "3" || pair === "2") {
    return [2, 3, 4, 5, 6, 7].includes(upcard) ? "Split" : "Hit";
  }
  return null;
}

function baseActionForHand(hand) {
  const upcard = dealerUpcardValue();
  const total = handValue(hand.cards);
  const soft = isSoft(hand.cards);
  const pair = handPairCode(hand);
  const strategyProfile = currentRules().strategy;

  if (pair) {
    const pairAction = strategyProfile === "double"
      ? pairActionForDoubleDeck(pair, upcard)
      : pairActionForShoe(pair, upcard);
    if (pairAction) {
      return pairAction;
    }
  }

  if (soft) {
    if (total <= 13) {
      if (strategyProfile === "double") {
        return [5, 6].includes(upcard) ? "Double" : "Hit";
      }
      return [5, 6].includes(upcard) ? "Double" : "Hit";
    }
    if (total === 14 || total === 15) {
      return [4, 5, 6].includes(upcard) ? "Double" : "Hit";
    }
    if (total === 16) {
      return [4, 5, 6].includes(upcard) ? "Double" : "Hit";
    }
    if (total === 17) {
      if (strategyProfile === "double") {
        return [3, 4, 5, 6].includes(upcard) ? "Double" : "Hit";
      }
      return [3, 4, 5, 6].includes(upcard) ? "Double" : "Hit";
    }
    if (total === 18) {
      if ([2, 3, 4, 5, 6].includes(upcard) && strategyProfile === "double") {
        return "Double";
      }
      if ([3, 4, 5, 6].includes(upcard)) {
        return "Double";
      }
      if ([2, 7, 8].includes(upcard)) {
        return "Stand";
      }
      return "Hit";
    }
    return "Stand";
  }

  if (total >= 17) {
    return "Stand";
  }
  if (total >= 13) {
    return [2, 3, 4, 5, 6].includes(upcard) ? "Stand" : "Hit";
  }
  if (total === 12) {
    return [4, 5, 6].includes(upcard) ? "Stand" : "Hit";
  }
  if (total === 11) {
    if (strategyProfile === "double") {
      return "Double";
    }
    return "Double";
  }
  if (total === 10) {
    return [2, 3, 4, 5, 6, 7, 8, 9].includes(upcard) ? "Double" : "Hit";
  }
  if (total === 9) {
    if (strategyProfile === "double") {
      return [3, 4, 5, 6].includes(upcard) ? "Double" : "Hit";
    }
    return [3, 4, 5, 6].includes(upcard) ? "Double" : "Hit";
  }

  return "Hit";
}

function actionLabel(action, hand = currentHand()) {
  if (action === "Double" && !canDouble(hand)) {
    return "Hit";
  }
  if (action === "Split" && !canSplit(hand)) {
    if (handPairCode(hand) === "A") {
      return "Hit";
    }
    return baseActionWithoutPair(hand);
  }
  return action;
}

function displayActionLabel(action, hand = currentHand()) {
  if (action === "Double" && !canDouble(hand)) {
    return hand && hand.cards.length === 2 ? "Double" : "Hit";
  }
  if (action === "Split" && !canSplit(hand)) {
    return "Split";
  }
  return action;
}

function baseActionWithoutPair(hand) {
  const cards = hand.cards;
  const upcard = dealerUpcardValue();
  const total = handValue(cards);
  const soft = isSoft(cards);

  if (soft) {
    if (total <= 17) {
      return "Hit";
    }
    if (total === 18) {
      return [2, 7, 8].includes(upcard) ? "Stand" : "Hit";
    }
    return "Stand";
  }

  if (total >= 17) {
    return "Stand";
  }
  if (total >= 13) {
    return [2, 3, 4, 5, 6].includes(upcard) ? "Stand" : "Hit";
  }
  if (total === 12) {
    return [4, 5, 6].includes(upcard) ? "Stand" : "Hit";
  }
  if (total === 11 || total === 10 || total === 9) {
    return canDouble(hand) ? "Double" : "Hit";
  }
  return "Hit";
}

function matchDeviation(hand, tcRounded) {
  if (currentRules().strategy !== "double") {
    return null;
  }

  const upcard = dealerUpcardValue();
  const total = handValue(hand.cards);
  const pair = handPairCode(hand);

  for (const deviation of DOUBLE_DECK_DEVIATIONS) {
    if (deviation.kind === "insurance") {
      if (upcard === 11 && state.dealerHidden && state.playerHands.length === 1 && hand.cards.length === 2 && tcRounded >= deviation.index) {
        return deviation;
      }
      continue;
    }

    if (deviation.pair && deviation.pair !== pair) {
      continue;
    }
    if (deviation.total && deviation.total !== total) {
      continue;
    }
    if (deviation.upcard !== upcard) {
      continue;
    }

    if (typeof deviation.index === "number" && tcRounded >= deviation.index) {
      return deviation;
    }
    if (typeof deviation.maxIndex === "number" && tcRounded <= deviation.maxIndex) {
      return deviation;
    }
  }

  return null;
}

function deviationThresholdForHand(hand) {
  if (currentRules().strategy !== "double") {
    return null;
  }

  const upcard = dealerUpcardValue();
  const total = handValue(hand.cards);
  const pair = handPairCode(hand);
  const matches = DOUBLE_DECK_DEVIATIONS.filter((deviation) => {
    if (deviation.kind === "insurance") {
      return upcard === 11;
    }
    if (deviation.upcard !== upcard) {
      return false;
    }
    if (deviation.pair && deviation.pair !== pair) {
      return false;
    }
    if (deviation.total && deviation.total !== total) {
      return false;
    }
    return true;
  });

  if (!matches.length) {
    return null;
  }

  return matches[0];
}

function handDescriptor(hand) {
  const total = handValue(hand.cards);
  const pair = handPairCode(hand);
  if (pair === "A") {
    return "Pair of aces";
  }
  if (pair === "T") {
    return "Pair of tens";
  }
  if (pair) {
    return `Pair of ${pair}s`;
  }
  if (isSoft(hand.cards)) {
    return `Soft ${total}`;
  }
  return `Hard ${total}`;
}

function recommendationState() {
  const hand = currentHand();
  if (!state.roundActive && state.playerHands.length) {
    const summaries = state.playerHands.map((tableHand, index) => {
      const total = handValue(tableHand.cards);
      const totalLabel = total > 21 ? `bust ${total}` : total;
      const result = tableHand.result || "Complete";
      let amount = 0;
      if (tableHand.result === "Won") {
        amount = tableHand.blackjack ? tableHand.bet * 1.5 : tableHand.bet;
      } else if (tableHand.result === "Lost") {
        amount = -tableHand.bet;
      }

      const amountLabel = amount > 0
        ? `+${formatMoney(amount)}`
        : amount < 0
          ? `-${formatMoney(Math.abs(amount))}`
          : "$0";

      return `Hand ${index + 1}: ${result.toUpperCase()} ${amountLabel} on ${totalLabel}`;
    });
    const net = state.bankroll - state.roundStartingBankroll;
    const netAmount = formatMoney(Math.abs(net));
    const headline = net > 0 ? `Won ${netAmount}` : net < 0 ? `Lost ${netAmount}` : "Push";
    const netLabel = net > 0 ? `Net +${netAmount.slice(1)}` : net < 0 ? `Net -${netAmount.slice(1)}` : "Net $0";

    return {
      summary: {
        label: "Round Summary",
        action: headline,
        reason: `${summaries.join(" | ")} | ${netLabel}`,
        meta: "Source: Round summary"
      },
      basic: { action: "", reason: "", meta: "" },
      deviation: { action: "", reason: "", meta: "" },
      recommended: ""
    };
  }

  if (!hand || !state.dealerHand.length) {
    return {
      summary: { label: "", action: "", reason: "", meta: "" },
      basic: { action: "", reason: "", meta: "" },
      deviation: { action: "", reason: "", meta: "" },
      recommended: ""
    };
  }

  const tcRounded = Math.trunc(trueCount());
  const rawBaseAction = baseActionForHand(hand);
  const baseAction = actionLabel(rawBaseAction, hand);
  const displayedBaseAction = displayActionLabel(rawBaseAction, hand);
  const deviation = matchDeviation(hand, tcRounded);
  const dealerLabel = dealerUpcardValue() === 11 ? "A" : dealerUpcardValue();
  const summary = {
    label: "Hand Summary",
    action: `${handDescriptor(hand)} vs ${dealerLabel}`,
    reason: `Dealer upcard ${dealerLabel}. True count ${tcRounded >= 0 ? "+" : ""}${tcRounded}.`,
    meta: `Rules: ${currentRules().label}`
  };
  const basic = {
    action: displayedBaseAction,
    reason: `${handDescriptor(hand)} against dealer ${dealerLabel} calls for ${displayedBaseAction.toLowerCase()} under ${currentRules().label} basic strategy.`,
    meta: "Source: Rule-aware basic strategy"
  };

  if (deviation) {
    const deviatedAction = actionLabel(deviation.action, hand);
    const displayedDeviatedAction = displayActionLabel(deviation.action, hand);
    if (deviatedAction !== baseAction || deviation.kind === "insurance") {
      return {
        summary,
        basic,
        deviation: {
          action: deviation.kind === "insurance" ? `${displayedBaseAction} + Insurance` : displayedDeviatedAction,
          reason: `${deviation.reason} With ${handDescriptor(hand)} against dealer ${dealerLabel}, the index threshold is met at true count ${tcRounded >= 0 ? "+" : ""}${tcRounded}.`,
          meta: `Source: Hi-Lo index play (${deviation.code})`
        },
        recommended: "deviation"
      };
    }
  }

  return {
    summary,
    basic,
    deviation: {
      action: "No Deviation",
      reason: (() => {
        const threshold = deviationThresholdForHand(hand);
        if (!threshold) {
          return `No listed count-based departure applies for ${handDescriptor(hand)} vs dealer ${dealerLabel}. True count ${tcRounded >= 0 ? "+" : ""}${tcRounded} stays on the basic-strategy play.`;
        }
        if (typeof threshold.index === "number") {
          return `No deviation yet. For ${handDescriptor(hand)} vs dealer ${dealerLabel}, the deviation switches at true count ${threshold.index >= 0 ? "+" : ""}${threshold.index}. Current true count is ${tcRounded >= 0 ? "+" : ""}${tcRounded}.`;
        }
        return `No deviation yet. For ${handDescriptor(hand)} vs dealer ${dealerLabel}, the deviation switches at true count ${threshold.maxIndex}. Current true count is ${tcRounded >= 0 ? "+" : ""}${tcRounded}.`;
      })(),
      meta: "Source: Hi-Lo indexes"
    },
    recommended: "basic"
  };
}

function renderCard(card) {
  const cardElement = document.createElement("article");
  cardElement.className = `card ${["♥", "♦"].includes(card.suit) ? "red" : ""} ${card.faceUp ? "" : "back"}`.trim();

  if (!card.faceUp) {
    return cardElement;
  }

  const corner = document.createElement("div");
  corner.className = "card-corner";
  corner.textContent = `${card.label}${card.suit}`;

  const center = document.createElement("div");
  center.className = "card-center";
  center.textContent = card.suit;

  const footer = document.createElement("div");
  footer.className = "card-suit";
  footer.textContent = `${card.label}${card.suit}`;
  footer.style.justifySelf = "end";
  footer.style.alignSelf = "end";

  cardElement.append(corner, center, footer);
  return cardElement;
}

function handStatusText(hand) {
  const total = handValue(hand.cards);
  if (total > 21) {
    return `Bust (${total})`;
  }
  if (hand.finished && hand.stood) {
    return `Standing on ${total}`;
  }
  if (hand.hasDoubled) {
    return `Doubled to $${hand.bet}`;
  }
  return `Total ${total}`;
}

function renderPlayerHands() {
  elements.playerHands.innerHTML = "";

  if (!state.playerHands.length) {
    return;
  }

  state.playerHands.forEach((hand, index) => {
    const zone = document.createElement("section");
    zone.className = `hand-zone ${index === state.activeHandIndex && state.roundActive ? "active" : ""}`.trim();

    const header = document.createElement("div");
    header.className = "hand-header";

    const title = document.createElement("strong");
    title.textContent = `Hand ${index + 1}`;

    const status = document.createElement("span");
    status.className = "hand-subtext";
    status.textContent = handStatusText(hand);

    header.append(title, status);

    const cards = document.createElement("div");
    cards.className = "cards";
    hand.cards.forEach((card) => cards.appendChild(renderCard(card)));

    zone.append(header, cards);

    if (hand.result) {
      const result = document.createElement("div");
      result.className = `hand-result ${hand.resultClass}`.trim();
      result.textContent = hand.result;
      zone.appendChild(result);
    }

    elements.playerHands.appendChild(zone);
  });
}

function updateControls() {
  const hand = currentHand();
  const blackjackPendingResolution = hasOpeningBlackjack() && state.roundActive && !state.insuranceResolved;
  elements.insuranceButton.disabled = !canTakeInsurance();
  elements.hitButton.disabled = !state.roundActive || !hand || blackjackPendingResolution;
  elements.standButton.disabled = !state.roundActive || !hand || blackjackPendingResolution;
  elements.doubleButton.disabled = !canDouble(hand) || blackjackPendingResolution;
  elements.splitButton.disabled = !canSplit(hand) || blackjackPendingResolution;
  elements.dealButton.disabled = state.roundActive || state.bankroll < state.bet;
  elements.betInput.disabled = state.roundActive;
  elements.betUpButton.disabled = state.roundActive;
  elements.betDownButton.disabled = state.roundActive;
  elements.appMode.disabled = state.roundActive;
  elements.rulesSelect.disabled = state.roundActive || inDeviationMode();
  elements.dealBias.disabled = state.roundActive || inDeviationMode();
  elements.penetrationMode.disabled = state.roundActive || inDeviationMode();
  elements.penetrationValue.disabled = state.roundActive || inDeviationMode();
  if (isPromptOpen()) {
    elements.appMode.disabled = true;
    elements.dealButton.disabled = true;
    elements.insuranceButton.disabled = true;
    elements.hitButton.disabled = true;
    elements.standButton.disabled = true;
    elements.doubleButton.disabled = true;
    elements.splitButton.disabled = true;
    elements.newShoeButton.disabled = true;
    elements.dealBias.disabled = true;
  }
}

function updateStats() {
  elements.bankroll.textContent = formatMoney(state.bankroll);
  elements.currentBet.textContent = formatMoney(state.bet);
  elements.runningCount.textContent = state.runningCount;
  elements.handsPlayed.textContent = state.handsPlayed;
  elements.wins.textContent = state.wins;
  elements.losses.textContent = state.losses;
  elements.rulesSummary.textContent = inDeviationMode()
    ? `Deviation mode: dealing only indexed drill hands for ${RULESETS["double-2-s17-das"].label}. True counts are seeded within about 3 of the target index.`
    : `${currentRules().summary} ${penetrationSummary()}. ${dealBiasSummary()}.`;

  const decksRemaining = Math.max(state.shoe.length / 52, 0.25);
  elements.decksRemaining.textContent = decksRemaining.toFixed(1);
  const currentTrueCount = trueCount();
  elements.trueCount.textContent = currentTrueCount.toFixed(1);
  applyCountCardTone(elements.runningCountCard, state.runningCount);
  applyCountCardTone(elements.trueCountCard, currentTrueCount);

  const visibleDealerCards = state.dealerHand.filter((card) => card.faceUp);
  const dealerVisibleTotal = handValue(visibleDealerCards);
  const dealerFullTotal = handValue(state.dealerHand);
  elements.dealerTotal.textContent = state.dealerHidden
    ? `Visible: ${dealerVisibleTotal}`
    : `Total: ${dealerFullTotal}`;

  elements.dealerCards.innerHTML = "";
  state.dealerHand.forEach((card) => elements.dealerCards.appendChild(renderCard(card)));
  renderPlayerHands();

  elements.playerStatus.textContent = state.playerHands.length
    ? `Hand ${state.activeHandIndex + 1} of ${state.playerHands.length}`
    : "Hand 1 of 1";

  const recommendation = recommendationState();
  elements.summaryLabel.textContent = recommendation.summary.label || "";
  elements.summaryAction.textContent = recommendation.summary.action || "";
  elements.summaryReason.textContent = recommendation.summary.reason || "";
  elements.summaryMeta.textContent = recommendation.summary.meta || "";
  elements.basicAction.textContent = recommendation.basic.action || "";
  elements.basicReason.textContent = recommendation.basic.reason || "";
  elements.basicMeta.textContent = recommendation.basic.meta || "";
  elements.deviationAction.textContent = recommendation.deviation.action || "";
  elements.deviationReason.textContent = recommendation.deviation.reason || "";
  elements.deviationMeta.textContent = recommendation.deviation.meta || "";
  elements.basicCard.classList.toggle("recommended", recommendation.recommended === "basic");
  elements.deviationCard.classList.toggle("recommended", recommendation.recommended === "deviation");

  updateControls();
}

function advanceToNextHand() {
  for (let i = state.activeHandIndex + 1; i < state.playerHands.length; i += 1) {
    if (!state.playerHands[i].finished) {
      state.activeHandIndex = i;
      elements.roundStatus.textContent = `Hand ${i + 1} is up.`;
      updateStats();
      return;
    }
  }

  dealerTurn();
}

function settleFinishedHands() {
  const dealerTotal = handValue(state.dealerHand);
  let pushCount = 0;
  let winCount = 0;
  let lossCount = 0;

  state.playerHands.forEach((hand) => {
    const total = handValue(hand.cards);
    state.handsPlayed += 1;

    if (hand.busted) {
      hand.result = "Lost";
      hand.resultClass = "loss";
      state.losses += 1;
      lossCount += 1;
      return;
    }

    if (hand.blackjack && !isBlackjack(state.dealerHand)) {
      hand.result = "Won";
      hand.resultClass = "win";
      state.bankroll += Math.floor(hand.bet * 2.5);
      state.wins += 1;
      winCount += 1;
      return;
    }

    if (dealerTotal > 21 || total > dealerTotal) {
      hand.result = "Won";
      hand.resultClass = "win";
      state.bankroll += hand.bet * 2;
      state.wins += 1;
      winCount += 1;
      return;
    }

    if (total === dealerTotal) {
      hand.result = "Push";
      hand.resultClass = "push";
      state.bankroll += hand.bet;
      pushCount += 1;
      return;
    }

    hand.result = "Lost";
    hand.resultClass = "loss";
    state.losses += 1;
    lossCount += 1;
  });

  state.roundActive = false;
  state.dealerHidden = false;
  state.bet = sanitizeBet(elements.betInput.value);
  elements.betInput.value = String(state.bet);

  const summaryParts = [];
  if (winCount) {
    summaryParts.push(`${winCount} win${winCount > 1 ? "s" : ""}`);
  }
  if (pushCount) {
    summaryParts.push(`${pushCount} push${pushCount > 1 ? "es" : ""}`);
  }
  if (lossCount) {
    summaryParts.push(`${lossCount} loss${lossCount > 1 ? "es" : ""}`);
  }
  if (state.insuranceTaken) {
    summaryParts.push(state.insuranceBet > 0 ? "insurance paid" : "insurance lost");
  }

  const message = dealerTotal > 21
    ? `Dealer busts at ${dealerTotal}. ${summaryParts.join(", ")}.`
    : `Dealer finishes on ${dealerTotal}. ${summaryParts.join(", ")}.`;

  elements.roundStatus.textContent = message;
  addLog(message);
  updateStats();
}

function dealerTurn() {
  revealDealerHoleCard();
  state.dealerHidden = false;

  while (dealerShouldHit()) {
    state.dealerHand.push(drawCard());
  }

  settleFinishedHands();
}

function resolveDealerPeek() {
  revealDealerHoleCard();
  const dealerHasBlackjack = isBlackjack(state.dealerHand);
  const playerHasBlackjack = isBlackjack(state.playerHands[0].cards);
  state.insuranceResolved = true;
  state.insuranceOffered = false;

  if (state.insuranceTaken) {
    if (dealerHasBlackjack) {
      state.bankroll += state.insuranceBet * 3;
      addLog(`Insurance paid ${formatMoney(state.insuranceBet * 2)}.`);
    } else {
      addLog(`Insurance lost for ${formatMoney(state.insuranceBet)}.`);
      state.insuranceBet = 0;
    }
  }

  if (!dealerHasBlackjack && !playerHasBlackjack) {
    state.dealerHand[1].faceUp = false;
    state.runningCount -= hiLoValue(state.dealerHand[1]);
    state.dealerHidden = true;
    elements.roundStatus.textContent = state.insuranceTaken ? "Dealer has no blackjack. Your move." : "Your move.";
    return false;
  }

  state.dealerHidden = false;
  state.playerHands[0].blackjack = playerHasBlackjack;
  state.playerHands[0].finished = true;
  settleFinishedHands();
  return true;
}

function ensureDealerPeekResolved() {
  if (!state.insuranceResolved) {
    return resolveDealerPeek();
  }
  return false;
}

function startRound() {
  if (state.roundActive || state.bankroll < state.bet) {
    return;
  }

  if (inDeviationMode()) {
    const deviation = buildDeviationRound();
    addLog(`Deviation drill dealt: ${deviation.code} at true count ${trueCount().toFixed(1)}.`);
    updateStats();
    if (dealerUpcardValue() === 11) {
      promptInsuranceDecision();
      return;
    }
    if (hasOpeningBlackjack()) {
      resolveDealerPeek();
      return;
    }
    if (dealerUpcardValue() === 10 && resolveDealerPeek()) {
      return;
    }
    return;
  }

  const openingBet = state.bet;
  state.roundStartingBankroll = state.bankroll;
  state.bankroll -= openingBet;
  state.playerHands = [makeHand([drawCard(), drawCard()], openingBet)];
  state.activeHandIndex = 0;
  state.dealerHand = [drawCard(), drawCard(false)];
  state.roundActive = true;
  state.dealerHidden = true;
  state.insuranceOffered = dealerUpcardValue() === 11;
  state.insuranceResolved = ![10, 11].includes(dealerUpcardValue());
  state.insuranceTaken = false;
  state.insuranceBet = 0;
  elements.roundStatus.textContent = state.insuranceOffered ? "Insurance available." : "Hand 1 is live.";
  addLog(`New ${currentRules().label} round dealt for $${openingBet}.`);
  updateStats();

  if (dealerUpcardValue() === 11) {
    promptInsuranceDecision();
    return;
  }

  if (hasOpeningBlackjack()) {
    resolveDealerPeek();
    return;
  }

  if (dealerUpcardValue() === 10 && resolveDealerPeek()) {
    return;
  }
}

function finishCurrentHand(reason) {
  const hand = currentHand();
  if (!hand) {
    return;
  }

  hand.finished = true;
  hand.stood = reason === "stand";

  if (reason === "bust") {
    hand.busted = true;
    addLog(`Hand ${state.activeHandIndex + 1} busted at ${handValue(hand.cards)}.`);
  }

  advanceToNextHand();
}

function playerHit() {
  const hand = currentHand();
  if (!hand || !state.roundActive) {
    return;
  }
  maybeWarnIncorrectAction("Hit");

  if (ensureDealerPeekResolved()) {
    return;
  }

  hand.cards.push(drawCard());
  const total = handValue(hand.cards);

  if (total > 21) {
    finishCurrentHand("bust");
  } else if (total === 21) {
    addLog(`Hand ${state.activeHandIndex + 1} made 21 and auto-stood.`);
    finishCurrentHand("stand");
  } else {
    updateStats();
  }
}

function playerStand() {
  if (!state.roundActive) {
    return;
  }
  maybeWarnIncorrectAction("Stand");
  if (ensureDealerPeekResolved()) {
    return;
  }
  finishCurrentHand("stand");
}

function playerDouble() {
  const hand = currentHand();
  if (!canDouble(hand)) {
    return;
  }
  maybeWarnIncorrectAction("Double");

  if (ensureDealerPeekResolved()) {
    return;
  }

  state.bankroll -= hand.bet;
  hand.bet *= 2;
  hand.hasDoubled = true;
  addLog(`Hand ${state.activeHandIndex + 1} doubled to $${hand.bet}.`);
  hand.cards.push(drawCard());

  if (handValue(hand.cards) > 21) {
    finishCurrentHand("bust");
    return;
  }

  if (handValue(hand.cards) === 21) {
    addLog(`Hand ${state.activeHandIndex + 1} made 21 on the double.`);
  }

  hand.finished = true;
  hand.stood = true;
  advanceToNextHand();
}

function playerSplit() {
  const hand = currentHand();
  if (!canSplit(hand)) {
    return;
  }
  maybeWarnIncorrectAction("Split");

  if (ensureDealerPeekResolved()) {
    return;
  }

  const pairCode = handPairCode(hand);
  state.bankroll -= hand.bet;

  const firstCard = hand.cards[0];
  const secondCard = hand.cards[1];
  const firstHand = makeHand([firstCard, drawCard()], hand.bet, {
    isSplitAceHand: pairCode === "A",
    splitOrigin: pairCode
  });
  const secondHand = makeHand([secondCard, drawCard()], hand.bet, {
    isSplitAceHand: pairCode === "A",
    splitOrigin: pairCode
  });

  state.playerHands.splice(state.activeHandIndex, 1, firstHand, secondHand);
  addLog(`Hand ${state.activeHandIndex + 1} split ${pairCode === "T" ? "tens" : pairCode}s.`);
  if (pairCode === "A") {
    firstHand.finished = true;
    firstHand.stood = true;
    secondHand.finished = true;
    secondHand.stood = true;
    elements.roundStatus.textContent = "Split aces each receive one card only.";
    addLog("Split aces were locked after one card each.");
    updateStats();
    dealerTurn();
    return;
  }

  elements.roundStatus.textContent = `Split made. Hand ${state.activeHandIndex + 1} goes first.`;
  updateStats();
}

function resetShoe() {
  createShoe();
  resetTableState();
  elements.roundStatus.textContent = `${currentRules().label} shoe ready.`;
  addLog(`A fresh ${currentRules().label} shoe is in play.`);
  updateStats();
}

function confirmNewShoe() {
  openPrompt({
    title: "New Shoe",
    message: "Start a new shoe? This will clear the current round.",
    onConfirm: resetShoe
  });
}

function takeInsurance() {
  if (!canTakeInsurance()) {
    return;
  }
  if (!shouldTakeInsurance()) {
    openPrompt({
      title: "Incorrect Move",
      message: "You chose Insurance, but the correct move here was No Insurance.",
      onConfirm: () => {},
      confirmLabel: "OK"
    });
  }

  state.insuranceBet = currentHand().bet / 2;
  state.bankroll -= state.insuranceBet;
  state.insuranceTaken = true;
  const decisionMessage = insuranceDecisionMessage(true);
  elements.roundStatus.textContent = `Insurance placed for ${formatMoney(state.insuranceBet)}. ${decisionMessage}`;
  addLog(`Insurance placed for ${formatMoney(state.insuranceBet)}.`);
  addLog(decisionMessage);
  updateStats();
  resolveDealerPeek();
}

function promptInsuranceDecision() {
  if (dealerUpcardValue() !== 11 || !state.insuranceOffered || state.insuranceResolved) {
    return false;
  }

  openPrompt({
    title: "Insurance",
    message: hasOpeningBlackjack()
      ? "You have blackjack and the dealer shows an Ace. Take insurance?"
      : "Dealer shows an Ace. Take insurance?",
    onConfirm: takeInsurance,
    onCancel: () => {
      if (shouldTakeInsurance()) {
        openPrompt({
          title: "Incorrect Move",
          message: "You chose No Insurance, but the correct move here was Insurance.",
          onConfirm: () => {
            const decisionMessage = insuranceDecisionMessage(false);
            elements.roundStatus.textContent = decisionMessage;
            addLog(decisionMessage);
            resolveDealerPeek();
          },
          confirmLabel: "OK"
        });
        return;
      }
      const decisionMessage = insuranceDecisionMessage(false);
      elements.roundStatus.textContent = decisionMessage;
      addLog(decisionMessage);
      resolveDealerPeek();
    }
  });
  return true;
}

function sanitizeBet(value) {
  const numeric = Number.parseInt(String(value).replace(/[^0-9]/g, ""), 10);
  if (!Number.isFinite(numeric) || numeric <= 0) {
    return 10;
  }
  return Math.max(10, Math.round(numeric / 10) * 10);
}

function syncBet(value) {
  state.bet = sanitizeBet(value);
  elements.betInput.value = String(state.bet);
  elements.currentBet.textContent = formatMoney(state.bet);
  updateControls();
}

elements.betInput.addEventListener("change", (event) => {
  syncBet(event.target.value);
});

elements.betUpButton.addEventListener("click", () => {
  syncBet(state.bet + 10);
});

elements.betDownButton.addEventListener("click", () => {
  syncBet(Math.max(10, state.bet - 10));
});

elements.appMode.addEventListener("change", (event) => {
  state.appMode = event.target.value;
  resetSession();
});

elements.rulesSelect.addEventListener("change", (event) => {
  state.rulesKey = event.target.value;
  state.penetrationValue = sanitizePenetrationValue(state.penetrationValue, state.penetrationMode);
  syncPenetrationUi();
  resetShoe();
});

elements.dealBias.addEventListener("change", (event) => {
  state.dealBias = event.target.value;
  if (!state.roundActive) {
    updateStats();
  }
});

elements.penetrationMode.addEventListener("change", (event) => {
  state.penetrationMode = event.target.value;
  state.penetrationValue = sanitizePenetrationValue(state.penetrationValue, state.penetrationMode);
  syncPenetrationUi();
  if (!state.roundActive) {
    updateStats();
  }
});

elements.penetrationValue.addEventListener("change", (event) => {
  state.penetrationValue = sanitizePenetrationValue(event.target.value, state.penetrationMode);
  syncPenetrationUi();
  if (!state.roundActive) {
    updateStats();
  }
});

elements.dealButton.addEventListener("click", startRound);
elements.insuranceButton.addEventListener("click", takeInsurance);
elements.hitButton.addEventListener("click", playerHit);
elements.standButton.addEventListener("click", playerStand);
elements.doubleButton.addEventListener("click", playerDouble);
elements.splitButton.addEventListener("click", playerSplit);
elements.newShoeButton.addEventListener("click", confirmNewShoe);
elements.overlayConfirmButton.addEventListener("click", confirmPrompt);
elements.overlayCancelButton.addEventListener("click", cancelPrompt);

document.addEventListener("keydown", (event) => {
  const target = event.target;
  if (target instanceof HTMLElement && (target.tagName === "INPUT" || target.tagName === "TEXTAREA" || target.isContentEditable)) {
    return;
  }

  const key = event.key.toLowerCase();
  if (isPromptOpen()) {
    if (key === "enter" || key === "y") {
      event.preventDefault();
      confirmPrompt();
    } else if (key === "escape" || key === "n") {
      event.preventDefault();
      cancelPrompt();
    }
    return;
  }

  if (event.key === "ArrowUp" && !state.roundActive) {
    event.preventDefault();
    syncBet(state.bet + 10);
  } else if (event.key === "ArrowDown" && !state.roundActive) {
    event.preventDefault();
    syncBet(Math.max(10, state.bet - 10));
  } else if (key === "l" && !elements.dealButton.disabled) {
    startRound();
  } else if (key === "n" && !elements.newShoeButton.disabled) {
    confirmNewShoe();
  } else if (key === "i" && !elements.insuranceButton.disabled) {
    takeInsurance();
  } else if (key === "h" && !elements.hitButton.disabled) {
    playerHit();
  } else if (key === "s" && !elements.standButton.disabled) {
    playerStand();
  } else if (key === "d" && !elements.doubleButton.disabled) {
    playerDouble();
  } else if (key === "p" && !elements.splitButton.disabled) {
    playerSplit();
  }
});

elements.appMode.value = state.appMode;
elements.rulesSelect.value = state.rulesKey;
elements.dealBias.value = state.dealBias;
syncPenetrationUi();
syncBet(state.bet);
resetShoe();
