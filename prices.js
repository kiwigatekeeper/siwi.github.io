// =====================================================
//  CASTOMIZE PRICES
//  Sorted by region, one line per country. The search bar finds a line, or adds any country in the world.
//  Everyone sees the prices written in our-prices.js.
//  What a visitor changes is saved in their own browser only: nothing is sent to the website.
//  Needs: data.js, our-prices.js, picker.js, overview.js (findRegion) and script.js (partNames, typeBadge)
// =====================================================

let priceKey = "castomize-prices";      // the name of our "drawer" in the browser
let ourParts = ["wrist", "elbow", "ankle"];      // Castomize has no forearm cast

let section = document.getElementById("ourPrices");
let editSwitch = document.getElementById("editSwitch");
let priceList = document.getElementById("priceList");
let priceSearch = document.getElementById("priceSearch");
let priceMessage = document.getElementById("priceMessage");
let priceFile = document.getElementById("priceFile");
let compareBox = document.getElementById("compareBox");

// ---------- Small helpers ----------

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

// ---------- The prices of the site, and the browser's memory ----------

// Older lines had a customer and a date. We only keep the prices and the note.
// If a country had two lines, the note says which one is which.
// They could also have a forearm price: it goes to the wrist, or in the note if there is already a wrist price.
function cleanLines(lines) {
  return lines.map(function(line) {
    let twice = lines.filter(function(other) { return other.country === line.country; }).length > 1;
    let clean = { country: line.country, note: line.note || "" };
    if (twice && line.customer) clean.note = (clean.note + " (" + line.customer + " price)").trim();
    ourParts.forEach(function(part) { clean[part] = line[part] === undefined ? null : line[part]; });
    if (line.forearm && !clean.wrist) clean.wrist = line.forearm;
    else if (line.forearm && line.forearm !== clean.wrist) {
      clean.note = (clean.note + " Old forearm price: " + (typeof line.forearm === "number" ? formatPrice(line.forearm) : line.forearm) + ".").trim();
    }
    return clean;
  });
}

let siteLines = cleanLines(publishedPrices);

function samePrices(a, b) {
  return a.country === b.country && ourParts.every(function(part) { return a[part] === b[part]; });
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

// One line per competitor, in the same columns as our prices.
// We have no forearm cast, so a competitor's forearm price goes under Wrist, with the word "forearm".
function showRivals(box, line) {
  box.innerHTML = "";
  let rivals = competitorsIn(line.country);
  rivals.forEach(function(rival) {
    let row = box.appendChild(make("div", "rival price-line"));
    let title = row.appendChild(make("p", "rival-name", rival.name + " "));
    title.insertAdjacentHTML("beforeend", typeBadge(rival.type));
    let grid = row.appendChild(make("div", "slots"));
    let products = [];
    ourParts.forEach(function(part) {
      let cell = grid.appendChild(make("div", "rival-slot"));
      let offers = [rival[part], part === "wrist" ? rival.forearm : null].filter(Boolean);
      if (offers.length === 0) cell.appendChild(make("span", "empty", "–"));
      offers.forEach(function(offer) {
        cell.appendChild(make("span", "rival-price", formatPrice(offer.priceNumber)));
        if (offer.part === "forearm") cell.appendChild(make("span", "rival-part", "forearm"));
        let ours = readPrice(line[part]);
        if (ours) cell.appendChild(gapText(offer.priceNumber, ours));
        let product = offer.product.split(" (")[0];
        if (!products.includes(product)) products.push(product);
      });
    });
    row.appendChild(make("p", "rival-products", products.join(" + ")));
  });
}

// ---------- Regions ----------

// A country goes in the first of these regions that has it, so it is never shown twice
let priceRegions = ["Southeast Asia", "East Asia", "South Asia", "Central Asia", "Middle East", "Europe",
  "Africa", "North America", "Latin America", "Oceania", "Asia"];
let regionOpen = {};        // which regions are open, for example { Europe: true }

function regionOf(countryName) {
  let name = priceRegions.find(function(region) { return findRegion(region).all.includes(countryName); });
  return name === "Asia" ? "Rest of Asia" : name || "Other";
}

// Is this country different from what other visitors see?
function isOnlyHere(countryName) {
  let saved = priceLines.find(function(line) { return line.country === countryName; });
  return Boolean(saved) && !isFromSite(saved);
}

// Sorts the lines by region: { name: "Europe", lines: [...] }
function groupByRegion(lines) {
  let regions = {};
  lines.forEach(function(line) {
    let name = regionOf(line.country);
    if (!regions[name]) regions[name] = { name: name, lines: [] };
    regions[name].lines.push(line);
  });
  return Object.values(regions).sort(function(a, b) {
    return (a.name === "Other") - (b.name === "Other") || a.name.localeCompare(b.name);
  });
}

// "Wrist S$50,00", or "S$33,00 to S$50,00" when the prices are different
function priceRange(lines) {
  let box = make("span", "region-sum");
  ourParts.forEach(function(part) {
    let prices = lines.map(function(line) { return readPrice(line[part]); }).filter(Boolean);
    if (prices.length === 0) return;
    let low = Math.min.apply(null, prices), high = Math.max.apply(null, prices);
    let item = box.appendChild(make("span", "", shortName(part) + " "));
    item.appendChild(make("b", "", formatPrice(low) + (high > low ? " to " + formatPrice(high) : "")));
  });
  return box;
}

function makeRegion(region) {
  let box = make("div", "price-region" + (regionOpen[region.name] ? " open" : ""));
  box.dataset.region = region.name;

  let top = box.appendChild(make("button", "region-top"));
  top.setAttribute("aria-expanded", String(regionOpen[region.name]));
  top.appendChild(make("span", "arrow", "▼"));
  let flags = top.appendChild(make("span", "flags"));
  region.lines.slice(0, 3).forEach(function(line) { flags.appendChild(flag(line.country)); });
  let title = top.appendChild(make("span", "region-title"));
  title.appendChild(make("strong", "", region.name));
  // up to 3 countries: their names, more: how many
  title.appendChild(make("small", "", region.lines.length > 3 ? howMany(region.lines.length)
    : region.lines.map(function(line) {
      return line.country + (/^likely/i.test(line.note) ? " (likely price)" : "");     // a note that starts with "Likely"
    }).join(", ")));
  top.appendChild(priceRange(region.lines));
  top.addEventListener("click", function() { openRegion(region.name, !regionOpen[region.name]); });

  let inside = box.appendChild(fold("when-open", makeLines(region.lines)));
  inside.inert = !regionOpen[region.name];       // nothing to click or type in while it is closed
  return box;
}

function openRegion(name, open) {
  let box = priceList.querySelector(".price-region[data-region='" + name + "']");
  regionOpen[name] = open;
  if (!box) return;
  box.classList.toggle("open", open);
  box.querySelector(".region-top").setAttribute("aria-expanded", String(open));
  box.querySelector(".when-open").inert = !open;
  // the prices in short, as they are now (they can have changed while we edit)
  let lines = (draftLines || priceLines.map(toDraft)).filter(function(line) { return regionOf(line.country) === name; });
  box.querySelector(".region-sum").replaceWith(priceRange(lines));
  showRegionButton();
}

// "Close all regions" or "Open all regions"
let toggleRegions = document.getElementById("toggleRegions");
function regionNames() {
  return Array.from(priceList.querySelectorAll(".price-region")).map(function(box) { return box.dataset.region; });
}
function showRegionButton() {
  let names = regionNames();
  let someOpen = names.some(function(name) { return regionOpen[name]; });
  toggleRegions.classList.toggle("hidden", names.length < 2);
  toggleRegions.textContent = someOpen ? "Close all regions" : "Open all regions";
}
toggleRegions.addEventListener("click", function() {
  let open = toggleRegions.textContent === "Open all regions";
  regionNames().forEach(function(name) { openRegion(name, open); });
});

// The same regions, under "Castomize prices" in the left menu
function showRegionMenu(regions) {
  let box = document.querySelector("#priceMenu > div");
  box.innerHTML = "";
  regions.forEach(function(region) {
    let button = box.appendChild(make("button", "", region.name + " "));
    button.appendChild(make("small", "", String(region.lines.length)));
    button.addEventListener("click", function() {
      openRegion(region.name, true);
      priceList.querySelector(".price-region[data-region='" + region.name + "']")
        .scrollIntoView({ block: "start", behavior: calm.matches ? "auto" : "smooth" });
    });
  });
}

// ---------- One line per country ----------

// "Wrist / hand" is too long for a small column: "Wrist"
function shortName(part) {
  return partNames[part].split(" /")[0];
}

// The titles of the columns, then the countries of a region
function makeLines(lines) {
  let box = make("div", "price-cards");
  let titles = box.appendChild(make("div", "line-titles price-line"));
  titles.setAttribute("aria-hidden", "true");          // each box already says its name
  titles.appendChild(make("span"));
  let columns = titles.appendChild(make("div", "slots"));
  ourParts.forEach(function(part) { columns.appendChild(make("span", "", shortName(part))); });
  lines.forEach(function(line) { box.appendChild(makeCard(line)); });

  // when we compare: one sentence for all the countries without a competitor
  let alone = lines.filter(function(line) { return competitorsIn(line.country).length === 0; });
  let names = alone.map(function(line) { return line.country; }).join(", ");
  if (alone.length > 0) box.appendChild(fold("when-comparing", make("p", "no-rival", "No competitor price found yet: " + names + ".")));
  return box;
}

function makeCard(line) {
  let card = make("article", "price-card");
  card.dataset.country = line.country;
  line.card = card;
  let row = card.appendChild(make("div", "price-line"));
  let rivals = make("div", "rivals");

  // 1. the country
  let name = row.appendChild(make("div", "price-name"));
  name.appendChild(flag(line.country));
  name.appendChild(make("h3", "", line.country));
  if (/^likely/i.test(line.note)) name.appendChild(make("span", "likely", "likely"));     // a note that starts with "Likely"
  if (isOnlyHere(line.country)) {
    name.appendChild(make("span", "only-you", "only you")).title = "Only in your browser: the other visitors do not see this price";
  }

  // 2. the three prices
  let slots = row.appendChild(make("div", "slots"));
  ourParts.forEach(function(part) {
    let slot = slots.appendChild(make("label", "slot"));
    slot.appendChild(make("span", "slot-name", partNames[part]));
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

  // 3. the note: a text to read, or a box to write in
  row.appendChild(make("p", "note when-reading", line.note));
  if (line.note) row.classList.add("has-note");
  let note = row.appendChild(make("input", "note-box when-editing"));
  note.type = "text";
  note.placeholder = "Note (optional)";
  note.setAttribute("aria-label", "Note for " + line.country);
  note.value = line.note;
  note.addEventListener("input", function() { line.note = note.value; });
  // a click on the line shows the whole note (on a phone, the notes are hidden until then)
  row.addEventListener("click", function() {
    if (!draftLines && line.note) card.classList.toggle("show-note");
  });

  // 4. remove the country
  let remove = row.appendChild(make("button", "remove when-editing", "✕"));
  remove.setAttribute("aria-label", "Remove " + line.country);
  remove.addEventListener("click", function() { removeLine(line); });

  showRivals(rivals, line);
  if (rivals.children.length > 0) card.appendChild(fold("when-comparing", rivals));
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
  priceList.querySelectorAll(".open .price-card").forEach(function(card) {
    before[card.dataset.country] = card.getBoundingClientRect();
  });
  let isFirstTime = priceList.children.length === 0;

  priceList.innerHTML = "";
  let lines = draftLines || priceLines.map(toDraft);
  let regions = groupByRegion(lines);
  // the regions start closed, so the page stays short. A region that appears while we edit is open.
  regions.forEach(function(region) {
    if (regionOpen[region.name] === undefined) regionOpen[region.name] = draftLines !== null;
    priceList.appendChild(makeRegion(region));
  });
  showRegionButton();
  showRegionMenu(regions);
  if (lines.length === 0) {
    priceList.appendChild(make("p", "empty-box", "No price yet. Pick a country in the search bar to add your first one."));
  }

  priceList.querySelectorAll(".open .price-card").forEach(function(card) {
    let old = before[card.dataset.country];
    let now = card.getBoundingClientRect();
    if (old && (old.left !== now.left || old.top !== now.top)) {
      animate(card, [{ transform: "translate(" + (old.left - now.left) + "px, " + (old.top - now.top) + "px)" }, { transform: "none" }], 450);
    } else if (!old && !isFirstTime) {
      animate(card, [{ transform: "scale(0.97)", opacity: 0 }, { transform: "none", opacity: 1 }], 350);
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
  ourParts.forEach(function(part) { copy[part] = line[part] === null ? "" : formatPrice(line[part]); });
  return copy;
}

// What the lines say, in A to Z order, to see if something changed
function summary(lines) {
  return JSON.stringify(lines.map(function(line) {
    return [line.country, line.wrist, line.elbow, line.ankle, line.note].join("|");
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
  ourParts.forEach(function(part) { line[part] = ""; });
  draftLines.unshift(line);
  regionOpen[regionOf(name)] = true;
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
  let movement = animate(line.card, [{ transform: "none", opacity: 1 }, { transform: "translateX(30px)", opacity: 0 }], 200);
  if (movement) movement.onfinish = finish; else finish();
}

// Points at the box that needs a correction
function problem(line, part, text) {
  openRegion(regionOf(line.country), true);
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
    for (let part of ourParts) {
      clean[part] = readPrice(line[part]);
      if (Number.isNaN(clean[part])) {
        return problem(line, part, "The " + partNames[part].toLowerCase() + " price for " + line.country + " is not a number. Write it like 120,50.");
      }
    }
    if (ourParts.every(function(p) { return clean[p] === null; })) {
      return problem(line, "wrist", "Add at least one price for " + line.country + ", or remove the line.");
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
function myLine(name) {
  return (draftLines || priceLines).find(function(line) { return line.country === name; });
}

setupPicker({
  input: priceSearch,
  panel: document.getElementById("countryPicker"),
  list: function(typed) {
    // my own countries can have a name that is not in the list
    let mine = (draftLines || priceLines).filter(function(line) {
      return !findCountry(line.country) && plain(line.country).includes(plain(typed));
    });
    let names = mine.concat(searchWorld(typed)).map(function(c) { return c.name || c.country; });
    let items = names.map(priceChoice);
    if (typed && names.length === 0) {
      items = [{ text: "No country has this name. You can still add it:" }, priceChoice(typed)];
    }
    return items;
  }
});

function priceChoice(name) {
  return { name: name, icon: flag(name), done: Boolean(myLine(name)), pick: function() { choose(name); } };
}

// A country with prices: go to its card. Another one: add a card.
function choose(name) {
  let line = myLine(name);
  if (!line) return addCountry(name);

  let card = Array.from(priceList.querySelectorAll(".price-card")).find(function(c) { return c.dataset.country === name; });
  let wasOpen = regionOpen[regionOf(name)];
  openRegion(regionOf(name), true);
  if (draftLines) card.querySelector("input").focus({ preventScroll: true }); else priceSearch.blur();

  card.classList.add("found");
  setTimeout(function() { card.classList.remove("found"); }, 2200);
  // a region that was closed needs a moment to open before we know where the card is
  setTimeout(function() {
    card.scrollIntoView({ block: "center", behavior: calm.matches ? "auto" : "smooth" });
  }, wasOpen || calm.matches ? 0 : 380);
}

// ---------- A file to keep a copy, or to move the prices to another computer ----------
let fileTitles = ["Country", "Wrist / hand (S$)", "Elbow (S$)", "Ankle (S$)", "Note"];

function downloadPrices() {
  let rows = [fileTitles].concat(priceLines.map(function(line) {
    return [line.country].concat(ourParts.map(function(part) {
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
  if (column("country") === -1 || ourParts.concat("forearm").every(function(part) { return column(part) === -1; })) {
    return say("This file does not look like a Castomize price file. Use one made with the Download button.", true);
  }

  let lines = cleanLines(rows.slice(1).map(function(row) {
    function cell(name) { return (row[column(name)] || "").trim(); }
    let known = findCountry(cell("country"));
    let line = { country: known ? known.name : cell("country"), note: cell("note"), customer: cell("customer") };
    ourParts.concat("forearm").forEach(function(part) {          // a file made before can have a forearm price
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
    else if (!regionNames().some(function(name) { return regionOpen[name]; })) say("Open a region or search a country to change its prices.");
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
