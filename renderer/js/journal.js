// journal.js
var journalDiv = document.getElementById("journalList");
var status = document.getElementById("status");

function loadJournal() {
  window.electronAPI.readJournal().then(function(result) {
    var data = result.entries;
    journalDiv.innerHTML = "";
    
    if (data.length === 0) {
      journalDiv.innerHTML = "<div class='card'>No journal entries yet.</div>";
      status.innerHTML = "No entries found.";
      return;
    }
    
    for (var i = 0; i < data.length; i++) {
      var j = data[i];
      var card = document.createElement("div");
      card.className = "card";
      card.innerHTML =
        "<h3>Surah " + j.surahNumber + "</h3>" +
        "<p>Ayahs Completed: " + (j.ayahsCompleted || 0) + "</p>" +
        "<p>" + (j.note || "No note yet") + "</p>" +
        "<a class='btn' href='surah-detail.html?no=" + j.surahNumber + "&from=journal'>Open</a>";
      journalDiv.appendChild(card);
    }
    
    status.innerHTML = "✓ Loaded " + data.length + " entries.";
  });
}

window.onload = loadJournal;
