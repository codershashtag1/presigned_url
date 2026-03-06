import { useState } from "react"
import "./S3Upload.css";
const API_URL = import.meta.env.VITE_API_URL

function S3Upload() {
    const [file, setFile] = useState(null);
    const [key, setKey] = useState(null)
    const [loading, setLoading] = useState(false);

    const handleFileChange = (e) => {
        console.log("File selected:", e.target.files[0]);
        setFile(e.target.files[0]);
    }

    const uploadFile = async () => {
        if(!file) return alert("Select a file first");

        setLoading(true);

        const res = await fetch(`${API_URL}/upload`, {
            method: "POST",
            headers: {
                "Content-Type": "application/json",
            },
            body: JSON.stringify({
                fileName: file.name,
                fileType: file.type
            })
        })

        const { uploadUrl, key } = await res.json();

        await fetch(uploadUrl, {
            method: "PUT",
            headers: {
                "Content-Type": file.type
            },
            body: file
        })

        console.log("S3 key:", key);
        setLoading(false);

        setKey(key)
        alert("Upload successful 🚀");
    }

    const deleteFile = async () => {
        const res = await fetch(
        `${API_URL}/delete?key=${encodeURIComponent("uploads/1770571238134-CERT_Namaste_React.webp")}`,
        {
            method: "DELETE"
        }
    );
        const result = await res.text()
        console.log(result)
        alert(result);
    }


    const getFileURL = async () => {
        console.log("get", key);
        const res = await fetch(`${API_URL}/download?key=${encodeURIComponent("uploads/1771000277765-CERT_Namaste_Node.webp")}`)
        console.log(res);
        const { downloadUrl } = await res.json()
        console.log(downloadUrl);
        window.location.href = downloadUrl;
    }


    return (
        <div className="upload-container">
            <div className="upload-card">
                <h2>Upload File</h2>
                <button
                    className="download-btn"
                    onClick={getFileURL}
                >
                   Download File
                </button>

                <label className="file-label">
                Choose File
                <input type="file" onChange={handleFileChange} hidden />
                </label>
                <p className="file-name">
                    {file ? file.name : "No file chosen"}
                </p>

                <button
                    className="upload-btn"
                    onClick={uploadFile}
                    disabled={loading}
                >
                    {loading ? "Uploading..." : "Upload"}
                </button>
                 <button
                    className="delete-btn"
                    onClick={deleteFile}
                >
                   Delete
                </button>
            </div>
        </div>
    )
}

export default S3Upload