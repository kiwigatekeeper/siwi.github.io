// =====================================================
//  CASTOMIZE PRICES
//  One card per country. The search bar finds a card, or adds any country in the world.
//  Everyone sees the prices written in our-prices.js.
//  What a visitor changes is saved in their own browser only: nothing is sent to the website.
//  Needs: data.js, world.js, our-prices.js and script.js (partNames, bodyParts, typeBadge)
// =====================================================

let priceKey = "castomize-prices";      // the name of our "drawer" in the browser
let flagFolder = "https://cdn.jsdelivr.net/npm/circle-flags@2.8.3/flags/";

let section = document.getElementById("ourPrices");
let editSwitch = document.getElementById("editSwitch");
let priceList = document.getElementById("priceList");
let priceSearch = document.getElementById("priceSearch");
let picker = document.getElementById("countryPicker");
let priceMessage = document.getElementById("priceMessage");
let priceFile = document.getElementById("priceFile");
let compareBox = document.getElementById("compareBox");

// ---------- Small helpers ----------

// Makes an element, with its text. Text typed by people never becomes HTML.
function make(tag, className, text) {
  let element = document.createElement(tag);
  if (className) element.className = className;
  if (text) element.textContent = text;
  return element;
}

// 1014.77 becomes S$1 014,77 (like everywhere else on the page)
function formatPrice(number) {
  let parts = number.toFixed(2).split(".");
  return "S$" + parts[0].replace(/\B(?=(\d{3})+(?!\d))/g, " ") + "," + parts[1];
}

// Understands 120 / 120,50 / 120.50 / 1 014,77 / 1,014.77 / S$120
// Gives null when it is empty, and NaN when it is not a price
function readPrice(text) {
  let clean = String(text === null || text === undefined ? "" : text).replace(/S?\$|SGD|\s/gi, "");
  if (clean === "") return null;
  if (!/^\d[\d.,]*$/.test(clean)) return NaN;
  let last = Math.max(clean.lastIndexOf(","), clean.lastIndexOf("."));
  let decimals = last === -1 ? "" : clean.slice(last + 1);
  if (decimals.length === 3 || last === -1) return Number(clean.replace(/[.,]/g, ""));   // 1,500 = 1500
  if (decimals.length > 3) return NaN;
  return Number(clean.slice(0, last).replace(/[.,]/g, "") + "." + decimals);
}

// The message that slides in at the top of the screen. Problems stay until the next message.
let messageTimer;
function say(text, isProblem) {
  clearTimeout(messageTimer);
  priceMessage.textContent = text;
  priceMessage.classList.toggle("problem", Boolean(isProblem));
  priceMessage.classList.toggle("show", text !== "");
  if (!isProblem) messageTimer = setTimeout(function() { priceMessage.classList.remove("show"); }, 5000);
}

// Small movements, except for people who asked their computer for less motion
let calm = window.matchMedia("(prefers-reduced-motion: reduce)");
let bounce = "cubic-bezier(0.34, 1.4, 0.64, 1)";
function animate(element, steps, time) {
  if (!calm.matches) return element.animate(steps, { duration: time, easing: bounce });
}

// ---------- Every country in the world ----------

// Côte d'Ivoire becomes cote d ivoire: no capitals, no accents
function plain(text) {
  return text.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^\p{L}\p{N}]+/gu, " ").trim();
}

// Each country answers to its name, its short names, and its English and French official names
let languages = ["en", "fr"].map(function(language) { return new Intl.DisplayNames([language], { type: "region" }); });
let world = worldCountries.map(function(entry) {
  let names = [entry[1]].concat(otherNames[entry[0]] || [], languages.map(function(l) { return l.of(entry[0].toUpperCase()); }));
  return { code: entry[0], name: entry[1], names: names.map(plain) };
});

function findCountry(text) {
  return world.find(function(c) { return c.names.includes(plain(text)); });
}

// 0 = exactly this name, 1 = starts with the text, 2 = one of its words does,
// 3 = contains it, 4 = a letter is missing, 9 = no. The name we show beats the other names by half a point.
function matchLevel(country, text) {
  let missing = new RegExp("^" + text.split("").join(".*"), "u");
  return Math.min.apply(null, country.names.map(function(name, i) {
    let half = i === 0 ? 0 : 0.5;
    if (name === text) return half;
    if (name.startsWith(text)) return 1 + half;
    if (name.includes(" " + text)) return 2 + half;
    if (name.includes(text)) return 3 + half;
    return text.length > 3 && missing.test(name) ? 4 + half : 9;
  }));
}

function searchWorld(text) {
  let typed = plain(text);
  if (!typed) return world;
  let found = world.map(function(c) { return { country: c, level: matchLevel(c, typed) }; });
  let best = Math.min.apply(null, found.map(function(f) { return f.level; }));
  return found
    .filter(function(f) { return f.level < 9 && (f.level < 4 || best >= 4); })
    .sort(function(a, b) { return a.level - b.level; })      // same level: stays in A to Z order
    .map(function(f) { return f.country; });
}

// A round flag. If the picture cannot load, the first two letters stay visible.
function flag(countryName) {
  let country = findCountry(countryName);
  let circle = make("span", "flag", countryName.slice(0, 2).toUpperCase());
  circle.setAttribute("aria-hidden", "true");
  if (country) {
    let image = circle.appendChild(make("img"));
    image.loading = "lazy";
    image.alt = "";
    image.onerror = function() { image.remove(); };
    image.src = flagFolder + country.code + ".svg";
  }
  return circle;
}

// ---------- The prices of the site, and the browser's memory ----------

// Older lines had a customer and a date. We only keep the prices and the note.
// If a country had two lines, the note says which one is which.
function cleanLines(lines) {
  return lines.map(function(line) {
    let twice = lines.filter(function(other) { return other.country === line.country; }).length > 1;
    let clean = { country: line.country, note: line.note || "" };
    if (twice && line.customer) clean.note = (clean.note + " (" + line.customer + " price)").trim();
    bodyParts.forEach(function(part) { clean[part] = line[part] === undefined ? null : line[part]; });
    return clean;
  });
}

let siteLines = cleanLines(publishedPrices);

function samePrices(a, b) {
  return a.country === b.country && bodyParts.every(function(part) { return a[part] === b[part]; });
}

// Is this line exactly the one of the site?
function isFromSite(line) {
  return siteLines.some(function(site) { return samePrices(site, line) && site.note === line.note; });
}

// The browser only remembers what is different from the site:
//   mine: the lines this person changed or added, removed: the countries this person took away
function readMemory() {
  let memory = { mine: [], removed: [] };
  try {
    let saved = JSON.parse(localStorage.getItem(priceKey));
    if (Array.isArray(saved)) {
      // saved before the site had its own prices: we keep only what the site does not have
      memory.mine = cleanLines(saved).filter(function(line) {
        return !siteLines.some(function(site) { return samePrices(site, line); });
      });
    } else if (saved) {
      memory.mine = cleanLines(saved.mine || []);
      memory.removed = saved.removed || [];
    }
  } catch (error) {
    // nothing saved, or a browser that does not allow it: we show the prices of the site
  }
  return memory;
}

function readPrices() {
  let memory = readMemory();
  let fromSite = siteLines.filter(function(site) {
    return !memory.removed.includes(site.country) && !memory.mine.some(function(line) { return line.country === site.country; });
  });
  return fromSite.concat(memory.mine).sort(function(a, b) { return a.country.localeCompare(b.country); });
}

function writePrices(lines) {
  let memory = {
    mine: lines.filter(function(line) { return !isFromSite(line); }),
    removed: siteLines.map(function(site) { return site.country; }).filter(function(name) {
      return !lines.some(function(line) { return line.country === name; });
    })
  };
  try {
    if (memory.mine.length + memory.removed.length === 0) localStorage.removeItem(priceKey);
    else localStorage.setItem(priceKey, JSON.stringify(memory));
    return true;
  } catch (error) {
    return false;
  }
}

let priceLines = readPrices();          // the prices we show
let draftLines = null;                  // a copy we work on while Edit is on

// ---------- Compare with competitors ----------

// The lowest price the rest of the site shows for this country, body part and price type.
// Prices below it were set aside in the research (too old, or not a real cast).
function lowestShown(offer) {
  let country = countries.find(function(c) { return c.country === offer.country; });
  let texts = country && country.prices[offer.part] ? country.prices[offer.part].split(" · ") : [];
  let text = texts.find(function(t) { return t.toLowerCase().startsWith(offer.type + ":"); });
  return text ? readPrice(text.split("S$")[1].split("(")[0]) : 0;
}

// One row for each competitor and price type in this country, with its lowest price for each body part
function competitorsIn(countryName) {
  let rows = {};
  competitorOffers.forEach(function(offer) {
    if (offer.country !== countryName || offer.priceNumber < lowestShown(offer)) return;
    let id = offer.competitor + "/" + offer.type;
    if (!rows[id]) rows[id] = { name: offer.competitor, type: offer.type };
    let best = rows[id][offer.part];
    if (!best || offer.priceNumber < best.priceNumber) rows[id][offer.part] = offer;
  });
  return Object.values(rows).sort(function(a, b) { return a.name.localeCompare(b.name); });
}

// "12% more" in green, "9% less" in red
function gapText(theirs, ours) {
  let gap = Math.round((theirs / ours - 1) * 100);
  if (gap === 0) return make("span", "gap", "same price");
  return make("span", "gap " + (gap > 0 ? "above" : "below"), Math.abs(gap) + "% " + (gap > 0 ? "more" : "less"));
}

function showRivals(box, line) {
  box.innerHTML = "";
  let rivals = competitorsIn(line.country);
  if (rivals.length === 0) box.appendChild(make("p", "no-rival", "No competitor price found in " + line.country + " yet."));
  rivals.forEach(function(rival) {
    let row = box.appendChild(make("div", "rival"));
    let title = row.appendChild(make("p", "rival-name", rival.name + " "));
    title.insertAdjacentHTML("beforeend", typeBadge(rival.type));
    let grid = row.appendChild(make("div", "slots"));
    let products = [];
    bodyParts.forEach(function(part) {
      let offer = rival[part];
      let cell = grid.appendChild(make("div", offer ? "rival-slot" : "rival-slot none"));
      cell.dataset.label = partNames[part];
      if (!offer) return cell.appendChild(make("span", "empty", "–"));
      cell.appendChild(make("span", "rival-price", formatPrice(offer.priceNumber)));
      let ours = readPrice(line[part]);
      if (ours) cell.appendChild(gapText(offer.priceNumber, ours));
      let product = offer.product.split(" (")[0];
      if (!products.includes(product)) products.push(product);
    });
    row.appendChild(make("p", "rival-products", products.join(" + ")));
  });
}

// ---------- The cards ----------
function makeCard(line) {
  let card = make("article", "price-card");
  card.dataset.country = line.country;
  line.card = card;

  let top = card.appendChild(make("div", "price-card-top"));
  top.appendChild(flag(line.country));
  top.appendChild(make("h3", "", line.country));
  let saved = priceLines.find(function(other) { return other.country === line.country; });
  if (saved && !isFromSite(saved)) top.appendChild(make("span", "only-you", "only in your browser"));
  let remove = top.appendChild(make("button", "remove", "✕"));
  remove.setAttribute("aria-label", "Remove " + line.country);
  remove.addEventListener("click", function() { removeLine(line); });

  let rivals = make("div", "rivals");
  let slots = card.appendChild(make("div", "slots"));
  bodyParts.forEach(function(part) {
    let slot = slots.appendChild(make("label", "slot", partNames[part]));
    let input = slot.appendChild(make("input"));
    input.type = "text";
    input.inputMode = "decimal";
    input.dataset.key = part;
    input.value = line[part];
    slot.classList.toggle("filled", input.value !== "");
    input.addEventListener("input", function() {
      line[part] = input.value;
      slot.classList.toggle("filled", input.value.trim() !== "");
      slot.classList.remove("wrong");
      if (priceMessage.classList.contains("problem")) priceMessage.classList.remove("show");
      showRivals(rivals, line);          // the comparison follows while you type
    });
    // show how the price was understood, as soon as you leave the box
    input.addEventListener("blur", function() {
      let price = readPrice(input.value);
      slot.classList.toggle("wrong", Number.isNaN(price));
      if (price) input.value = line[part] = formatPrice(price);
    });
    input.addEventListener("keydown", function(event) {
      if (event.key === "Enter" && draftLines) savePrices();
    });
  });

  // the note: a text to read, or a box to write in
  if (line.note) card.appendChild(fold("when-reading", make("p", "note", line.note)));
  let note = make("textarea", "note-box");
  note.rows = 2;
  note.placeholder = "Note (optional): local price, discount, contract...";
  note.setAttribute("aria-label", "Note for " + line.country);
  note.value = line.note;
  note.addEventListener("input", function() { line.note = note.value; });
  card.appendChild(fold("when-editing", note));

  showRivals(rivals, line);
  card.appendChild(fold("when-comparing", rivals));
  return card;
}

// A part that opens and closes smoothly (see .fold in style.css)
function fold(when, content) {
  let outside = make("div", "fold " + when);
  outside.appendChild(make("div")).appendChild(content);
  return outside;
}

// Draws the cards again. Cards that were already there slide to their new place, new ones pop in.
function showCards() {
  let before = {};
  priceList.querySelectorAll(".price-card").forEach(function(card) {
    before[card.dataset.country] = card.getBoundingClientRect();
  });
  let isFirstTime = priceList.children.length === 0;

  priceList.innerHTML = "";
  let lines = draftLines || priceLines.map(toDraft);
  lines.forEach(function(line) { priceList.appendChild(makeCard(line)); });
  if (lines.length === 0) {
    priceList.appendChild(make("p", "empty-box", "No price yet. Pick a country in the search bar to add your first one."));
  }

  priceList.querySelectorAll(".price-card").forEach(function(card) {
    let old = before[card.dataset.country];
    let now = card.getBoundingClientRect();
    if (old && (old.left !== now.left || old.top !== now.top)) {
      animate(card, [{ transform: "translate(" + (old.left - now.left) + "px, " + (old.top - now.top) + "px)" }, { transform: "none" }], 450);
    } else if (!old && !isFirstTime) {
      animate(card, [{ transform: "scale(0.8) rotate(-3deg)", opacity: 0 }, { transform: "none", opacity: 1 }], 420);
    }
  });
  showMode();
}

// Reading or editing, comparing or not: the page changes with classes, so it can move smoothly
function showMode() {
  let editing = draftLines !== null;
  section.classList.toggle("editing", editing);
  section.classList.toggle("comparing", compareBox.checked);
  editSwitch.setAttribute("aria-checked", String(editing));
  priceList.querySelectorAll(".slot input").forEach(function(input) {
    input.readOnly = !editing;
    input.tabIndex = editing ? 0 : -1;
    input.placeholder = editing ? "S$" : "–";
  });
  document.getElementById("backupPrices").disabled = priceLines.length === 0;
  let isChanged = priceLines.length !== siteLines.length || !priceLines.every(isFromSite);
  document.getElementById("resetPrices").classList.toggle("hidden", !isChanged);
}

// ---------- Add, change, remove ----------

// A line for the boxes: prices become text
function toDraft(line) {
  let copy = { country: line.country, note: line.note };
  bodyParts.forEach(function(part) { copy[part] = line[part] === null ? "" : formatPrice(line[part]); });
  return copy;
}

// What the lines say, in A to Z order, to see if something changed
function summary(lines) {
  return JSON.stringify(lines.map(function(line) {
    return [line.country, line.wrist, line.forearm, line.elbow, line.ankle, line.note].join("|");
  }).sort());
}

function hasChanges() {
  return draftLines !== null && summary(draftLines) !== summary(priceLines.map(toDraft));
}

function startEditing() {
  draftLines = priceLines.map(toDraft);
  showCards();
}

function stopEditing() {
  draftLines = null;
  showCards();
}

function addCountry(name) {
  if (!draftLines) startEditing();
  let line = { country: name, note: "" };
  bodyParts.forEach(function(part) { line[part] = ""; });
  draftLines.unshift(line);
  showCards();
  line.card.querySelector("input").focus({ preventScroll: true });
  line.card.scrollIntoView({ block: "nearest", behavior: calm.matches ? "auto" : "smooth" });
}

function removeLine(line) {
  function finish() {
    if (!draftLines) return;           // Cancel was clicked in the meantime
    draftLines = draftLines.filter(function(other) { return other !== line; });
    showCards();
    say(line.country + " removed. Click Save to confirm, or Cancel to get it back.");
  }
  let movement = animate(line.card, [{ transform: "none", opacity: 1 }, { transform: "scale(0.7) rotate(4deg)", opacity: 0 }], 200);
  if (movement) movement.onfinish = finish; else finish();
}

// Points at the box that needs a correction
function problem(line, part, text) {
  let input = line.card.querySelector("[data-key='" + part + "']");
  input.parentElement.classList.add("wrong");
  input.focus();
  animate(line.card, [{ transform: "translateX(0)" }, { transform: "translateX(-7px)" }, { transform: "translateX(7px)" }, { transform: "translateX(0)" }], 280);
  say(text, true);
}

function savePrices() {
  let ready = [];
  for (let line of draftLines) {
    let clean = { country: line.country, note: line.note.trim() };
    for (let part of bodyParts) {
      clean[part] = readPrice(line[part]);
      if (Number.isNaN(clean[part])) {
        return problem(line, part, "The " + partNames[part].toLowerCase() + " price for " + line.country + " is not a number. Write it like 120,50.");
      }
    }
    if (bodyParts.every(function(p) { return clean[p] === null; })) {
      return problem(line, "wrist", "Add at least one price for " + line.country + ", or remove the card.");
    }
    ready.push(clean);
  }
  ready.sort(function(a, b) { return a.country.localeCompare(b.country); });

  if (!writePrices(ready)) {
    return say("This browser refused to save. Leave private browsing or free some space, then try again.", true);
  }
  priceLines = ready;
  stopEditing();
  say("Saved ✓ " + ready.length + (ready.length === 1 ? " country" : " countries"));
}

// ---------- The search bar: find a country, or add it ----------
let choices = [];          // what the list shows now
let chosen = -1;           // the one picked with the arrow keys

function myLine(name) {
  return (draftLines || priceLines).find(function(line) { return line.country === name; });
}

function openPicker() {
  let typed = priceSearch.value.trim();
  let found = searchWorld(typed);
  // my own countries can have a name that is not in the list
  let mine = (draftLines || priceLines).filter(function(line) {
    return !findCountry(line.country) && plain(line.country).includes(plain(typed));
  });
  choices = mine.concat(found).map(function(c) { return c.name || c.country; });
  let isNew = typed && choices.length === 0;
  if (isNew) choices = [typed];

  picker.innerHTML = "";
  if (isNew) picker.appendChild(make("p", "picker-hint", "No country has this name. You can still add it:"));
  choices.forEach(function(name, i) {
    let option = picker.appendChild(make("div", "option"));
    option.id = "country-" + i;
    option.setAttribute("role", "option");
    option.appendChild(flag(name));
    option.appendChild(make("span", "option-name", name));
    let done = Boolean(myLine(name));
    option.classList.toggle("done", done);
    option.appendChild(make("span", "option-sign", done ? "✓" : "＋"));
    option.addEventListener("click", function() { choose(name); });
    option.addEventListener("mousemove", function() { if (chosen !== i) pointAt(i); });
  });
  picker.scrollTop = 0;
  picker.classList.add("open");
  priceSearch.setAttribute("aria-expanded", "true");
  pointAt(typed ? 0 : -1);
}

function closePicker() {
  picker.classList.remove("open");
  priceSearch.setAttribute("aria-expanded", "false");
  priceSearch.removeAttribute("aria-activedescendant");
}

function pointAt(i) {
  let options = picker.querySelectorAll(".option");
  if (options[chosen]) options[chosen].classList.remove("chosen");
  chosen = i;
  if (!options[i]) return priceSearch.removeAttribute("aria-activedescendant");
  options[i].classList.add("chosen");
  options[i].scrollIntoView({ block: "nearest" });
  priceSearch.setAttribute("aria-activedescendant", options[i].id);
}

// A country with prices: go to its card. Another one: add a card.
function choose(name) {
  priceSearch.value = "";
  closePicker();
  let line = myLine(name);
  if (!line) return addCountry(name);

  let card = Array.from(priceList.children).find(function(c) { return c.dataset.country === name; });
  if (draftLines) card.querySelector("input").focus({ preventScroll: true }); else priceSearch.blur();
  card.scrollIntoView({ block: "center", behavior: calm.matches ? "auto" : "smooth" });
  card.classList.add("found");
  setTimeout(function() { card.classList.remove("found"); }, 1600);
}

priceSearch.addEventListener("focus", openPicker);
priceSearch.addEventListener("click", function() { if (!picker.classList.contains("open")) openPicker(); });
priceSearch.addEventListener("input", openPicker);
priceSearch.addEventListener("blur", closePicker);
picker.addEventListener("mousedown", function(event) { event.preventDefault(); });   // keep the cursor in the search bar
priceSearch.addEventListener("keydown", function(event) {
  let isOpen = picker.classList.contains("open");
  let perLine = getComputedStyle(picker).gridTemplateColumns.split(" ").length;
  let steps = { ArrowDown: chosen === -1 ? 1 : perLine, ArrowUp: -perLine };
  if (event.key === "Escape") closePicker();
  if (event.key === "Enter" && isOpen && choices[chosen]) choose(choices[chosen]);
  if (steps[event.key]) {
    event.preventDefault();
    if (!isOpen) openPicker();
    let next = chosen + steps[event.key];
    if (next >= 0 && next < choices.length) pointAt(next);
  }
});

// ---------- A file to keep a copy, or to move the prices to another computer ----------
let fileTitles = ["Country", "Wrist / hand (S$)", "Forearm (S$)", "Elbow (S$)", "Ankle (S$)", "Note"];

function downloadPrices() {
  let rows = [fileTitles].concat(priceLines.map(function(line) {
    return [line.country].concat(bodyParts.map(function(part) {
      return line[part] === null ? "" : line[part].toFixed(2);
    }), line.note);
  }));
  let text = rows.map(function(row) {
    return row.map(function(value) { return "\"" + String(value).replace(/"/g, "\"\"") + "\""; }).join(",");
  }).join("\r\n");
  let link = make("a");
  link.href = URL.createObjectURL(new Blob(["\ufeff" + text], { type: "text/csv" }));
  link.download = "castomize-prices.csv";
  link.click();
  URL.revokeObjectURL(link.href);
}

// Cuts a CSV text into rows and cells (Excel uses , or ; depending on the country)
function readCsv(text) {
  text = text.replace(/^\ufeff/, "");
  let separator = text.split(/\r?\n/)[0].includes(";") ? ";" : ",";
  let rows = [[""]];
  let quoted = false;
  for (let i = 0; i < text.length; i++) {
    let letter = text[i];
    let row = rows[rows.length - 1];
    if (quoted && letter === "\"" && text[i + 1] === "\"") { row[row.length - 1] += "\""; i++; }
    else if (letter === "\"") quoted = !quoted;
    else if (letter === separator && !quoted) row.push("");
    else if (letter === "\n" && !quoted) rows.push([""]);
    else if (letter !== "\r" || quoted) row[row.length - 1] += letter;
  }
  return rows.filter(function(row) { return row.some(function(cell) { return cell.trim() !== ""; }); });
}

function loadPrices(text) {
  let rows = readCsv(text);
  let titles = (rows[0] || []).map(plain);
  function column(name) { return titles.findIndex(function(title) { return title.startsWith(name); }); }
  if (column("country") === -1 || bodyParts.every(function(part) { return column(part) === -1; })) {
    return say("This file does not look like a Castomize price file. Use one made with the Download button.", true);
  }

  let lines = cleanLines(rows.slice(1).map(function(row) {
    function cell(name) { return (row[column(name)] || "").trim(); }
    let known = findCountry(cell("country"));
    let line = { country: known ? known.name : cell("country"), note: cell("note"), customer: cell("customer") };
    bodyParts.forEach(function(part) {
      let price = readPrice(cell(part));
      line[part] = price === null || Number.isNaN(price) ? cell(part) : formatPrice(price);
    });
    return line;
  }).filter(function(line) { return line.country; }));

  // the file adds to your list: a country you already have is updated, the others stay
  let mine = draftLines || priceLines.map(toDraft);
  let kept = mine.filter(function(old) { return !lines.some(function(line) { return line.country === old.country; }); });
  let isUpdate = lines.filter(function(line) { return mine.some(function(old) { return line.country === old.country; }); }).length;
  draftLines = lines.concat(kept);
  showCards();
  say("File read: " + (lines.length - isUpdate) + " new, " + isUpdate + " updated. Click Save to keep them, or Cancel to go back.");
}

// ---------- Buttons ----------
editSwitch.addEventListener("click", function() {
  if (!draftLines) {
    say("");
    startEditing();
    if (draftLines.length === 0) priceSearch.focus();
  } else if (hasChanges()) {
    say("You have changes that are not saved. Click Save or Cancel first.", true);
  } else {
    say("");
    stopEditing();
  }
});

document.getElementById("addLine").addEventListener("click", function() {
  priceSearch.focus({ preventScroll: true });
  section.scrollIntoView({ block: "start", behavior: calm.matches ? "auto" : "smooth" });
});
document.getElementById("savePrices").addEventListener("click", savePrices);
document.getElementById("cancelPrices").addEventListener("click", function() {
  stopEditing();
  say("Nothing was changed.");
});
document.getElementById("resetPrices").addEventListener("click", function() {
  draftLines = siteLines.map(toDraft);
  showCards();
  say("These are the prices of the site. Click Save to go back to them, or Cancel to keep yours.");
});
document.getElementById("backupPrices").addEventListener("click", downloadPrices);
document.getElementById("loadPrices").addEventListener("click", function() { priceFile.click(); });
priceFile.addEventListener("change", function() {
  if (!priceFile.files[0]) return;
  priceFile.files[0].text().then(loadPrices);
  priceFile.value = "";            // so the same file can be loaded again
});
compareBox.addEventListener("change", showMode);

// Leaving the page with unsaved changes: the browser asks first
window.addEventListener("beforeunload", function(event) {
  if (hasChanges()) event.preventDefault();
});

// ---------- Start ----------
showCards();
