const express = require("express");
const app = express();
const { S3Client, PutObjectCommand, GetObjectCommand, DeleteObjectCommand } = require("@aws-sdk/client-s3");
const { getSignedUrl } = require("@aws-sdk/s3-request-presigner")
const cors = require("cors");

const s3 = new S3Client({ region: "ap-south-1" })

app.use(cors({
  origin: [
    "http://localhost:5173",
    "http://65.2.74.132",
    "http://65.2.74.132:80"
  ],
  methods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
  allowedHeaders: ["Content-Type", "Authorization"]
}));

app.use(express.json())

app.post("/upload", async (req, res) => {
    const { fileName, fileType } = req.body;

    const command = new PutObjectCommand({
        Bucket: "node-js-file-upload-1679",
        Key: `uploads/${Date.now()}-${fileName}`,
        ContentType: fileType
    })

    const uploadUrl = await getSignedUrl(s3, command, { expiresIn: 300 })

    res.json({
        uploadUrl,
        key: command.input.Key
    })
})

app.get("/download", async (req, res) => {
    const key = req.query.key;
    const command = new GetObjectCommand({
        Bucket: "node-js-file-upload-1679",
        Key: key,
        ResponseContentDisposition: "attachment"
    })

    const downloadUrl = await getSignedUrl(s3, command, { expiresIn: 300 })

    res.json({ downloadUrl })
})

app.delete("/delete", async(req, res) => {
    const key = req.query.key;
    const command = new DeleteObjectCommand({
        Bucket: "node-js-file-upload-1679",
        Key: key,
    })

    let result = await s3.send(command)

    console.log("S3 delete response:", result);
    res.send("File Deleted");
})

app.listen(3000, () => {
    console.log("Server running on port 3000");
})