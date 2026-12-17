"use strict";
function render(values) {
  const [budget,spent,reserve,price,fees] = values;
  const available = budget - spent - reserve;
  const total = price + fees;
  const margin = available - total;
  const pickup = available - price;
  get("headline").textContent = available < 0 ? "Short by " + usd(-available) + " before this gift" :
    margin === 0 ? "Exact fit" : margin < 0 ? "You’re " + usd(-margin) + " over." : usd(margin) + " left";
  get("cost").textContent = available < 0 ?
    "Your spending and the amount set aside already exceed your gift budget. Review those amounts first." :
    "You have " + usd(available) + " for this gift. " + (fees ? "Delivered, it costs " : "With no extra fees, it costs ") + usd(total) + ".";
  get("alternative").textContent = available < 0 ? "" : fees === 0 ?
    (margin < 0 ? "Even without fees, the gift exceeds your limit." : "You can still keep " + usd(reserve) + " for the other gifts.") :
    pickup < 0 ? "Even with free pickup, you’d be " + usd(-pickup) + " over." :
    pickup === 0 ? "At the same price with free pickup, the gift would fit exactly." :
    "At the same price with free pickup, you’d have " + usd(pickup) + " left for extras and still keep " + usd(reserve) + " for the other gifts.";
  get("pickup").hidden = available < 0 || fees === 0;
}
document.getElementById("pickup").onclick = () => {get("fees").value = "0.00"; check(true);};
