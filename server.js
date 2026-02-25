const express = require("express");
const dotenv = require("dotenv");
const { downloadFile } = require("./config");

dotenv.config();

const app = express();
app.use(express.json());

const PORT = process.env.PORT || 5000;

app.get("/", (req, res) => {
  res.send(`Server running on port ${PORT}`);
});

app.get("/download", async (req, res) => {
  try {
    await downloadFile();
    res.json({
      success: true,
      message: "File downloaded successfully",
    });
  } catch (error) {
    console.error("Download route error ❌", error);
    res.status(500).json({
      success: false,
      message: error.message || "Download failed",
    });
  }
});

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});