const uploadArea = document.getElementById("uploadArea");
const fileInput = document.getElementById("fileInput");
const btn = document.getElementById("convertBtn");
const loader = document.getElementById("loader");
const status = document.getElementById("status");

let selectedFile = null;

// اختيار ملف
uploadArea.addEventListener("click", () => {
    fileInput.click();
});

fileInput.addEventListener("change", () => {
    selectedFile = fileInput.files[0];
    status.innerText = "✔️ تم اختيار: " + selectedFile.name;
});

// Drag & Drop
uploadArea.addEventListener("dragover", (e) => {
    e.preventDefault();
    uploadArea.classList.add("drag");
});

uploadArea.addEventListener("dragleave", () => {
    uploadArea.classList.remove("drag");
});

uploadArea.addEventListener("drop", (e) => {
    e.preventDefault();
    uploadArea.classList.remove("drag");

    selectedFile = e.dataTransfer.files[0];
    status.innerText = "✔️ تم اختيار: " + selectedFile.name;
});

// تحويل
btn.addEventListener("click", async () => {
    if (!selectedFile) {
        status.innerText = "❌ اختار فيديو الأول";
        return;
    }

    loader.style.display = "block";
    status.innerText = "⏳ جاري التحويل...";

    const formData = new FormData();
    formData.append("video", selectedFile);

    try {
        const res = await fetch("http://localhost:3000/convert", {
            method: "POST",
            body: formData
        });

        const blob = await res.blob();
        const url = window.URL.createObjectURL(blob);

        const a = document.createElement("a");
        a.href = url;
        a.download = "audio.mp3";
        a.click();

        loader.style.display = "none";
        status.innerText = "✅ تم التحويل بنجاح";
    } catch (err) {
        loader.style.display = "none";
        status.innerText = "❌ حصل خطأ";
    }
});