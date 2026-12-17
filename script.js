// ---------- Helpers ----------
function formatNumber(n) {
  if (n === null || n === undefined) {
    return "–";
  }
  return n.toLocaleString("en-US");
}

function hasPrice(c) {
  return c.prices.wrist || c.prices.forearm || c.prices.elbow || c.prices.ankle;
}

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

// ---------- The table ----------
let tableBody = document.getElementById("tableBody");

function showTable(list) {
  tableBody.innerHTML = "";
// ---------- Chart ----------
let chart = null;

function showChart(part) {
  let top10 = countries
    .filter(function(c) {
      return c.fractures[part] !== null;
    })
    .sort(function(a, b) {
      return b.fractures[part] - a.fractures[part];
    })
    .slice(0, 10);

  let names = top10.map(function(c) {
    return c.country;
  });
  let values = top10.map(function(c) {
    return c.fractures[part];
  });

  if (chart) {
    chart.destroy();
  }

  chart = new Chart(document.getElementById("myChart"), {
    type: "bar",
    data: {
      labels: names,
      datasets: [{
        label: partNames[part] + " fractures / year",
        data: values,
        backgroundColor: "#1a6fd1",
        borderRadius: 6
      }]
    },
    options: {
      indexAxis: "y",
      plugins: {
        legend: { display: false }
      }
    }
  });
}

document.getElementById("chartPart").addEventListener("change", function() {
  showChart(this.value);
});

showChart("forearm");
  list.forEach(function(c) {
    let row = document.createElement("tr");
    row.innerHTML =
      "<td>" + c.country + "</td>" +
      "<td>" + formatNumber(c.fractures.wrist) + "</td>" +
      "<td>" + formatNumber(c.fractures.forearm) + "</td>" +
      "<td>" + formatNumber(c.fractures.elbow) + "</td>" +
      "<td>" + formatNumber(c.fractures.ankle) + "</td>" +
      "<td>" + (hasPrice(c) ? "✅" : "–") + "</td>";

    row.addEventListener("click", function() {
      showDetails(c);
    });

    tableBody.appendChild(row);
  });
}

// ---------- Search ----------
let currentList = countries.slice();

document.getElementById("search").addEventListener("input", function() {
  let text = this.value.toLowerCase();
  currentList = countries.filter(function(c) {
    return c.country.toLowerCase().includes(text);
  });
  showTable(currentList);
});

// ---------- Sorting ----------
let sortKey = null;
let sortUp = true;

document.querySelectorAll("th[data-key]").forEach(function(header) {
  header.addEventListener("click", function() {
    let key = header.dataset.key;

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

    document.querySelectorAll("th[data-key]").forEach(function(h) {
      h.classList.remove("up", "down");
    });
    header.classList.add(sortUp ? "up" : "down");

    showTable(currentList);
  });
});

// ---------- Details panel ----------
let details = document.getElementById("details");
let bodyParts = ["wrist", "forearm", "elbow", "ankle"];
let partNames = { wrist: "Wrist / hand", forearm: "Forearm", elbow: "Elbow", ankle: "Ankle" };

function showDetails(c) {
  let html = "<button id='closeDetails'>✕</button>";
  html = html + "<h2>" + c.country + "</h2>";
  html = html + "<table><tr><th>Body part</th><th>Fractures / year</th><th>Lowest competitor price</th><th>Billing code</th></tr>";

  bodyParts.forEach(function(part) {
    html = html + "<tr>" +
      "<td>" + partNames[part] + "</td>" +
      "<td>" + formatNumber(c.fractures[part]) + "</td>" +
      "<td>" + (c.prices[part] || "–") + "</td>" +
      "<td>" + (c.codes[part] || "–") + "</td>" +
      "</tr>";
  });

  html = html + "</table>";
  details.innerHTML = html;
  details.classList.remove("hidden");
  details.scrollIntoView({ behavior: "smooth" });

  document.getElementById("closeDetails").addEventListener("click", function() {
    details.classList.add("hidden");
  });
}

// ---------- Start ----------
showTable(currentList);