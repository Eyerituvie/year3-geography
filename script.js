const questionSets = {
  easy: [
    {
      text: "Which direction does the sun rise?",
      answers: ["East", "West", "North"],
      correct: "East"
    },
    {
      text: "What is a very large area of salty water called?",
      answers: ["Ocean", "Hill", "City"],
      correct: "Ocean"
    },
    {
      text: "Which action helps look after Earth?",
      answers: ["Littering", "Recycling", "Wasting water"],
      correct: "Recycling"
    }
  ],
  medium: [
    {
      text: "What does a map key help you understand?",
      answers: ["Map symbols", "The weather", "The time"],
      correct: "Map symbols"
    },
    {
      text: "Which landform is usually high with a peak?",
      answers: ["Valley", "Mountain", "Beach"],
      correct: "Mountain"
    },
    {
      text: "Which one is a human-made feature?",
      answers: ["River", "Forest", "Bridge"],
      correct: "Bridge"
    }
  ],
  hard: [
    {
      text: "Which imaginary line divides Earth into north and south?",
      answers: ["The Equator", "The Prime Meridian", "The coast"],
      correct: "The Equator"
    },
    {
      text: "The Sahara Desert is on which continent?",
      answers: ["Asia", "Africa", "Europe"],
      correct: "Africa"
    },
    {
      text: "What direction is opposite south-west?",
      answers: ["North-east", "South-east", "North-west"],
      correct: "North-east"
    }
  ]
};

const topicTips = {
  "Map Skills": "Maps use a key to explain symbols. Use north, south, east and west to describe directions!",
  "Land & Sea": "Mountains are high areas of land. Oceans are huge bodies of salty water that cover much of Earth.",
  "Looking After Earth": "You can help by recycling, saving water, walking or cycling, and caring for plants and wildlife."
};

const countryAnswers = {
  1: "Mexico",
  2: "Brazil",
  3: "Ghana",
  4: "France",
  5: "Nepal",
  6: "Philippines",
  7: "India",
  8: "UK",
  9: "Poland",
  10: "Pakistan"
};

const maxMapAttempts = 5;
const mapAttempts = {};
Object.keys(countryAnswers).forEach((number) => {
  mapAttempts[number] = 0;
});
const solvedMapSpots = new Set();
const exhaustedMapSpots = new Set();

let currentQuestion = 0;
let questions = questionSets.easy;
let answerTimer;
let selectedMapMarker = null;

const questionText = document.querySelector("#questionText");
const questionNumber = document.querySelector("#questionNumber");
const questionTotal = document.querySelector("#questionTotal");
const answersContainer = document.querySelector("#answers");
const feedback = document.querySelector("#feedback");
const dialog = document.querySelector("#topicDialog");
const difficultyButtons = [...document.querySelectorAll(".difficulty-button")];
const mapMarkers = [...document.querySelectorAll(".map-marker")];
const mapFeedback = document.querySelector("#mapFeedback");

function showQuestion() {
  const question = questions[currentQuestion];
  questionText.textContent = question.text;
  questionNumber.textContent = currentQuestion + 1;
  questionTotal.textContent = questions.length;
  feedback.textContent = "";
  answersContainer.innerHTML = "";

  question.answers.forEach((answer) => {
    const button = document.createElement("button");
    button.type = "button";
    button.textContent = answer;
    button.dataset.answer = answer;
    answersContainer.appendChild(button);
  });
}

difficultyButtons.forEach((button) => {
  button.addEventListener("click", () => {
    window.clearTimeout(answerTimer);
    questions = questionSets[button.dataset.level];
    currentQuestion = 0;
    difficultyButtons.forEach((levelButton) => {
      levelButton.setAttribute("aria-pressed", String(levelButton === button));
    });
    showQuestion();
  });
});

answersContainer.addEventListener("click", (event) => {
  const button = event.target.closest("button");
  if (!button) return;

  const question = questions[currentQuestion];
  const buttons = [...answersContainer.querySelectorAll("button")];
  buttons.forEach((item) => {
    item.disabled = true;
  });

  if (button.dataset.answer === question.correct) {
    button.classList.add("correct");
    feedback.textContent = "Super work — that’s correct!";
  } else {
    button.classList.add("wrong");
    buttons.find((item) => item.dataset.answer === question.correct)?.classList.add("correct");
    feedback.textContent = "Good try — the correct answer is marked.";
  }

  answerTimer = window.setTimeout(() => {
    currentQuestion = (currentQuestion + 1) % questions.length;
    showQuestion();
  }, 1800);
});

function selectMapMarker(marker) {
  selectedMapMarker = marker.dataset.number;
  mapMarkers.forEach((item) => {
    item.setAttribute("aria-pressed", String(item === marker));
  });
  document.querySelectorAll(".map-answer").forEach((answerBox) => {
    answerBox.classList.toggle("selected", answerBox.dataset.number === selectedMapMarker);
  });

  if (solvedMapSpots.has(selectedMapMarker)) {
    mapFeedback.textContent = `Spot ${selectedMapMarker} is already correct.`;
  } else if (exhaustedMapSpots.has(selectedMapMarker)) {
    mapFeedback.textContent = `No tries left. Spot ${selectedMapMarker} is ${countryAnswers[selectedMapMarker]}.`;
  } else {
    const triesLeft = maxMapAttempts - mapAttempts[selectedMapMarker];
    mapFeedback.textContent = `Spot ${selectedMapMarker} selected. Choose its country. You have ${triesLeft} ${triesLeft === 1 ? "try" : "tries"} left.`;
  }
}

document.querySelector(".map-markers").addEventListener("click", (event) => {
  const marker = event.target.closest(".map-marker");
  if (marker) selectMapMarker(marker);
});

document.querySelector(".map-markers").addEventListener("keydown", (event) => {
  if (event.key !== "Enter" && event.key !== " ") return;
  const marker = event.target.closest(".map-marker");
  if (!marker) return;
  event.preventDefault();
  marker.click();
});

document.querySelectorAll(".country-choice").forEach((choice) => {
  choice.addEventListener("click", () => {
    if (selectedMapMarker === null) {
      mapFeedback.textContent = "First click a numbered spot on the map.";
      return;
    }

    if (solvedMapSpots.has(selectedMapMarker)) {
      mapFeedback.textContent = `Spot ${selectedMapMarker} is already correct. Choose another spot.`;
      return;
    }

    if (exhaustedMapSpots.has(selectedMapMarker)) {
      mapFeedback.textContent = `No tries left. Spot ${selectedMapMarker} is ${countryAnswers[selectedMapMarker]}.`;
      return;
    }

    const answerBox = document.querySelector(`.map-answer[data-number="${selectedMapMarker}"]`);
    const answerInput = answerBox.querySelector("input");
    const country = choice.dataset.country;
    const isCorrect = countryAnswers[selectedMapMarker] === country;
    mapAttempts[selectedMapMarker] += 1;
    answerInput.value = country;
    answerBox.classList.remove("selected");

    if (isCorrect) {
      solvedMapSpots.add(selectedMapMarker);
      answerBox.classList.remove("incorrect", "revealed");
      answerBox.classList.add("correct");
      mapFeedback.textContent = `Correct! ${country} is spot ${selectedMapMarker}.`;
      return;
    }

    answerBox.classList.remove("correct", "revealed");
    if (mapAttempts[selectedMapMarker] >= maxMapAttempts) {
      exhaustedMapSpots.add(selectedMapMarker);
      answerInput.value = countryAnswers[selectedMapMarker];
      answerBox.classList.remove("incorrect");
      answerBox.classList.add("revealed");
      mapFeedback.textContent = `No tries left. Spot ${selectedMapMarker} is ${countryAnswers[selectedMapMarker]}.`;
      return;
    }

    answerBox.classList.add("incorrect");
    const triesLeft = maxMapAttempts - mapAttempts[selectedMapMarker];
    mapFeedback.textContent = `Not quite! You have ${triesLeft} ${triesLeft === 1 ? "try" : "tries"} left for spot ${selectedMapMarker}. Try another country.`;
  });
});

document.querySelectorAll(".map-answer input").forEach((input) => {
  input.addEventListener("input", () => {
    const answerBox = input.closest(".map-answer");
    answerBox.classList.remove("correct", "incorrect");
  });
});

document.querySelectorAll(".card-button").forEach((button) => {
  button.addEventListener("click", () => {
    const topic = button.dataset.topic;
    document.querySelector("#dialogTitle").textContent = topic;
    document.querySelector("#dialogText").textContent = topicTips[topic];
    dialog.showModal();
  });
});

document.querySelector(".close-dialog").addEventListener("click", () => dialog.close());

showQuestion();