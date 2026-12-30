// =====================================================
//  SEARCH BAR WITH A LIST THAT OPENS
//  Used by "Country overview" and "Castomize prices".
//  Needs: world.js
// =====================================================

let flagFolder = "https://cdn.jsdelivr.net/npm/circle-flags@2.8.3/flags/";

// ---------- Small helpers ----------

// Makes an element, with its text. Text typed by people never becomes HTML.
function make(tag, className, text) {
  let element = document.createElement(tag);
  if (className) element.className = className;
  if (text) element.textContent = text;
  return element;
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

// ---------- The list that opens under a search bar ----------
//   input, panel: the search bar and the box that opens
//   list:         gives what to show for the typed text. Each item is a line of text { text, isTitle }
//                 or something to pick { name, icon, small, done, off, pick }
//   stayOpen:     true to pick several things in a row
//   foot:         what to show at the bottom of the box (optional)
function setupPicker(settings) {
  let input = settings.input;
  let panel = settings.panel;
  let choices = [];          // what can be picked now
  let chosen = -1;           // the one under the arrow keys or the mouse

  function isOpen() { return panel.classList.contains("open"); }

  function draw() {
    let typed = input.value.trim();
    panel.innerHTML = "";
    choices = [];
    settings.list(typed).forEach(function(item) {
      if (item.text) return panel.appendChild(make("p", item.isTitle ? "picker-title" : "picker-hint", item.text));
      let i = choices.length;
      choices.push(item);
      let option = panel.appendChild(make("div", "option"));
      option.id = panel.id + "-" + i;
      option.setAttribute("role", "option");
      option.setAttribute("aria-selected", String(Boolean(item.done)));
      if (item.off) option.setAttribute("aria-disabled", "true");
      option.classList.toggle("done", Boolean(item.done));
      option.classList.toggle("off", Boolean(item.off));
      option.appendChild(item.icon);
      let name = option.appendChild(make("span", "option-name", item.name));
      if (item.small) name.appendChild(make("small", "", item.small));
      if (!item.off) option.appendChild(make("span", "option-sign", item.done ? "✓" : "＋"));
      option.addEventListener("click", function() { pick(item); });
      option.addEventListener("mousemove", function() { if (chosen !== i) pointAt(i); });
    });
    if (settings.foot) panel.appendChild(settings.foot());
  }

  function open() {
    draw();
    panel.scrollTop = 0;
    panel.classList.add("open");
    input.setAttribute("aria-expanded", "true");
    pointAt(input.value.trim() ? 0 : -1);
  }

  function close() {
    panel.classList.remove("open");
    input.setAttribute("aria-expanded", "false");
    input.removeAttribute("aria-activedescendant");
  }

  function pointAt(i) {
    let options = panel.querySelectorAll(".option");
    if (options[chosen]) options[chosen].classList.remove("chosen");
    chosen = i;
    if (!options[i]) return input.removeAttribute("aria-activedescendant");
    options[i].classList.add("chosen");
    options[i].scrollIntoView({ block: "nearest" });
    input.setAttribute("aria-activedescendant", options[i].id);
  }

  function pick(item) {
    if (item.off) return;
    let typed = input.value !== "";
    let place = panel.scrollTop;
    let i = chosen;
    input.value = "";
    if (!settings.stayOpen) {
      close();
      return item.pick();
    }
    item.pick();
    if (typed) return open();          // back to the whole list
    draw();                            // same list, same place, new ticks
    panel.scrollTop = place;
    pointAt(i);
  }

  input.addEventListener("focus", open);
  input.addEventListener("click", function() { if (!isOpen()) open(); });
  input.addEventListener("input", open);
  input.addEventListener("blur", close);
  panel.addEventListener("mousedown", function(event) { event.preventDefault(); });   // keep the cursor in the search bar
  document.addEventListener("pointerdown", function(event) {
    if (isOpen() && event.target !== input && !panel.contains(event.target)) input.blur();
  });
  input.addEventListener("keydown", function(event) {
    let perLine = getComputedStyle(panel).gridTemplateColumns.split(" ").length;
    let steps = { ArrowDown: chosen === -1 ? 1 : perLine, ArrowUp: -perLine };
    if (event.key === "Escape") close();
    if (event.key === "Enter" && isOpen() && choices[chosen]) pick(choices[chosen]);
    if (steps[event.key]) {
      event.preventDefault();
      if (!isOpen()) open();
      let next = chosen + steps[event.key];
      if (next >= 0 && next < choices.length) pointAt(next);
    }
  });

  return { refresh: function() { if (isOpen()) draw(); } };
}
