// =====================================================
//  CASTOMIZE PRICES
//  Read them, or switch on "Edit" to add, change and delete lines.
//  They are saved in this browser only: nothing is sent to the website.
//  Needs: data.js and script.js (partNames, bodyParts, typeBadge)
// =====================================================

let priceKey = "castomize-prices";      // the name of our "drawer" in the browser
let customerNames = { clinic: "Clinic", distributor: "Distributor", patient: "Patient" };

let priceLines = readSavedPrices();     // the saved lines
let draftLines = null;                  // a copy we work on while Edit is on

let editSwitch = document.getElementById("editSwitch");
let editBar = document.getElementById("editBar");
let priceList = document.getElementById("priceList");
let priceSearch = document.getElementById("priceSearch");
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

function today() {
  return new Date().toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
}

function say(text, isProblem) {
  priceMessage.textContent = text;
  priceMessage.classList.toggle("problem", Boolean(isProblem));
}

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
function competitorRows(line) {
  let rows = {};
  competitorOffers.forEach(function(offer) {
    if (offer.country !== line.country || offer.priceNumber < lowestShown(offer)) return;
    let id = offer.competitor + "/" + offer.type;
    if (!rows[id]) rows[id] = { name: offer.competitor, type: offer.type };
    let best = rows[id][offer.part];
    if (!best || offer.priceNumber < best.priceNumber) rows[id][offer.part] = offer;
  });
  // same price type as ours first, then by name
  return Object.values(rows).sort(function(a, b) {
    return (b.type === line.customer) - (a.type === line.customer) || a.name.localeCompare(b.name);
  });
}

// "12% above Castomize", in green, red or grey
function gapText(offer, line) {
  let gap = Math.round((offer.priceNumber / line[offer.part] - 1) * 100);
  let text = gap === 0 ? "Same as Castomize" : Math.abs(gap) + "% " + (gap > 0 ? "above" : "below") + " Castomize";
  let color = offer.type !== line.customer || gap === 0 ? "other" : gap > 0 ? "above" : "below";
  return make("span", "gap " + color, text);
}

function addCompetitors(body, line) {
  let rivals = competitorRows(line);
  if (rivals.length === 0) {
    let cell = body.appendChild(make("tr", "rival-row")).appendChild(make("td", "none", "No competitor price found in " + line.country + " yet."));
    cell.colSpan = 6;
    return;
  }
  rivals.forEach(function(rival) {
    let row = body.appendChild(make("tr", "rival-row"));
    let name = row.appendChild(make("td", "rival-name"));
    name.appendChild(make("span", "who", rival.name));
    name.insertAdjacentHTML("beforeend", typeBadge(rival.type));
    let products = [];
    bodyParts.forEach(function(part) {
      let offer = rival[part];
      let cell = row.appendChild(make("td", offer ? "" : "no-price"));
      cell.dataset.label = partNames[part];
      if (!offer) return cell.appendChild(make("span", "empty", "–"));
      cell.appendChild(make("span", "rival-price", formatPrice(offer.priceNumber)));
      if (line[part]) cell.appendChild(gapText(offer, line));
      if (!products.includes(offer.product)) products.push(offer.product);
    });
    row.appendChild(make("td", "products", products.join(" / ")));
  });
}

// ---------- The browser's memory ----------
function readSavedPrices() {
  try {
    let saved = JSON.parse(localStorage.getItem(priceKey));
    return Array.isArray(saved) ? saved : [];
  } catch (error) {
    return [];
  }
}

function writeSavedPrices(lines) {
  try {
    localStorage.setItem(priceKey, JSON.stringify(lines));
    return true;
  } catch (error) {
    return false;
  }
}

// ---------- Show the prices ----------
function matchesSearch(line) {
  return line.country.toLowerCase().includes(priceSearch.value.trim().toLowerCase());
}

function showPrices() {
  priceList.innerHTML = "";
  if (draftLines) showEditLines(); else showPriceTable();
  document.getElementById("backupPrices").disabled = priceLines.length === 0;
  // comparing is for reading, so the tick box goes away while editing
  document.getElementById("compareTick").classList.toggle("hidden", Boolean(draftLines));
  document.getElementById("compareHelp").classList.toggle("hidden", !compareBox.checked || Boolean(draftLines) || priceLines.length === 0);
}

function showPriceTable() {
  let lines = priceLines.filter(matchesSearch).sort(function(a, b) {
    return a.country.localeCompare(b.country) || a.customer.localeCompare(b.customer);
  });
  if (lines.length === 0) {
    priceList.appendChild(make("p", "empty-box", priceLines.length === 0
      ? "No Castomize price yet. Switch on Edit to add the first one."
      : "No Castomize price for this country yet. Switch on Edit to add one."));
    return;
  }

  let box = make("div", "table-box price-table");
  let table = box.appendChild(make("table"));
  let head = table.appendChild(make("thead")).appendChild(make("tr"));
  ["Country"].concat(bodyParts.map(function(p) { return partNames[p]; }), "Note").forEach(function(title) {
    head.appendChild(make("th", "", title));
  });

  let body = table.appendChild(make("tbody"));
  lines.forEach(function(line) {
    let row = body.appendChild(make("tr"));
    let name = row.appendChild(make("td"));
    name.appendChild(make("strong", "who", line.country));
    name.insertAdjacentHTML("beforeend", typeBadge(line.customer));
    name.appendChild(make("span", "updated", line.updated));

    bodyParts.forEach(function(part) {
      let cell = row.appendChild(make("td"));
      cell.dataset.label = partNames[part];
      if (line[part] === null) {
        cell.appendChild(make("span", "empty", "–"));
        return;
      }
      cell.appendChild(make("span", "price-tag", formatPrice(line[part])));
    });
    row.appendChild(make("td", "note", line.note));
    if (compareBox.checked) addCompetitors(body, line);
  });
  priceList.appendChild(box);
}

// ---------- Edit the prices ----------
function field(label, className, input) {
  let box = make("label", className, label);
  box.appendChild(input);
  return box;
}

function textInput(line, key) {
  let input = make("input");
  input.type = "text";
  input.value = line[key];
  input.dataset.key = key;
  input.addEventListener("input", function() {
    line[key] = input.value;
    input.classList.remove("wrong");
  });
  return input;
}

function showEditLines() {
  let shown = draftLines.filter(function(line) { return line.isNew || matchesSearch(line); });
  if (shown.length === 0) {
    priceList.appendChild(make("p", "empty-box", "No line here. Click “Add a line” to create one."));
  }
  shown.forEach(function(line) {
    let box = make("div", "price-line");
    line.box = box;

    let country = textInput(line, "country");
    country.setAttribute("list", "countryNames");
    country.placeholder = "Denmark";
    box.appendChild(field("Country", "half", country));

    let customer = make("select");
    Object.keys(customerNames).forEach(function(key) {
      let option = customer.appendChild(make("option", "", customerNames[key]));
      option.value = key;
    });
    customer.value = line.customer;
    customer.dataset.key = "customer";
    customer.addEventListener("change", function() { line.customer = customer.value; });
    box.appendChild(field("Customer", "half", customer));

    bodyParts.forEach(function(part) {
      let input = textInput(line, part);
      input.inputMode = "decimal";
      input.placeholder = "S$";
      // show how the price was understood, as soon as you leave the box
      input.addEventListener("blur", function() {
        let price = readPrice(input.value);
        input.classList.toggle("wrong", Number.isNaN(price));
        if (price) input.value = line[part] = formatPrice(price);
      });
      box.appendChild(field(partNames[part], "", input));
    });

    let note = textInput(line, "note");
    note.placeholder = "Optional: local price, volume discount, contract date...";
    box.appendChild(field("Note", "wide", note));

    let remove = make("button", "small-button", "🗑 Delete");
    remove.setAttribute("aria-label", "Delete the line " + (line.country || "without a country"));
    remove.addEventListener("click", function() {
      draftLines = draftLines.filter(function(other) { return other !== line; });
      say("Line deleted. Click Save to confirm, or Cancel to get it back.");
      showPrices();
    });
    box.appendChild(remove);
    priceList.appendChild(box);
  });
}

// A line for the edit boxes: prices become text
function toDraft(line) {
  let copy = { country: line.country, customer: line.customer, note: line.note, updated: line.updated };
  bodyParts.forEach(function(part) { copy[part] = line[part] === null ? "" : formatPrice(line[part]); });
  return copy;
}

// What a draft says, to see if something changed
function summary(line) {
  return JSON.stringify([line.country, line.customer, line.wrist, line.forearm, line.elbow, line.ankle, line.note]);
}

// A line that was added but never filled in
function isEmptyLine(line) {
  return ["country", "note"].concat(bodyParts).every(function(key) { return !line[key].trim(); });
}

function hasChanges() {
  if (!draftLines) return false;
  let before = priceLines.map(function(line) { return summary(toDraft(line)); });
  let now = draftLines.filter(function(line) { return !isEmptyLine(line); }).map(summary);
  return JSON.stringify(before) !== JSON.stringify(now);
}

function startEditing() {
  draftLines = priceLines.map(toDraft);
  editSwitch.setAttribute("aria-checked", "true");
  editBar.classList.remove("hidden");
  showPrices();
}

function stopEditing() {
  draftLines = null;
  editSwitch.setAttribute("aria-checked", "false");
  editBar.classList.add("hidden");
  showPrices();
}

function addLine() {
  priceSearch.value = "";
  draftLines.unshift({ country: "", customer: "clinic", wrist: "", forearm: "", elbow: "", ankle: "", note: "", updated: "", isNew: true });
  say("");
  showPrices();
  priceList.querySelector("input").focus();
}

// Points at the first box that needs a correction
function problem(line, key, text) {
  if (!line.box.isConnected) {
    priceSearch.value = "";
    showPrices();
  }
  let input = line.box.querySelector("[data-key='" + key + "']");
  input.classList.add("wrong");
  input.focus();
  say(text, true);
}

function savePrices() {
  let seen = {};
  let ready = [];
  showPrices();                    // so that every line has its box

  for (let line of draftLines) {
    let typed = line.country.trim();
    if (isEmptyLine(line)) continue;
    if (!typed) return problem(line, "country", "Choose a country for this line.");

    let known = countries.find(function(c) { return c.country.toLowerCase() === typed.toLowerCase(); });
    let clean = { country: known ? known.country : typed, customer: line.customer, note: line.note.trim() };

    for (let part of bodyParts) {
      clean[part] = readPrice(line[part]);
      if (Number.isNaN(clean[part])) {
        return problem(line, part, "The " + partNames[part].toLowerCase() + " price for " + clean.country + " is not a number. Write it like 120,50.");
      }
    }
    if (bodyParts.every(function(p) { return clean[p] === null; })) {
      return problem(line, "wrist", "Add at least one price for " + clean.country + ".");
    }

    let id = clean.country.toLowerCase() + "/" + clean.customer;
    if (seen[id]) {
      return problem(line, "customer", clean.country + " already has a line for this customer. Change the customer, or delete one of the two lines.");
    }
    seen[id] = true;

    // a new date only when something really changed
    let before = priceLines.find(function(old) { return summary(old) === summary(clean); });
    clean.updated = before ? before.updated : (line.isLoaded && line.updated) || today();
    ready.push(clean);
  }

  if (!writeSavedPrices(ready)) {
    return say("This browser refused to save. Leave private browsing or free some space, then try again.", true);
  }
  priceLines = ready;
  stopEditing();
  say("Saved ✓ " + ready.length + (ready.length === 1 ? " line" : " lines") + " in this browser.");
}

// ---------- A file to keep a copy, or to move the prices to another computer ----------
let fileTitles = ["Country", "Customer", "Wrist / hand (S$)", "Forearm (S$)", "Elbow (S$)", "Ankle (S$)", "Note", "Updated"];

function downloadPrices() {
  let rows = [fileTitles].concat(priceLines.map(function(line) {
    return [line.country, line.customer].concat(bodyParts.map(function(part) {
      return line[part] === null ? "" : line[part].toFixed(2);
    }), line.note, line.updated);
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
  if (rows.length === 0 || rows[0][0].trim() !== "Country" || rows[0].length < 7) {
    return say("This file does not look like a Castomize price file. Use one made with the Download button.", true);
  }
  let lines = rows.slice(1).map(function(row) {
    let customer = (row[1] || "").trim().toLowerCase();
    let line = { country: row[0].trim(), customer: customerNames[customer] ? customer : "clinic", note: row[6] || "", updated: row[7] || "", isLoaded: true };
    bodyParts.forEach(function(part, i) {
      let price = readPrice(row[i + 2]);
      line[part] = price === null || Number.isNaN(price) ? row[i + 2] || "" : formatPrice(price);
    });
    return line;
  });

  // the file adds to your list: a line for the same country and customer is updated, the others stay
  if (!draftLines) startEditing();
  let updated = 0;
  lines.forEach(function(line) {
    let same = draftLines.findIndex(function(old) {
      return old.country.trim().toLowerCase() === line.country.toLowerCase() && old.customer === line.customer;
    });
    if (same === -1) draftLines.push(line);
    else { draftLines[same] = line; updated++; }
  });
  priceSearch.value = "";
  showPrices();
  say("File read: " + (lines.length - updated) + " new, " + updated + " updated. Click Save to keep them, or Cancel to go back.");
}

// ---------- Buttons ----------
editSwitch.addEventListener("click", function() {
  if (!draftLines) {
    say("");
    startEditing();
    if (draftLines.length === 0) addLine();
  } else if (hasChanges()) {
    say("You have changes that are not saved. Click Save or Cancel first.", true);
  } else {
    say("");
    stopEditing();
  }
});

document.getElementById("addLine").addEventListener("click", addLine);
document.getElementById("savePrices").addEventListener("click", savePrices);
document.getElementById("cancelPrices").addEventListener("click", function() {
  stopEditing();
  say("Nothing was changed.");
});
document.getElementById("backupPrices").addEventListener("click", downloadPrices);
document.getElementById("loadPrices").addEventListener("click", function() { priceFile.click(); });
priceFile.addEventListener("change", function() {
  if (!priceFile.files[0]) return;
  priceFile.files[0].text().then(loadPrices);
  priceFile.value = "";            // so the same file can be loaded again
});
priceSearch.addEventListener("input", showPrices);
compareBox.addEventListener("change", showPrices);

// Leaving the page with unsaved changes: the browser asks first
window.addEventListener("beforeunload", function(event) {
  if (hasChanges()) event.preventDefault();
});

// ---------- Start ----------
countries.forEach(function(c) {
  document.getElementById("countryNames").appendChild(make("option")).value = c.country;
});
showPrices();
