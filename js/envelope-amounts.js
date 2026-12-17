"use strict";
const get = id => document.getElementById(id);
const fields = Array.from(document.querySelectorAll("input"));
const defaults = fields.map(field => field.defaultValue);
const dollars = new Intl.NumberFormat("en-US", {style:"currency", currency:"USD"});
const usd = cents => dollars.format(cents / 100);

function cents(field) {
  const amount = field.value.trim();
  if (!/^\d{1,9}(?:\.\d{1,2})?$/.test(amount)) return null;
  const [whole, fraction = ""] = amount.split(".");
  return Number(whole) * 100 + Number(fraction.padEnd(2, "0"));
}

function clearResult() {
  get("result").hidden = true;
  get("prompt").hidden = false;
  get("error").textContent = "";
  fields.forEach(field => field.removeAttribute("aria-invalid"));
}

function check(focus) {
  clearResult();
  const values = fields.map((field,index) => {
    if (field.id !== 'days' && field.id !== 'rides') return cents(field);
    const value = field.value.trim();
    if (!/^\d+$/.test(value)) return null;
    const n = Number(value);
    return (index === 0 ? n <= 31 : n >= 1 && n <= 999) ? n : null;
  });
  const invalid = values.indexOf(null);
  if (invalid !== -1) {
    const field = fields[invalid];
    field.setAttribute("aria-invalid","true");
    get("error").textContent = field.labels[0].querySelector("span").textContent +
      (field.id === "days" ? " must be a whole number from 0 to 31." :
       field.id === "rides" ? " must be a whole number from 1 to 999." :
       " needs a USD amount from 0 to 999999999.99. Use digits and up to two decimal places.");
    field.focus();
    return;
  }
  render(values);
  get("prompt").hidden = true;
  get("result").hidden = false;
  if (focus) get("headline").focus();
}
fields.forEach(field => {
  field.addEventListener("input",clearResult);
  field.addEventListener("keydown",event => {if(event.key === "Enter") check(true);});
});
get("check").onclick = () => check(true);

get("reset").onclick = () => {
  fields.forEach((field,index) => {field.value = defaults[index];});
  check(false);
  fields[0].focus();
};
check(false);
get("tool").hidden = false;
