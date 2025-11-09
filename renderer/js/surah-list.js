// surah-list.js
var listDiv = document.getElementById("surahList");
var statusDiv = document.getElementById("status");
var searchInput = document.getElementById("searchInput");

function getSurahList() {
  statusDiv.innerHTML = "Loading...";
  var request = new XMLHttpRequest();
  request.open("GET", "http://api.alquran.cloud/v1/surah", true);
  request.onload = function() {
    if (request.status === 200) {
      var result = JSON.parse(request.responseText);
      showList(result.data);
      statusDiv.innerHTML = "✓ Loaded " + result.data.length + " surahs successfully.";
    } else {
      statusDiv.innerHTML = "✗ Error loading data.";
    }
  };
  request.onerror = function() {
    statusDiv.innerHTML = "✗ Network error. Please check your connection.";
    listDiv.innerHTML = "<div class='card'>Unable to load surahs.</div>";
  };
  request.send();
}

function showList(data) {
  listDiv.innerHTML = "";
  for (var i = 0; i < data.length; i++) {
    var s = data[i];
    var card = document.createElement("div");
    card.className = "card";
    card.innerHTML =
      "<h3>" + s.englishName + " (" + s.name + ")</h3>" +
      "<p>Surah #" + s.number + " - " + s.numberOfAyahs + " Ayahs - " + s.revelationType + "</p>" +
      "<button class='btn' onclick='openSurah(" + s.number + ")'>Open</button>";
    listDiv.appendChild(card);
  }
}

function openSurah(num) {
  window.location = "surah-detail.html?no=" + num;
}

function searchSurah() {
  var text = searchInput.value.toLowerCase();
  if (text === "") {
    getSurahList();
    return;
  }
  
  statusDiv.innerHTML = "Searching...";
  var request = new XMLHttpRequest();
  request.open("GET", "http://api.alquran.cloud/v1/surah", true);
  request.onload = function() {
    if (request.status === 200) {
      var result = JSON.parse(request.responseText);
      var filtered = result.data.filter(function(s) {
        return s.englishName.toLowerCase().indexOf(text) > -1;
      });
      if (filtered.length > 0) {
        showList(filtered);
        statusDiv.innerHTML = "✓ Found " + filtered.length + " surah(s).";
      } else {
        listDiv.innerHTML = "<div class='card'>No surahs found.</div>";
        statusDiv.innerHTML = "✗ No results found.";
      }
    } else {
      statusDiv.innerHTML = "✗ Error searching.";
    }
  };
  request.onerror = function() {
    statusDiv.innerHTML = "✗ Network error.";
  };
  request.send();
}

function clearSearch() {
  searchInput.value = "";
  getSurahList();
}

window.onload = getSurahList;
