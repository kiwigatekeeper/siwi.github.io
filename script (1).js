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
      if (mode === "fractures") {
        rowHtml = rowHtml + "<td>" + formatNumber(c.fractures[part]) + "</td>";
      } else if (mode === "prices") {
        rowHtml = rowHtml + "<td>" + formatText(c.prices[part]) + "</td>";
      } else {
        rowHtml = rowHtml + "<td>" + formatText(c.codes[part]) + "</td>";
      }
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

let svg = d3.select("#map").attr("viewBox", "0 0 960 500");
let mapLayer = svg.append("g");
let projection = d3.geoNaturalEarth1().scale(175).translate([480, 265]);
let path = d3.geoPath(projection);
let tooltip = document.getElementById("tooltip");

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

d3.json("https://cdn.jsdelivr.net/npm/world-atlas@2/countries-50m.json").then(function(world) {
  let shapes = topojson.feature(world, world.objects.countries).features.filter(function(d) {
    return d.properties.name !== "Antarctica";
  });

  // 1. Draw every country
  mapLayer.selectAll("path")
    .data(shapes)
    .join("path")
    .attr("d", path)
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

  // 2. A round "pin" on each researched country (helps with tiny ones like Malta)
  let researchedShapes = shapes.filter(function(d) {
    return countryByMapName[d.properties.name];
  });

  mapLayer.selectAll("circle")
    .data(researchedShapes)
    .join("circle")
    .attr("class", "pin")
    .attr("r", 4)
    .attr("cx", function(d) { return path.centroid(d)[0]; })
    .attr("cy", function(d) { return path.centroid(d)[1]; })
    .on("mousemove", function(event, d) {
      showTooltip(event, countryByMapName[d.properties.name]);
    })
    .on("mouseleave", hideTooltip)
    .on("click", function(event, d) {
      showDetails(countryByMapName[d.properties.name]);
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

function showChart(part) {
  let top10 = countries
    .filter(function(c) {
      return c.fractures[part] !== null;
    })
    .sort(function(a, b) {
      return b.fractures[part] - a.fractures[part];
    })
    .slice(0, 10);

  if (chart) {
    chart.destroy();
  }

  chart = new Chart(document.getElementById("myChart"), {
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
      plugins: { legend: { display: false } }
    }
  });
}

document.getElementById("chartPart").addEventListener("change", function() {
  showChart(this.value);
});

// ---------- Start ----------
showTable(currentList);
showChart("forearm");
