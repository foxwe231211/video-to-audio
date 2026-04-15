console.log("server starting...");

const express = require("express");
const multer = require("multer");
const ffmpeg = require("fluent-ffmpeg");
const cors = require("cors");
const path = require("path");
const fs = require("fs");

const app = express();

app.use(cors());
app.use(express.static("public"));

// إنشاء فولدر uploads لو مش موجود
if (!fs.existsSync("uploads")) {
    fs.mkdirSync("uploads");
}

// رفع الملفات
const upload = multer({ dest: "uploads/" });

// تحويل فيديو → صوت
app.post("/convert", upload.single("video"), (req, res) => {
    if (!req.file) {
        return res.status(400).send("No file uploaded");
    }

    const inputPath = req.file.path;
    const outputName = Date.now() + ".mp3";
    const outputPath = path.join("uploads", outputName);

    ffmpeg(inputPath)
        .toFormat("mp3")
        .on("end", () => {
            res.download(outputPath, () => {
                fs.unlinkSync(inputPath);
                fs.unlinkSync(outputPath);
            });
        })
        .on("error", (err) => {
            console.log("FFmpeg error:", err);
            res.status(500).send("Conversion error");
        })
        .save(outputPath);
});

// تشغيل السيرفر (مهم جدًا لـ Railway)
app.listen(process.env.PORT || 3000, () => {
    console.log("server running on port", process.env.PORT || 3000);
});