const SftpClient = require("ssh2-sftp-client");
const fs = require("fs");
const path = require("path");
const dotenv = require("dotenv");

dotenv.config();

const sftp = new SftpClient();

const connectSFTP = async () => {
  try {
    await sftp.connect({
      host: process.env.SFTP_HOST,
      port: Number(process.env.SFTP_PORT) || 22,
      username: process.env.SFTP_USER,
      password: process.env.SFTP_PASS,
    });

    console.log("SFTP Connected ✅");
  } catch (error) {
    console.error("SFTP Connection Failed ❌", error);
    throw error;
  }
};

const disconnectSFTP = async () => {
  try {
    await sftp.end();
    console.log("SFTP Disconnected ✅");
  } catch (error) {
    console.error("SFTP Disconnect Error ❌", error);
  }
};

const downloadFile = async () => {
  try {
    await connectSFTP();

    const remotePath = "MP1977_inventory_export.csv";

    // Ensure downloads folder exists
    const downloadDir = path.join(__dirname, "../downloads");
    if (!fs.existsSync(downloadDir)) {
      fs.mkdirSync(downloadDir);
    }

    // Create filename with current date (YYYY-MM-DD)
    const today = new Date();
    const dateStr = today.toISOString().split("T")[0]; // "2026-02-25"
    const localFilename = `data_${dateStr}.csv`; // e.g., data_2026-02-25.csv
    const localPath = path.join(downloadDir, localFilename);

    // Optional: remove previous files if you only want today's file
    const files = fs.readdirSync(downloadDir);
    files.forEach(file => {
      if (file.startsWith("data_") && file !== localFilename) {
        fs.unlinkSync(path.join(downloadDir, file));
        console.log(`Removed old file: ${file}`);
      }
    });

    console.log("Downloading from:", remotePath);
    console.log("Saving to:", localPath);

    await sftp.fastGet(remotePath, localPath);

    console.log("File downloaded successfully ✅");

    await disconnectSFTP();

    return localFilename; // return filename if you want to use it in the route
  } catch (error) {
    console.error("Download failed ❌", error);
    await disconnectSFTP();
    throw error;
  }
};

module.exports = {
  downloadFile,
};