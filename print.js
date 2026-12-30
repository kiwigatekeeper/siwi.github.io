// =====================================================
//  SAVE AS PDF
//  Tick the parts you want. We build a clean document with the logo on every page,
//  then the browser's own print window saves it as a PDF.
//  Needs: script.js, overview.js and prices.js
// =====================================================

let printBox = document.getElementById("printBox");
let printChoices = document.getElementById("printChoices");
let printGo = document.getElementById("printGo");
let printAll = document.getElementById("printAll");
let pageTitle = document.title;

let overviewTables = { fractures: "📊 Fractures per year", prices: "💰 Competitor prices", codes: "🧾 Billing codes" };

// The parts of the PDF, in the order of the page.
//   about: the small line under the name, it says what will be printed
//   fill:  puts the content in the document
let printParts = [
  {
    id: "numbers", title: "🌍 Key numbers",
    about: function() { return "The three big numbers at the top of the page"; },
    fill: function(box) { box.appendChild(document.querySelector(".stats").cloneNode(true)); }
  },
  {
    id: "worldMap", title: "🗺️ World map",
    about: function() {
      return "The map as you see it now" + (detailsOpen() ? ", with the details of " + detailsCountry() : "");
    },
    fill: fillMap
  },
  {
    id: "competitors", title: "🏷️ Competitors",
    about: function() {
      return currentCompetitor ? "Only " + currentCompetitor + ", the one you picked on the page"
        : "All " + competitorNames.length + " competitors and their prices";
    },
    fill: fillCompetitors
  },
  {
    id: "countryTable", title: "📋 Country overview",
    about: function() {
      let names = picked.regions.concat(picked.countries);
      if (names.length === 0) return "All " + countries.length + " countries";
      return "What you picked: " + names.slice(0, 3).join(", ") + (names.length > 3 ? " and " + (names.length - 3) + " more" : "") +
        " (" + howMany(shownCountries().length) + ")";
    },
    fill: fillOverview
  },
  {
    id: "ourPrices", title: "Castomize prices",
    about: function() {
      if (priceLines.length === 0) return "No price saved yet";
      return priceLines.length + (priceLines.length === 1 ? " country" : " countries") +
        (compareBox.checked ? ", with competitors" : "");
    },
    canPrint: function() { return priceLines.length > 0; },
    fill: fillOurPrices
  },
  {
    id: "top10", title: "🏆 Top 10 countries",
    about: function() { return partNames[chartPart.value] + ", as picked on the page"; },
    fill: fillTop10
  }
];

let chartPart = document.getElementById("chartPart");

function detailsOpen() { return !details.classList.contains("hidden"); }
function detailsCountry() { return details.querySelector("h2").textContent.replace("📍 ", ""); }

// ---------- What each part puts in the document ----------
function fillMap(box) {
  let map = document.getElementById("map").cloneNode(true);
  map.removeAttribute("id");
  map.setAttribute("class", "report-map");
  box.appendChild(map);
  box.appendChild(make("p", "report-note", "Forearm fractures per year" +
    (currentCompetitor ? ". Highlighted: the countries where " + currentCompetitor + " sells" : "")));
  box.appendChild(document.querySelector(".legend").cloneNode(true));
  if (detailsOpen()) {
    let copy = box.appendChild(make("div", "report-details"));
    copy.innerHTML = details.innerHTML;
    copy.querySelector("button").remove();
  }
}

function fillCompetitors(box) {
  if (currentCompetitor) {
    box.insertAdjacentHTML("beforeend", competitorDetails.innerHTML);
    return;
  }
  let html = "<table><thead><tr><th>Competitor</th><th>Country</th><th>Body part</th><th>Product</th><th>Price (SGD)</th><th>Price type</th></tr></thead><tbody>";
  competitorNames.slice().sort(function(a, b) { return a.localeCompare(b); }).forEach(function(name) {
    competitors[name].slice().sort(function(a, b) {
      return a.country.localeCompare(b.country) || a.priceNumber - b.priceNumber;
    }).forEach(function(offer) {
      html = html + "<tr><td><strong>" + name + "</strong></td><td>" + offer.country + "</td><td>" + partNames[offer.part] +
        "</td><td>" + offer.product + "</td><td><span class='price-tag'>S$" + offer.price + "</span></td><td>" + typeBadge(offer.type) + "</td></tr>";
    });
  });
  box.insertAdjacentHTML("beforeend", html + "</tbody></table>");
}

// One table for each small box that is ticked: fractures, prices, codes
function fillOverview(box) {
  printChoices.querySelectorAll(".print-tables input:checked").forEach(function(input) {
    let html = overviewHtml(input.value);
    box.insertAdjacentHTML("beforeend", "<h3>" + overviewTables[input.value] + "</h3><table><thead>" + html.head +
      "</thead><tbody>" + html.body + "</tbody><tfoot>" + html.foot + "</tfoot></table>");
    if (input.value === "fractures") {
      box.appendChild(make("p", "report-note", (overlapText() + " Wrist fractures are already counted inside forearm.").trim()));
    }
  });
  // on paper, the buttons that fold a region become simple text
  box.querySelectorAll(".region-fold").forEach(function(button) {
    button.querySelector(".arrow").remove();
    button.replaceWith.apply(button, button.childNodes);
  });
}

function fillOurPrices(box) {
  box.appendChild(make("p", "report-note", "Our price for each cast, in Singapore dollars."));
  if (compareBox.checked) box.appendChild(document.querySelector(".compare-help").cloneNode(true));
  let editing = draftLines;
  draftLines = null;                   // the PDF always shows the saved prices
  let regions = groupByRegion(priceLines.map(toDraft));
  regions.forEach(function(region) {
    let title = box.appendChild(make("h3", "", region.name + " "));
    title.appendChild(make("small", "", howMany(region.lines.length)));
    let cards = box.appendChild(make("div", "price-cards"));
    region.cards.forEach(function(lines) { cards.appendChild(makeCard(lines[0], lines)); });
  });
  draftLines = editing;
  box.querySelectorAll(".remove, .only-you, .when-editing" + (compareBox.checked ? "" : ", .when-comparing")).forEach(function(e) { e.remove(); });
  box.querySelectorAll("input").forEach(function(input) {
    input.replaceWith(make("span", "slot-price", input.value || "–"));
  });
}

// The chart is drawn again, bigger and always at the same size, so it is sharp on paper
function fillTop10(box) {
  box.querySelector("h2").appendChild(make("span", "about", " " + chartAbout[chartPart.value]));
  let canvas = make("canvas");
  canvas.width = 1000;
  canvas.height = 520;
  let settings = chartSettings(chartPart.value);
  Object.assign(settings.options, { responsive: false, animation: false, devicePixelRatio: 2.5 });
  let drawing = new Chart(canvas, settings);
  let image = box.appendChild(make("img", "report-chart"));
  image.alt = "";
  image.src = drawing.toBase64Image();
  drawing.destroy();
}

// ---------- The list of boxes to tick ----------
function openPrintBox() {
  let here = document.querySelector(".menu a.here").getAttribute("href").slice(1);
  printChoices.innerHTML = "";

  printParts.forEach(function(part) {
    let possible = !part.canPrint || part.canPrint();
    let choice = printChoices.appendChild(make("div", "print-choice"));
    let label = choice.appendChild(make("label", "tick"));
    let input = label.appendChild(make("input"));
    input.type = "checkbox";
    input.value = part.id;
    input.className = "print-part";
    input.disabled = !possible;
    input.checked = possible && part.id === here;      // the part you are looking at
    let text = label.appendChild(make("span"));
    text.appendChild(partTitle(part));
    text.appendChild(make("small", "", part.about()));

    if (part.id === "countryTable") {
      let tables = choice.appendChild(make("div", "print-tables"));
      Object.keys(overviewTables).forEach(function(key) {
        let small = tables.appendChild(make("label", "tick"));
        let box = small.appendChild(make("input"));
        box.type = "checkbox";
        box.value = key;
        box.checked = key === mode;                    // the tab that is open
        small.appendChild(make("span", "", overviewTables[key]));
      });
    }
  });
  countChoices();
  printBox.showModal();
}

// "🏆 Top 10 countries", or our logo and "Castomize prices"
function partTitle(part) {
  let title = make("strong");
  if (part.id === "ourPrices") {
    let mark = title.appendChild(make("img", "mark"));
    mark.src = "logo.png";
    mark.alt = "";
    title.append(" ");
  }
  title.append(part.title);
  return title;
}

function chosenParts() {
  return printParts.filter(function(part) {
    return printChoices.querySelector(".print-part[value='" + part.id + "']").checked;
  });
}

function countChoices() {
  let parts = printChoices.querySelectorAll(".print-part:not(:disabled)");
  let ticked = printChoices.querySelectorAll(".print-part:checked").length;
  printGo.disabled = ticked === 0;
  printGo.textContent = ticked < 2 ? "Create PDF" : "Create PDF (" + ticked + " parts)";
  printAll.textContent = ticked === parts.length ? "Untick all" : "Tick all";
}

printChoices.addEventListener("change", function(event) {
  let overview = printChoices.querySelector(".print-part[value='countryTable']");
  let tables = Array.from(printChoices.querySelectorAll(".print-tables input"));
  let noTable = tables.every(function(t) { return !t.checked; });
  // the Country overview and its three tables go together
  if (event.target === overview && overview.checked && noTable) tables[0].checked = true;
  if (tables.includes(event.target)) overview.checked = !noTable;
  countChoices();
});

printAll.addEventListener("click", function() {
  let tick = printAll.textContent === "Tick all";
  printChoices.querySelectorAll("input:not(:disabled)").forEach(function(input) { input.checked = tick; });
  countChoices();
});

// ---------- The document ----------
function buildReport(parts) {
  let old = document.getElementById("report");
  if (old) old.remove();

  // a table, because browsers repeat its head at the top of every page: that is where the logo goes
  let report = make("div", "report");
  report.id = "report";
  report.innerHTML = "<table class='report-pages' role='presentation'><thead><tr><td><div class='report-top'>" +
    "<img src='logo.png' alt='Castomize Technologies'><span>Market Opportunity<br>" +
    new Date().toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" }) +
    "</span></div></td></tr></thead><tbody><tr><td class='report-body'></td></tr></tbody></table>";

  let body = report.querySelector(".report-body");
  parts.forEach(function(part) {
    let box = body.appendChild(make("section", "report-part part-" + part.id));
    let title = box.appendChild(make("h2"));
    title.append.apply(title, partTitle(part).childNodes);
    part.fill(box);
  });
  // no double names on the page, and every picture loads now
  body.querySelectorAll("[id]").forEach(function(e) { e.removeAttribute("id"); });
  report.querySelectorAll("img").forEach(function(image) { image.loading = "eager"; });
  document.body.appendChild(report);
  return report;
}

function createPdf() {
  let parts = chosenParts();
  let report = buildReport(parts);
  printBox.close();

  // wait for the logo and the flags, but never more than 4 seconds
  let pictures = Array.from(report.querySelectorAll("img")).map(function(image) {
    return image.decode().catch(function() {});
  });
  let tooLong = new Promise(function(done) { setTimeout(done, 4000); });
  Promise.race([Promise.all(pictures), tooLong]).then(function() {
    document.body.classList.add("with-report");
    // the browser uses the title of the page as the name of the file
    document.title = "Castomize - " + (parts.length === 1 ? parts[0].title.replace(/^[^A-Za-z]+/, "") : "Market Opportunity");
    window.print();
  });
}

// Back to the normal page as soon as someone uses it again
function forgetReport() {
  document.body.classList.remove("with-report");
  document.title = pageTitle;
}
document.addEventListener("pointerdown", forgetReport);
document.addEventListener("keydown", forgetReport);

document.getElementById("printButton").addEventListener("click", openPrintBox);
document.getElementById("printCancel").addEventListener("click", function() { printBox.close(); });
printBox.addEventListener("click", function(event) { if (event.target === printBox) printBox.close(); });   // click outside
printGo.addEventListener("click", createPdf);
