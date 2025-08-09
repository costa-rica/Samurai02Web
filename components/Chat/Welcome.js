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
    const [uploadProgress, setUploadProgress] = useState(0);

  const handleFileChange = (e) => {
    const selectedFile = e.target.files[0];
    if (selectedFile) {
      setFile(selectedFile);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!file) {
      alert("Please select a file to upload.");
      return;
    }
    const response = await fetch(
        `${process.env.NEXT_PUBLIC_API_BASE_URL}/data/upload`,
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${userReducer.token}`, // Add token to Authorization header
          },
          body: file,
        }
      );

  };

  return (
    <TemplateView>
      <main className={styles.main}>
        <h1 className={styles.title}>Welcome</h1>

        <div className={styles.divUploadGroup}>
          <h3>Upload</h3>
          <form onSubmit={handleSubmit} className={styles.form}>
              <div className={styles.divInputGroup}>
                <label htmlFor="dbFileUpload">Upload DB .zip file:</label>
                <input
                  id="dbFileUpload"
                  type="file"
                  accept=".zip"
                  onChange={handleFileChange}
                />
              </div>

              <button type="submit" className={styles.submitButton}>
                Upload
              </button>
            </form>
        </div>


      </main>
    </TemplateView>
  );
}
