const pdfInput = document.getElementById("pdfFiles");
const fileList = document.getElementById("fileList");
const clearBtn = document.getElementById("clearBtn");
let files = [];

pdfInput.addEventListener("change", () => {
  files = Array.from(pdfInput.files);
  renderFiles();
});

// Render file cards
function renderFiles() {
  fileList.innerHTML = "";
  files.forEach((file, i) => {
    const li = document.createElement("li");
    li.className = "file-card";
    li.textContent = `${i + 1}. ${file.name}`;
    li.dataset.index = i;
    fileList.appendChild(li);
  });
}

// Enable drag and drop sorting
new Sortable(fileList, {
  animation: 150,
  onEnd: (evt) => {
    const [moved] = files.splice(evt.oldIndex, 1);
    files.splice(evt.newIndex, 0, moved);
    renderFiles();
  },
});

// Clear button
clearBtn.addEventListener("click", () => {
  files = [];
  pdfInput.value = "";
  fileList.innerHTML = "";
});

// Form submit
document.getElementById("mergeForm").addEventListener("submit", (e) => {
  e.preventDefault();
  if (files.length === 0) {
    alert("Please select PDFs first!");
    return;
  }

  const formData = new FormData();
  files.forEach((f) => formData.append("pdfs[]", f));
  files.forEach((_, i) => formData.append("order[]", i));
  formData.append("output_name", document.querySelector("#outputName").value);

  fetch("/merge", { method: "POST", body: formData })
    .then((res) => res.blob())
    .then((blob) => {
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = document.querySelector("#outputName").value;
      a.click();
      window.URL.revokeObjectURL(url);
    });
});
