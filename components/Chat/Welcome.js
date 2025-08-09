import styles from "../../styles/Welcome.module.css";
import TemplateView from "../common/TemplateView";
import { useEffect, useState } from "react";
import { useSelector } from "react-redux";
import { useDispatch } from "react-redux";
import {
  updateRequestTableBodyParams,
} from "../../reducers/user";

export default function Welcome() {
  const userReducer = useSelector((state) => state.user);
  const dispatch = useDispatch();
  const [file, setFile] = useState(null);
  const [isUploading, setIsUploading] = useState(false);
  const [status, setStatus] = useState("");

  const handleFileChange = (e) => {
    const selectedFile = e.target.files[0];
    if (selectedFile) {
      setFile(selectedFile);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setStatus("");

    if (!file) {
      alert("Please select a file to upload.");
      return;
    }

    // Basic client-side validation for .csv and .json
    const lower = file.name.toLowerCase();
    if (!(lower.endsWith(".csv") || lower.endsWith(".json"))) {
      alert("Only .csv or .json files are allowed.");
      return;
    }

    try {
      setIsUploading(true);

      const formData = new FormData();
      // The field name 'file' should match what the Express route expects (e.g., Multer: upload.single('file'))
      formData.append("file", file, file.name);

      const res = await fetch(`${process.env.NEXT_PUBLIC_API_BASE_URL}/data/receive-structured-data`, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${userReducer.token}`,
          // DON'T set Content-Type; the browser will set proper multipart boundary
        },
        body: formData,
      });

      if (!res.ok) {
        const text = await res.text();
        throw new Error(text || `Upload failed with status ${res.status}`);
      }

      const data = await res.json().catch(() => ({}));
      setStatus(data?.message || "Upload successful.");

      // Reset local state and clear the form input
      setFile(null);
      if (e.currentTarget && typeof e.currentTarget.reset === "function") {
        e.currentTarget.reset();
      }
    } catch (err) {
      console.error(err);
      setStatus(err.message || "Upload failed.");
      alert("Upload failed. Please try again.");
    } finally {
      setIsUploading(false);
    }
  };

  return (
    <TemplateView>
      <main className={styles.main}>
        <h1 className={styles.title}>Welcome</h1>

        <div className={styles.divUploadGroup}>
          <h3>Upload</h3>
          <form onSubmit={handleSubmit} encType="multipart/form-data" className={styles.form}>
            <div className={styles.divInputGroup}>
              <label htmlFor="dbFileUpload">Upload data file (.csv or .json):</label>
              <input
                id="dbFileUpload"
                name="file"
                type="file"
                accept=".csv,.json"
                onChange={handleFileChange}
              />
            </div>
            <button type="submit" className={styles.submitButton} disabled={isUploading || !file}>
              {isUploading ? "Uploading…" : "Upload"}
            </button>
          </form>
          {status && (
            <p aria-live="polite" className={styles.statusMsg}>{status}</p>
          )}
        </div>
        <div className={styles.divChatGroup}>
          <h3>Chat</h3>

          <div className={styles.divChatHistory}></div>
          <div className={styles.divChatInputGroup}>
            <div className={styles.divChatInput}></div>
            <div className={styles.divChatInputButtons}>
              <button className={styles.submitButton}> Send </button>
            </div>
          </div>
        </div>
      </main>
    </TemplateView>
  );
}
