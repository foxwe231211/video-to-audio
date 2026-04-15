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
app.use(express.json());

// إنشاء فولدر uploads
const uploadDir = path.join(__dirname, "uploads");
if (!fs.existsSync(uploadDir)) {
    fs.mkdirSync(uploadDir);
}

// رفع الملفات
const upload = multer({ dest: uploadDir });

// تحويل فيديو → صوت
app.post("/convert", upload.single("video"), (req, res) => {
    if (!req.file) {
        return res.status(400).send("No file uploaded");
    }

    const inputPath = req.file.path;
    const outputName = Date.now() + ".mp3";
    const outputPath = path.join(uploadDir, outputName);

    ffmpeg(inputPath)
        .toFormat("mp3")
        .on("end", () => {
            // إرسال الملف مباشرة
            res.sendFile(outputPath, (err) => {
                // تنظيف الملفات بعد الإرسال
                fs.unlink(inputPath, () => {});
                fs.unlink(outputPath, () => {});
            });
        })
        .on("error", (err) => {
            console.log("FFmpeg error:", err);
            fs.unlink(inputPath, () => {});
            res.status(500).send("Conversion error");
        })
        .save(outputPath);
});

// تشغيل السيرفر
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
    console.log("server running on port", PORT);
});