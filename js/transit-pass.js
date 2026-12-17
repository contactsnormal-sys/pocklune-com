"use strict";
function render(values) {
  const [days, rides, fare, pass, budget] = values;
  const daily = rides * fare;
  const singles = daily * days;
  const left = budget - Math.min(pass, singles);
  const diff = usd(Math.abs(pass - singles));
  get("headline").textContent = pass === singles ? "Same cost" :
    (pass < singles ? "The pass saves " : "Single rides save ") + diff;
  get("cost").textContent = "At " + days + (days === 1 ? " day" : " days") +
    ", single rides cost " + usd(singles) + ". The pass costs " + usd(pass) + ".";
  get("margin").textContent = left < 0 ? "You’re " + usd(-left) + " short even at the lowest cost." :
    (left === 0 ? "Exact fit for your transit budget." : usd(left) + " left in your transit budget at the lowest cost.");
  let threshold;
  if (daily === 0) {
    threshold = pass === 0 ? "Both options cost zero at any number of days." : "Single rides are free. The pass never costs less.";
  } else {
    const first = Math.floor(pass / daily) + 1;
    const tie = pass % daily === 0 && first <= 32 ?
      "At " + (first - 1) + (first === 2 ? " day" : " days") + " both cost " + usd(pass) + ". " : "";
    threshold = tie + (first > 31 ? "The pass never costs less within 31 days." :
      "The pass costs less from day " + first + ".");
  }
  get("threshold").textContent = threshold;
}
document.getElementById("sixteen").onclick = () => {get("days").value = "16"; check(true);};
