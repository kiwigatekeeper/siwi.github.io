let clicks = 0;
let colors = ["lightblue", "pink", "lightgreen", "yellow", "violet", "orange"];

document.getElementById("magicButton").addEventListener("click", function() {
  clicks = clicks + 1;
  document.getElementById("message").textContent = "You clicked " + clicks + " times! 🎉";

  let randomNumber = Math.floor(Math.random() * colors.length);
  document.body.style.backgroundColor = colors[randomNumber];
});