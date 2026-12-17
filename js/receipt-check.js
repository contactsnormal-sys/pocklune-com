"use strict";
const choices = document.querySelectorAll(".choice");
for (const choice of choices) {
  choice.onclick = () => {
    for (const other of choices) other.setAttribute("aria-pressed", String(other === choice));
    document.getElementById("feedback").textContent = choice.id === "paint"
      ? "That’s the match. Keep the December 3 entry. Adding the receipt again would make your envelope show $18.50 more spending than actually happened."
      : "Same amount, different date and item. The December 6 purchase was brushes. Look for paint on December 3.";
  };
}
document.getElementById("choices").hidden = false;
