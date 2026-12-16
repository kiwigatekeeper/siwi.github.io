let questions = [
  { question: "What colour do you get when you mix blue and yellow?", answers: ["Green", "Purple", "Orange"], correct: "Green" },
  { question: "How many legs does a spider have?", answers: ["6", "8", "10"], correct: "8" },
  { question: "Which planet is closest to the Sun?", answers: ["Earth", "Mars", "Mercury"], correct: "Mercury" }
];

let current = 0;
let score = 0;

function showQuestion() {
  let q = questions[current];
  document.getElementById("question").textContent = q.question;

  let answersBox = document.getElementById("answers");
  answersBox.innerHTML = "";

  q.answers.forEach(function(answer) {
    let button = document.createElement("button");
    button.textContent = answer;
    button.addEventListener("click", function() {
      checkAnswer(answer);
    });
    answersBox.appendChild(button);
  });
}

function checkAnswer(answer) {
  if (answer === questions[current].correct) {
    score = score + 1;
    document.getElementById("feedback").textContent = "Correct! ✅";
  } else {
    document.getElementById("feedback").textContent = "Oops! The answer was " + questions[current].correct + " ❌";
  }

  document.getElementById("score").textContent = "Score: " + score;
  current = current + 1;

  if (current < questions.length) {
    showQuestion();
  } else {
    document.getElementById("question").textContent = "Finished! You got " + score + " out of " + questions.length + " 🏆";
    document.getElementById("answers").innerHTML = "";
  }
}

showQuestion();