// =====================================================
//  Market Opportunity
//  Needs: data.js (the list "countries"), Chart.js, D3, TopoJSON
// =====================================================

// ---------- Helpers ----------
function formatNumber(n) {
  if (n === null || n === undefined) {
    return "–";
  }
  return n.toLocaleString("en-US");
}

// 2,000,000 becomes 2M, 500,000 becomes 500k
function shortNumber(n) {
  if (n >= 1000000) return n / 1000000 + "M";
  if (n >= 1000) return n / 1000 + "k";
  return n;
}

function formatText(text) {
  if (!text) {
    return "<span class='empty'>–</span>";
  }
  return text.split(" · ").join("<br>");
}

function hasPrice(c) {
  return c.prices.wrist || c.prices.forearm || c.prices.elbow || c.prices.ankle;
}

let bodyParts = ["wrist", "forearm", "elbow", "ankle"];
let partNames = { wrist: "Wrist / hand", forearm: "Forearm", elbow: "Elbow", ankle: "Ankle" };

// ---------- Key numbers at the top ----------
let totalForearm = 0;
let countriesWithPrices = 0;

countries.forEach(function(c) {
  totalForearm = totalForearm + (c.fractures.forearm || 0);
  if (hasPrice(c)) {
    countriesWithPrices = countriesWithPrices + 1;
  }
});

document.getElementById("statCountries").textContent = countries.length;
document.getElementById("statFractures").textContent = formatNumber(totalForearm);
document.getElementById("statPrices").textContent = countriesWithPrices;

// =====================================================
//  TABLE with 3 tabs: fractures, prices, billing codes
// =====================================================
let tableHead = document.getElementById("tableHead");
let tableBody = document.getElementById("tableBody");

let mode = "fractures";          // which tab is open
let currentList = countries.slice();
let sortKey = null;
let sortUp = true;

// What to write in a cell of the table
function cellText(c, part, mode) {
  if (mode === "fractures") return formatNumber(c.fractures[part]);
  return formatText(mode === "prices" ? c.prices[part] : c.codes[part]);
}

function showTable(list) {
  // 1. Column titles
  let headHtml = "<tr><th data-key='country'>Country</th>";
  bodyParts.forEach(function(part) {
    if (mode === "fractures") {
      headHtml = headHtml + "<th data-key='" + part + "'>" + partNames[part] + "</th>";
    } else {
      headHtml = headHtml + "<th>" + partNames[part] + "</th>";
    }
  });
  headHtml = headHtml + "</tr>";
  tableHead.innerHTML = headHtml;

  // show the little arrow on the sorted column
  if (sortKey) {
    let sortedHeader = tableHead.querySelector("th[data-key='" + sortKey + "']");
    if (sortedHeader) {
      sortedHeader.classList.add(sortUp ? "up" : "down");
    }
  }

  // clicking a column title sorts the table
  tableHead.querySelectorAll("th[data-key]").forEach(function(header) {
    header.addEventListener("click", function() {
      sortBy(header.dataset.key);
    });
  });

  // 2. One row per country
  tableBody.innerHTML = "";
  list.forEach(function(c) {
    let rowHtml = "<td><strong>" + c.country + "</strong></td>";
    bodyParts.forEach(function(part) {
      rowHtml = rowHtml + "<td>" + cellText(c, part, mode) + "</td>";
    });

    let row = document.createElement("tr");
    row.innerHTML = rowHtml;
    row.addEventListener("click", function() {
      showDetails(c);
    });
    tableBody.appendChild(row);
  });
}

function sortBy(key) {
  if (sortKey === key) {
    sortUp = !sortUp;
  } else {
    sortKey = key;
    sortUp = key === "country";
  }

  currentList.sort(function(a, b) {
    let valueA = key === "country" ? a.country : (a.fractures[key] || 0);
    let valueB = key === "country" ? b.country : (b.fractures[key] || 0);
    if (valueA < valueB) return sortUp ? -1 : 1;
    if (valueA > valueB) return sortUp ? 1 : -1;
    return 0;
  });

  showTable(currentList);
}

// Tabs
document.querySelectorAll(".tab").forEach(function(tab) {
  tab.addEventListener("click", function() {
    document.querySelectorAll(".tab").forEach(function(t) {
      t.classList.remove("active");
    });
    tab.classList.add("active");
    mode = tab.dataset.mode;
    if (mode !== "fractures" && sortKey !== "country") {
      sortKey = null;
    }
    showTable(currentList);
  });
});

// Search
document.getElementById("search").addEventListener("input", function() {
  let text = this.value.toLowerCase();
  currentList = countries.filter(function(c) {
    return c.country.toLowerCase().includes(text);
  });
  showTable(currentList);
});

// =====================================================
//  DETAILS panel (opens from the table or the map)
// =====================================================
let details = document.getElementById("details");

function showDetails(c) {
  let html = "<button id='closeDetails'>✕</button>";
  html = html + "<h2>📍 " + c.country + "</h2>";
  html = html + "<table><tr><th>Body part</th><th>Fractures / year</th><th>Lowest competitor price</th><th>Billing code</th></tr>";

  bodyParts.forEach(function(part) {
    html = html + "<tr>" +
      "<td><strong>" + partNames[part] + "</strong></td>" +
      "<td>" + formatNumber(c.fractures[part]) + "</td>" +
      "<td>" + formatText(c.prices[part]) + "</td>" +
      "<td>" + formatText(c.codes[part]) + "</td>" +
      "</tr>";
  });

  html = html + "</table>";
  details.innerHTML = html;
  details.classList.remove("hidden");
  details.scrollIntoView({ behavior: "smooth", block: "center" });

  document.getElementById("closeDetails").addEventListener("click", function() {
    details.classList.add("hidden");
  });
}

// =====================================================
//  WORLD MAP (D3)
// =====================================================

// Our spreadsheet and the map don't always use the same country name
let mapNames = {
  "Czech Republic": "Czechia",
  "United States": "United States of America"
};

let countryByMapName = {};
countries.forEach(function(c) {
  let nameOnMap = mapNames[c.country] || c.country;
  countryByMapName[nameOnMap] = c;
});

function colorFor(c) {
  if (!c) return "#fdf6e3";               // not researched
  let n = c.fractures.forearm;
  if (n === null) return "#a0e7a0";       // researched, no volume data
  if (n > 1000000) return "#e63946";
  if (n > 200000) return "#ff7b54";
  if (n > 50000) return "#ffb347";
  return "#ffe066";
}

// A flat, rectangular world map, like a classroom poster
// "Miller" projection: the flat map you see on classroom posters
function millerRaw(lambda, phi) {
  return [lambda, 1.25 * Math.log(Math.tan(Math.PI / 4 + 0.4 * phi))];
}

let svg = d3.select("#map").attr("viewBox", "0 0 960 480");
let mapLayer = svg.append("g");
let projection = d3.geoProjection(millerRaw);
let path = d3.geoPath(projection);
let tooltip = document.getElementById("tooltip");

// ---------- The "cartoon" trick: rounded, blobby shapes ----------
// We take the points of each coastline and draw a soft curve through them
// instead of straight lines. That's what makes the land look hand-drawn.
let curvyLine = d3.line().curve(d3.curveCatmullRomClosed.alpha(0.5));

function smoothPath(shape) {
  let rings = [];
  let ring = null;
  let stream = projection.stream({
    point: function(x, y) { if (ring) ring.push([x, y]); },
    lineStart: function() { ring = []; },
    lineEnd: function() {
      // skip tiny islands: they turn into messy squiggles when rounded
      if (ring && ring.length > 2 && Math.abs(d3.polygonArea(ring)) > 6) rings.push(ring);
      ring = null;
    },
    polygonStart: function() {},
    polygonEnd: function() {},
    sphere: function() {}
  });
  d3.geoStream(shape, stream);
  return rings.map(function(r) { return curvyLine(r); }).join("");
}

// Put the pin in the middle of the country's biggest piece of land
// (so the USA pin isn't pulled north by Alaska)
function pinPoint(shape) {
  if (shape.geometry.type !== "MultiPolygon") {
    return path.centroid(shape);
  }
  let biggest = null;
  let biggestArea = 0;
  shape.geometry.coordinates.forEach(function(polygon) {
    let piece = { type: "Polygon", coordinates: polygon };
    let area = d3.geoArea(piece);
    if (area > biggestArea) {
      biggestArea = area;
      biggest = piece;
    }
  });
  return path.centroid(biggest);
}

// Tiny countries that are too small for the simple map: we place their pin by hand
let extraPins = [
  { name: "Bahrain", lonLat: [50.55, 26.07] },
  { name: "Hong Kong", lonLat: [114.17, 22.32] },
  { name: "Malta", lonLat: [14.45, 35.9] }
];

function showTooltip(event, c) {
  tooltip.innerHTML =
    "<strong>" + c.country + "</strong><br>" +
    "Forearm fractures: " + formatNumber(c.fractures.forearm) + "<br>" +
    (hasPrice(c) ? "💰 Competitor prices found" : "No competitor prices yet");
  tooltip.style.left = (event.clientX + 15) + "px";
  tooltip.style.top = (event.clientY + 15) + "px";
  tooltip.classList.remove("hidden");
}

function hideTooltip() {
  tooltip.classList.add("hidden");
}

// ---------- The ocean ----------
mapLayer.append("rect")
  .attr("class", "ocean")
  .attr("x", -2000).attr("y", -2000)
  .attr("width", 5000).attr("height", 5000);

// We keep these so the Competitors section can highlight countries later
let countryPaths = null;
let pinDots = null;

// "110m" = the simple version of the world map, perfect for smooth cartoon shapes
d3.json("https://cdn.jsdelivr.net/npm/world-atlas@2/countries-110m.json").then(function(world) {
  // No Antarctica: it only adds a wobbly shape at the bottom
  let geometries = world.objects.countries.geometries.filter(function(g) {
    return g.properties.name !== "Antarctica";
  });
  let shapes = topojson.feature(world, { type: "GeometryCollection", geometries: geometries }).features;
  let allLand = topojson.merge(world, geometries);

  // Zoom the map so the land fills the frame
  projection.fitExtent([[15, 15], [945, 465]], allLand);

  // 1. The pale "halo" around every coast (drawn first, underneath)
  mapLayer.append("path")
    .attr("class", "land-halo")
    .attr("d", smoothPath(allLand));

  // 2. Every country, with soft curvy borders
  countryPaths = mapLayer.append("g")
    .attr("class", "land")
    .selectAll("path")
    .data(shapes)
    .join("path")
    .attr("d", function(d) { return smoothPath(d); })
    .attr("class", function(d) {
      return countryByMapName[d.properties.name] ? "country researched" : "country";
    })
    .style("fill", function(d) {
      return colorFor(countryByMapName[d.properties.name]);
    })
    .on("mousemove", function(event, d) {
      let c = countryByMapName[d.properties.name];
      if (c) showTooltip(event, c);
    })
    .on("mouseleave", hideTooltip)
    .on("click", function(event, d) {
      let c = countryByMapName[d.properties.name];
      if (c) showDetails(c);
    });

  // 3. A thick, dark coastline on top, like a cartoon outline
  mapLayer.append("path")
    .attr("class", "coastline")
    .attr("d", smoothPath(allLand));

  // 4. A round "pin" on each researched country
  let pins = [];
  shapes.forEach(function(d) {
    let c = countryByMapName[d.properties.name];
    if (c) {
      pins.push({ country: c, point: pinPoint(d) });
    }
  });
  extraPins.forEach(function(p) {
    let c = countryByMapName[p.name];
    if (c) {
      pins.push({ country: c, point: projection(p.lonLat) });
    }
  });

  pinDots = mapLayer.selectAll("circle")
    .data(pins)
    .join("circle")
    .attr("class", "pin")
    .attr("r", 4)
    .attr("cx", function(p) { return p.point[0]; })
    .attr("cy", function(p) { return p.point[1]; })
    .on("mousemove", function(event, p) {
      showTooltip(event, p.country);
    })
    .on("mouseleave", hideTooltip)
    .on("click", function(event, p) {
      showDetails(p.country);
    });
});

// 3. Zoom with the mouse wheel, move by dragging
let zoom = d3.zoom()
  .scaleExtent([1, 8])
  .on("zoom", function(event) {
    mapLayer.attr("transform", event.transform);
    mapLayer.selectAll("circle").attr("r", 4 / event.transform.k);
  });

svg.call(zoom);

document.getElementById("resetZoom").addEventListener("click", function() {
  svg.transition().duration(600).call(zoom.transform, d3.zoomIdentity);
});

// =====================================================
//  TOP 10 CHART (Chart.js)
// =====================================================
let chart = null;

// Use the same fonts as the rest of the page
Chart.defaults.font.family = "'Gotham', sans-serif";
Chart.defaults.font.size = 14;
Chart.defaults.color = "#222";

// What the bars are counting, written next to the title
let chartAbout = {
  forearm: "(all forearm fractures per year)",
  wrist: "(all wrist fractures per year)",
  elbow: "(elbow fractures treatable with a cast, per year)",
  ankle: "(ankle fractures treatable with a cast, per year)"
};

// Writes the figure inside each bar, or just after it when the bar is too short
let figuresOnBars = {
  id: "figuresOnBars",
  afterDatasetsDraw: function(chart) {
    let pen = chart.ctx;
    pen.save();
    pen.font = "500 14px Fredoka, sans-serif";
    pen.fillStyle = "#222";
    pen.textBaseline = "middle";
    chart.getDatasetMeta(0).data.forEach(function(bar, i) {
      let text = formatNumber(chart.data.datasets[0].data[i]);
      let width = pen.measureText(text).width;
      let fits = bar.x - bar.base > width + 22;
      pen.textAlign = fits ? "right" : "left";
      pen.fillText(text, fits ? bar.x - 11 : bar.x + 8, bar.y + 1);
    });
    pen.restore();
  }
};

// Everything Chart.js needs to draw the top 10 of a body part
function chartSettings(part) {
  let top10 = countries
    .filter(function(c) {
      return c.fractures[part] !== null;
    })
    .sort(function(a, b) {
      return b.fractures[part] - a.fractures[part];
    })
    .slice(0, 10);

  return {
    type: "bar",
    data: {
      labels: top10.map(function(c) { return c.country; }),
      datasets: [{
        label: partNames[part] + " fractures / year",
        data: top10.map(function(c) { return c.fractures[part]; }),
        backgroundColor: "#ffb347",
        borderColor: "#222",
        borderWidth: 2,
        borderRadius: 8
      }]
    },
    options: {
      indexAxis: "y",
      maintainAspectRatio: false,        // the height comes from .chart-box in style.css
      plugins: { legend: { display: false } },
      scales: {
        y: { ticks: { autoSkip: false }, grid: { display: false } },
        x: { ticks: { maxTicksLimit: 5, callback: shortNumber } }
      }
    },
    plugins: [figuresOnBars]
  };
}

function showChart(part) {
  document.getElementById("chartAbout").textContent = chartAbout[part];
  if (chart) {
    chart.destroy();
  }
  chart = new Chart(document.getElementById("myChart"), chartSettings(part));
}

document.getElementById("chartPart").addEventListener("change", function() {
  showChart(this.value);
});

// =====================================================
//  COMPETITORS: pick one, see its countries and prices
// =====================================================
let competitorButtons = document.getElementById("competitorButtons");
let competitorDetails = document.getElementById("competitorDetails");
let showAllButton = document.getElementById("showAllCompetitors");
let competitorFilters = document.getElementById("competitorFilters");
let sortSelect = document.getElementById("competitorSort");
let typeSelect = document.getElementById("competitorType");
let currentCompetitor = null;

// "patient" in the spreadsheet = the retail price a patient pays
let typeNames = {
  clinic: "🏥 Clinic price",
  patient: "🛒 Retail price",
  distributor: "🚚 Distributor price",
  unclear: "❓ Unclear"
};

function typeBadge(type) {
  return "<span class='badge " + type + "'>" + (typeNames[type] || type) + "</span>";
}

// 1. Group the offers by competitor
let competitors = {};
competitorOffers.forEach(function(offer) {
  if (!competitors[offer.competitor]) {
    competitors[offer.competitor] = [];
  }
  competitors[offer.competitor].push(offer);
});

function countriesOf(name) {
  let list = [];
  competitors[name].forEach(function(offer) {
    if (!list.includes(offer.country)) list.push(offer.country);
  });
  return list;
}

// 2. One button per competitor, the ones in the most countries first
let competitorNames = Object.keys(competitors).sort(function(a, b) {
  return countriesOf(b).length - countriesOf(a).length || a.localeCompare(b);
});

competitorNames.forEach(function(name) {
  let button = document.createElement("button");
  button.className = "chip";
  button.innerHTML = name + "<span class='count'>" + countriesOf(name).length + "</span>";
  button.addEventListener("click", function() {
    showCompetitor(name, button);
  });
  competitorButtons.appendChild(button);
});

// 3. Show one competitor: a table of its prices + highlight on the map
function showCompetitor(name, button) {
  document.querySelectorAll(".chip").forEach(function(b) {
    b.classList.remove("active");
  });
  button.classList.add("active");
  showAllButton.classList.remove("hidden");
  competitorFilters.classList.remove("hidden");

  currentCompetitor = name;
  showCompetitorTable();
  highlightOnMap(countriesOf(name));
}

// Draws the price table, using the "Sort by" and "Show" menus
function showCompetitorTable() {
  let name = currentCompetitor;
  let sortBy = sortSelect.value;
  let type = typeSelect.value;

  // keep only the price type that was picked
  let offers = competitors[name].filter(function(o) {
    return type === "all" || o.type === type;
  });

  // sort the rows
  offers.sort(function(a, b) {
    if (sortBy === "low") return a.priceNumber - b.priceNumber;
    if (sortBy === "high") return b.priceNumber - a.priceNumber;
    return a.country.localeCompare(b.country) || a.priceNumber - b.priceNumber;
  });

  if (offers.length === 0) {
    competitorDetails.innerHTML = "<p class='competitor-summary'><strong>" + name +
      "</strong> has no " + (type === "patient" ? "retail" : type) + " prices in our research.</p>";
    return;
  }

  let places = [];
  offers.forEach(function(o) {
    if (!places.includes(o.country)) places.push(o.country);
  });
  let cheapest = offers.reduce(function(min, o) {
    return o.priceNumber < min.priceNumber ? o : min;
  });

  let html = "<p class='competitor-summary'><strong>" + name + "</strong> · " +
    offers.length + (offers.length === 1 ? " price" : " prices") + " in " +
    places.length + (places.length === 1 ? " country" : " countries") +
    " · cheapest: <span class='price-tag'>S$" + cheapest.price + "</span> " +
    typeBadge(cheapest.type) + " in " + cheapest.country + "</p>";

  html = html + "<div class='table-box'><table><tr><th>#</th><th>Country</th><th>Body part</th><th>Product</th><th>Price (SGD)</th><th>Price type</th></tr>";
  offers.forEach(function(o, i) {
    html = html + "<tr>" +
      "<td>" + (i + 1) + "</td>" +
      "<td><strong>" + o.country + "</strong></td>" +
      "<td>" + partNames[o.part] + "</td>" +
      "<td>" + o.product + "</td>" +
      "<td><span class='price-tag'>S$" + o.price + "</span></td>" +
      "<td>" + typeBadge(o.type) + "</td>" +
      "</tr>";
  });
  html = html + "</table></div>";
  competitorDetails.innerHTML = html;
}

sortSelect.addEventListener("change", showCompetitorTable);
typeSelect.addEventListener("change", showCompetitorTable);

// Fade out every country where this competitor doesn't sell
function highlightOnMap(places) {
  if (!countryPaths) return;
  let mapNamesOfPlaces = places.map(function(p) { return mapNames[p] || p; });

  countryPaths.classed("dimmed", function(d) {
    return places.length > 0 && !mapNamesOfPlaces.includes(d.properties.name);
  });
  pinDots.classed("dimmed", function(p) {
    return places.length > 0 && !places.includes(p.country.country);
  });
}

showAllButton.addEventListener("click", function() {
  document.querySelectorAll(".chip").forEach(function(b) {
    b.classList.remove("active");
  });
  competitorDetails.innerHTML = "";
  currentCompetitor = null;
  showAllButton.classList.add("hidden");
  competitorFilters.classList.add("hidden");
  highlightOnMap([]);
});

// =====================================================
//  LEFT MENU: a route with one stop per part of the page
//  The orange dot travels along the trail as you scroll
// =====================================================
function setupMenu() {
  let menu = document.getElementById("menu");
  let links = Array.from(menu.querySelectorAll("a"));
  let route = d3.select("#menuRoute");
  let button = document.getElementById("menuButton");
  let calm = window.matchMedia("(prefers-reduced-motion: reduce)");

  let halo = route.append("path").attr("class", "trail-halo");
  let trail = route.append("path").attr("class", "trail");
  let traveller = null;
  let stopLengths = [];   // how far along the trail each stop is
  let here = 0;           // the stop we are at
  let position = 0;       // where the dot is now, along the trail
  let moving = false;
  let clicked = false;    // true while the page scrolls to a clicked stop

  // 1. Draw the trail through the middle of every link, left-right-left
  function drawRoute() {
    let points = links.map(function(link, i) {
      return [i % 2 === 0 ? 21 : 34, link.offsetTop + link.offsetHeight / 2];
    });
    route.attr("height", points[points.length - 1][1] + 20);

    let line = d3.line().curve(d3.curveMonotoneY)(points);
    halo.attr("d", line);
    trail.attr("d", line);
    route.selectAll(".stop").data(points).join("circle")
      .attr("class", "stop").attr("r", 6)
      .attr("cx", function(p) { return p[0]; })
      .attr("cy", function(p) { return p[1]; });
    if (!traveller) traveller = route.append("circle").attr("class", "traveller").attr("r", 8.5);
    traveller.raise();

    // find each stop on the trail (the trail always goes down, so we can halve and halve)
    let path = trail.node();
    stopLengths = points.map(function(p) {
      let low = 0, high = path.getTotalLength();
      for (let i = 0; i < 20; i++) {
        let middle = (low + high) / 2;
        if (path.getPointAtLength(middle).y < p[1]) low = middle; else high = middle;
      }
      return low;
    });
    position = stopLengths[here];
    placeTraveller();
  }

  function placeTraveller() {
    let point = trail.node().getPointAtLength(position);
    traveller.attr("cx", point.x).attr("cy", point.y);
  }

  // 2. Move the dot a bit closer to its stop on every frame
  function travel() {
    let distance = stopLengths[here] - position;
    if (Math.abs(distance) < 0.3 || calm.matches) {
      position = stopLengths[here];
      moving = false;
    } else {
      position = position + distance * 0.13;
      requestAnimationFrame(travel);
    }
    placeTraveller();
  }

  function goTo(index) {
    links.forEach(function(link, i) {
      link.classList.toggle("here", i === index);
      if (i === index) link.setAttribute("aria-current", "true");
      else link.removeAttribute("aria-current");
    });
    here = index;
    if (!moving) {
      moving = true;
      requestAnimationFrame(travel);
    }
  }

  // 3. Which part of the page are we looking at?
  function findStop() {
    if (window.scrollY < 10) return 0;   // at the very top: always the first stop
    let atBottom = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4;
    let found = 0;
    links.forEach(function(link, i) {
      let section = document.querySelector(link.getAttribute("href"));
      if (atBottom || section.getBoundingClientRect().top < window.innerHeight * 0.4) found = i;
    });
    return found;
  }

  function update() {
    if (clicked) return;
    let found = findStop();
    if (found !== here) goTo(found);
  }

  let waiting = null;
  window.addEventListener("scroll", function() {
    update();
    clearTimeout(waiting);
    waiting = setTimeout(function() { clicked = false; }, 150);   // the page stopped scrolling
  }, { passive: true });

  // 4. Clicks: go to that part
  links.forEach(function(link, i) {
    link.addEventListener("click", function() {
      clicked = true;
      clearTimeout(waiting);
      waiting = setTimeout(function() { clicked = false; }, 300);
      goTo(i);
      openMenu(false);
    });
  });

  // 5. Phones and tablets: open and close
  function openMenu(open) {
    let wasOpen = document.body.classList.contains("menu-open");
    if (open === wasOpen) return;
    document.body.classList.toggle("menu-open", open);
    button.setAttribute("aria-expanded", open);
    button.textContent = open ? "✕ Close" : "☰ Menu";
  }

  button.addEventListener("click", function() {
    openMenu(!document.body.classList.contains("menu-open"));
  });
  document.getElementById("menuShade").addEventListener("click", function() { openMenu(false); });
  document.getElementById("printButton").addEventListener("click", function() { openMenu(false); });
  document.addEventListener("keydown", function(event) {
    if (event.key === "Escape" && document.body.classList.contains("menu-open")) {
      openMenu(false);
      button.focus();
    }
  });

  // Draw now, and again when the size or the font changes
  drawRoute();
  goTo(findStop());
  window.addEventListener("resize", function() { drawRoute(); update(); });
  document.fonts.ready.then(drawRoute);
}

// ---------- Start ----------
showTable(currentList);
setupMenu();

// The chart is drawn like a picture, so we wait until Gotham has loaded first
Promise.all([document.fonts.load("14px Gotham"), document.fonts.load("500 14px Fredoka")]).then(function() {
  showChart("forearm");
}).catch(function() {
  showChart("forearm");
});
