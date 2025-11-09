// surah-detail.js
var query = new URLSearchParams(window.location.search);
var surahNo = query.get("no");
var fromJournal = query.get("from") === "journal";

var title = document.getElementById("surahTitle");
var info = document.getElementById("surahInfo");
var noteInput = document.getElementById("note");
var ayahInput = document.getElementById("ayahsCompleted");
var msg = document.getElementById("feedback");
var deleteBtn = document.getElementById("deleteBtn");

function loadSurah() {
  if (fromJournal) {
    deleteBtn.style.display = "inline-block";
  }
  
  var request = new XMLHttpRequest();
  request.open("GET", "http://api.alquran.cloud/v1/surah/" + surahNo, true);
  request.onload = function() {
    if (request.status === 200) {
      var data = JSON.parse(request.responseText).data;
      title.innerHTML = data.englishName + " (" + data.name + ")";
      info.innerHTML = "Surah #" + data.number + " - " + data.numberOfAyahs + " Ayahs - " + data.revelationType;
      loadJournal();
    } else {
      showMessage("✗ Failed to load surah.", "error");
    }
  };
  request.onerror = function() {
    showMessage("✗ Network error.", "error");
  };
  request.send();
}

function loadJournal() {
  window.electronAPI.readJournal().then(function(result) {
    var list = result.entries;
    for (var i = 0; i < list.length; i++) {
      if (list[i].surahNumber == surahNo) {
        ayahInput.value = list[i].ayahsCompleted || "";
        noteInput.value = list[i].note || "";
        break;
      }
    }
  });
}

function saveNote() {
  var newEntry = {
    surahNumber: surahNo,
    ayahsCompleted: ayahInput.value || 0,
    note: noteInput.value
  };
  
  window.electronAPI.saveJournal(newEntry).then(function(r) {
    if (r.success === false) {
      showMessage("✗ " + r.message, "error");
    } else {
      showMessage("✓ " + r.message, "success");
    }
  });
}

function deleteNote() {
  if (confirm("Are you sure you want to delete this journal entry?")) {
    window.electronAPI.deleteJournal(surahNo).then(function(r) {
      if (r.success === false) {
        showMessage("✗ " + r.message, "error");
      } else {
        showMessage("✓ " + r.message, "success");
        setTimeout(function() {
          window.location.href = "journal.html";
        }, 1000);
      }
    });
  }
}

function goBack() {
  if (fromJournal) {
    window.location.href = "journal.html";
  } else {
    window.location.href = "surah-list.html";
  }
}

function showMessage(text, type) {
  msg.innerHTML = text;
  msg.className = "status-message " + type;
  msg.style.display = "block";
}

window.onload = loadSurah;
