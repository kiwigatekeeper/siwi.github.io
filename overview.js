// =====================================================
//  COUNTRY OVERVIEW
//  One table with 3 tabs. Pick several countries and regions: each region shows
//  its own total and its countries, and the last line adds everything up.
//  Needs: data.js, world.js, script.js and picker.js
// =====================================================
let tableHead = document.getElementById("tableHead");
let tableBody = document.getElementById("tableBody");
let tableFoot = document.getElementById("tableFoot");
let pickedBox = document.getElementById("picked");
let overviewNote = document.getElementById("overviewNote");

let mode = "fractures";                         // which tab is open
let picked = { regions: [], countries: [] };    // names. Nothing picked = every country
let folded = [];                                // the regions that hide their countries
let sortKey = null;
let sortUp = true;

// ---------- Regions ----------
worldRegions.forEach(function(region) {
  region.all = region.codes.split(" ").map(function(code) {
    return world.find(function(c) { return c.code === code; }).name;
  });
  region.list = countries.filter(function(c) { return region.all.includes(c.country); });
  region.missing = region.all.filter(function(name) {
    return !region.list.some(function(c) { return c.country === name; });
  });
  region.names = [region.name].concat(region.other).map(plain);
});

function findRegion(name) {
  return worldRegions.find(function(region) { return region.name === name; });
}

// Three small flags, the biggest markets first
function regionFlags(region) {
  let names = region.list.slice().sort(function(a, b) { return (b.fractures.forearm || 0) - (a.fractures.forearm || 0); })
    .map(function(c) { return c.country; });
  let box = make("span", "flags");
  names.concat(region.missing).slice(0, 3).forEach(function(name) { box.appendChild(flag(name)); });
  return box;
}

// ---------- What the table shows ----------
function sorted(list) {
  if (!sortKey) return list.slice();
  return list.slice().sort(function(a, b) {
    let order = sortKey === "country" ? a.country.localeCompare(b.country)
      : (a.fractures[sortKey] || 0) - (b.fractures[sortKey] || 0);
    return sortUp ? order : -order;
  });
}

function addUp(list, part) {
  return list.reduce(function(sum, c) { return sum + (c.fractures[part] || 0); }, 0);
}

// The groups of the table: one per region, then the countries picked one by one
function getGroups() {
  if (picked.regions.length + picked.countries.length === 0) return [{ list: sorted(countries) }];

  let groups = picked.regions.map(function(name) {
    let region = findRegion(name);
    return { region: region, list: sorted(region.list) };
  });
  if (sortKey && sortKey !== "country") {
    groups.sort(function(a, b) {
      let order = addUp(a.list, sortKey) - addUp(b.list, sortKey);
      return sortUp ? order : -order;
    });
  }
  let alone = countries.filter(function(c) {
    return picked.countries.includes(c.country) && !groups.some(function(g) { return g.list.includes(c); });
  });
  if (alone.length > 0) groups.push({ list: sorted(alone), title: groups.length > 0 ? "Other countries" : "" });
  return groups;
}

// Every country of the table, once
function shownCountries() {
  let groups = getGroups();
  return countries.filter(function(c) { return groups.some(function(g) { return g.list.includes(c); }); });
}

// ---------- The table, as HTML (the page and the PDF both use it) ----------
function cellText(c, part, mode) {
  if (mode === "fractures") return formatNumber(c.fractures[part]);
  return formatText(mode === "prices" ? c.prices[part] : c.codes[part]);
}

// The sum of a column. It says so when some countries have no figure.
function sumCells(list) {
  return bodyParts.map(function(part) {
    let known = list.filter(function(c) { return c.fractures[part] !== null && c.fractures[part] !== undefined; }).length;
    if (known === 0) return "<td>–</td>";
    return "<td>" + formatNumber(addUp(list, part)) +
      (known < list.length ? "<small>" + known + " of " + list.length + " countries</small>" : "") + "</td>";
  }).join("");
}

function howMany(n) { return n + (n === 1 ? " country" : " countries"); }

function overviewHtml(mode) {
  let html = { head: "<tr><th data-key='country'>Country</th>", body: "", foot: "" };
  bodyParts.forEach(function(part) {
    html.head = html.head + "<th" + (mode === "fractures" ? " data-key='" + part + "'" : "") + ">" + partNames[part] + "</th>";
  });
  html.head = html.head + "</tr>";

  getGroups().forEach(function(group) {
    let isFolded = false;
    if (group.region) {
      let region = group.region;
      isFolded = folded.includes(region.name);
      html.body = html.body + "<tr class='region-row' data-region='" + region.name + "'><td><button class='region-fold' aria-expanded='" + !isFolded + "'>" +
        "<span class='arrow'>▼</span>" + regionFlags(region).outerHTML + "<strong>" + region.name + "</strong></button>" +
        "<small>" + region.list.length + " of " + howMany(region.all.length) + "</small></td>" +
        (mode === "fractures" ? sumCells(group.list) : "<td colspan='4'></td>") + "</tr>";
    } else if (group.title) {
      html.body = html.body + "<tr class='region-row plain'><td><strong>" + group.title + "</strong></td><td colspan='4'></td></tr>";
    }
    if (isFolded) return;

    group.list.forEach(function(c) {
      html.body = html.body + "<tr class='country-row" + (group.region ? " inside" : "") + "' data-country='" + c.country + "'><td><strong>" + c.country + "</strong></td>";
      bodyParts.forEach(function(part) { html.body = html.body + "<td>" + cellText(c, part, mode) + "</td>"; });
      html.body = html.body + "</tr>";
    });
    if (group.region && group.region.missing.length > 0 && group.region.missing.length <= 10) {
      html.body = html.body + "<tr class='missing-row'><td colspan='5'>No data yet: " + group.region.missing.join(", ") + "</td></tr>";
    }
  });

  let shown = shownCountries();
  if (mode === "fractures" && shown.length > 1) {
    html.foot = "<tr class='total-row'><td><strong>Total</strong><small>" + howMany(shown.length) + "</small></td>" + sumCells(shown) + "</tr>";
  }
  return html;
}

// "Cyprus is in two of your regions", so nobody wonders why the lines and the total differ
function overlapText() {
  let twice = countries.filter(function(c) {
    return picked.regions.filter(function(name) { return findRegion(name).list.includes(c); }).length > 1;
  });
  if (twice.length === 0) return "";
  let names = twice.length <= 5 ? twice.map(function(c) { return c.country; }).join(", ") : howMany(twice.length);
  return names + (twice.length === 1 ? " is" : " are") + " in more than one of your regions, but counted only once in the total.";
}

function showTable() {
  let html = overviewHtml(mode);
  tableHead.innerHTML = html.head;
  tableBody.innerHTML = html.body;
  tableFoot.innerHTML = html.foot;
  overviewNote.textContent = mode === "fractures" ? overlapText() : "";

  // the little arrow on the sorted column
  let sortedHeader = sortKey && tableHead.querySelector("th[data-key='" + sortKey + "']");
  if (sortedHeader) sortedHeader.classList.add(sortUp ? "up" : "down");
}

// ---------- The stickers of what is picked ----------
function showPicked() {
  let before = Array.from(pickedBox.querySelectorAll(".sticker")).map(function(s) { return s.dataset.name; });
  pickedBox.innerHTML = "";
  ["regions", "countries"].forEach(function(kind) {
    picked[kind].forEach(function(name) {
      let sticker = pickedBox.appendChild(make("button", "sticker"));
      sticker.dataset.name = name;
      sticker.setAttribute("aria-label", "Remove " + name);
      sticker.appendChild(kind === "regions" ? regionFlags(findRegion(name)) : flag(name));
      sticker.append(name);
      sticker.appendChild(make("span", "cross", "✕"));
      sticker.addEventListener("click", function() { togglePicked(kind, name); });
      if (!before.includes(name)) animate(sticker, [{ transform: "scale(0.4) rotate(-8deg)", opacity: 0 }, { transform: "none", opacity: 1 }], 350);
    });
  });
  if (pickedBox.children.length > 0) {
    let clear = pickedBox.appendChild(make("button", "clear", "Show all " + countries.length + " countries"));
    clear.addEventListener("click", clearPicked);
  }
}

function togglePicked(kind, name) {
  let list = picked[kind];
  if (list.includes(name)) list.splice(list.indexOf(name), 1); else list.push(name);
  showPicked();
  showTable();
}

function clearPicked() {
  picked = { regions: [], countries: [] };
  folded = [];
  showPicked();
  showTable();
  overviewPicker.refresh();
}

// ---------- The search bar ----------
let overviewSearch = document.getElementById("search");

let overviewPicker = setupPicker({
  input: overviewSearch,
  panel: document.getElementById("overviewPicker"),
  stayOpen: true,
  list: function(typed) {
    let text = plain(typed);
    let regions = worldRegions.filter(function(region) {
      return region.names.some(function(name) { return (" " + name).includes(" " + text); });
    });
    let found = searchWorld(typed).map(function(c) { return c.name; });
    let withData = found.filter(function(name) { return countries.some(function(c) { return c.country === name; }); });
    let without = typed ? found.filter(function(name) { return !withData.includes(name); }).slice(0, 6) : [];
    let items = [];

    if (regions.length > 0) items.push({ text: "Regions", isTitle: true });
    regions.forEach(function(region) {
      items.push({
        name: region.name, icon: regionFlags(region), small: region.list.length + " of " + howMany(region.all.length),
        done: picked.regions.includes(region.name), off: region.list.length === 0,
        pick: function() { togglePicked("regions", region.name); }
      });
    });
    if (withData.length > 0) items.push({ text: "Countries", isTitle: true });
    withData.forEach(function(name) {
      items.push({
        name: name, icon: flag(name), done: picked.countries.includes(name),
        pick: function() { togglePicked("countries", name); }
      });
    });
    if (without.length > 0) items.push({ text: "No data yet", isTitle: true });
    without.forEach(function(name) { items.push({ name: name, icon: flag(name), off: true }); });
    if (items.length === 0) items.push({ text: "No country or region has this name." });
    return items;
  },
  foot: function() {
    let foot = make("div", "picker-foot");
    let n = picked.regions.length + picked.countries.length;
    foot.appendChild(make("span", "", n === 0 ? "Pick as many as you like" : n + " picked, " + howMany(shownCountries().length) + " in the table"));
    let done = foot.appendChild(make("button", "", "Done"));
    done.addEventListener("click", function() { overviewSearch.blur(); });
    return foot;
  }
});

// ---------- Clicks in the table ----------
tableHead.addEventListener("click", function(event) {
  let header = event.target.closest("th[data-key]");
  if (!header) return;
  let key = header.dataset.key;
  if (sortKey === key) {
    sortUp = !sortUp;
  } else {
    sortKey = key;
    sortUp = key === "country";
  }
  showTable();
});

tableBody.addEventListener("click", function(event) {
  let row = event.target.closest("tr");
  if (row.dataset.country) {
    showDetails(countries.find(function(c) { return c.country === row.dataset.country; }));
  }
  if (row.dataset.region) {
    let name = row.dataset.region;
    if (folded.includes(name)) folded.splice(folded.indexOf(name), 1); else folded.push(name);
    showTable();
    tableBody.querySelector("[data-region='" + name + "'] button").focus({ preventScroll: true });
  }
});

// ---------- Tabs ----------
document.querySelectorAll(".tab").forEach(function(tab) {
  tab.addEventListener("click", function() {
    document.querySelectorAll(".tab").forEach(function(t) { t.classList.remove("active"); });
    tab.classList.add("active");
    mode = tab.dataset.mode;
    showTable();
  });
});

showTable();
