import styles from "../../styles/Welcome.module.css";
import TemplateView from "../common/TemplateView";
import { useState, useEffect } from "react";
import { useSelector, useDispatch } from "react-redux";
import { updateRequestTableBodyParams } from "../../reducers/user";

export default function Welcome() {
  const userReducer = useSelector((state) => state.user);
  const dispatch = useDispatch();

  // ==== Upload state ====
  const [file, setFile] = useState(null);
  const [isUploading, setIsUploading] = useState(false);
  const [status, setStatus] = useState("");
  const [contextFileExists, setContextFileExists] = useState(false);

  // ==== Chat state ====
  // const dummy_conversation = [
  //   { id: 1, role: "assistant", content: "Salut, je suis Samurai. Ready to chat?" },
  //   { id: 2, role: "user", content: "Hey! Can you read my CSV once I upload it?" },
  //   { id: 3, role: "assistant", content: "Yep. Upload it and I’ll help you explore it." },
  //   { id: 4, role: "user", content: "Cool. What kind of summaries can you do?" },
  //   { id: 5, role: "assistant", content: "Basic stats, column overviews, and quick insights."  },
  // ];
  const [messageHistoryArray, setMessageHistoryArray] = useState([]);
  const [chatInput, setChatInput] = useState("");
  // const [messages, setMessages] = useState(dummy_conversation);

  useEffect(() => {
    fetchDoesContextFileExist();
  }, []);

  const fetchDoesContextFileExist = async () => {
    try {
      const res = await fetch(
        `${process.env.NEXT_PUBLIC_API_BASE_URL}/data/does-context-file-exist`,
        {
          method: "GET",
          headers: {
            Authorization: `Bearer ${userReducer.token}`,
          },
        }
      );

      if (!res.ok) {
        const text = await res.text();
        throw new Error(text || `Upload failed with status ${res.status}`);
      }

      const data = await res.json().catch(() => ({}));
      setContextFileExists(data?.exists || false);
    } catch (err) {
      console.error(err);
      setStatus(err.message || "Upload failed.");
      alert("Upload failed. Please try again.");
    }
  };

  const fetchDeleteContextFile = async () => {
    try {
      const res = await fetch(
        `${process.env.NEXT_PUBLIC_API_BASE_URL}/data/delete-context-file`,
        {
          method: "DELETE",
          headers: {
            Authorization: `Bearer ${userReducer.token}`,
          },
        }
      );

      if (!res.ok) {
        const text = await res.text();
        throw new Error(text || `Upload failed with status ${res.status}`);
      }

      const data = await res.json().catch(() => ({}));
      setStatus(data?.message || "Upload successful.");
      setContextFileExists(false);
    } catch (err) {
      console.error(err);
      setStatus(err.message || "Upload failed.");
      alert("Upload failed. Please try again.");
    }
  };

  const handleFileChange = (e) => {
    const selectedFile = e.target.files[0];
    if (selectedFile) setFile(selectedFile);
  };

  const handleUploadContextFile = async (e) => {
    e.preventDefault();
    setStatus("");

    if (!file) {
      alert("Please select a file to upload.");
      return;
    }

    // Only CSV now
    const lower = file.name.toLowerCase();
    if (!lower.endsWith(".csv")) {
      alert("Only .csv files are allowed.");
      return;
    }

    try {
      setIsUploading(true);
      const formData = new FormData();
      formData.append("file", file, file.name);

      const res = await fetch(
        `${process.env.NEXT_PUBLIC_API_BASE_URL}/data/receive-structured-data`,
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${userReducer.token}`,
          },
          body: formData,
        }
      );

      if (!res.ok) {
        const text = await res.text();
        throw new Error(text || `Upload failed with status ${res.status}`);
      }

      const data = await res.json().catch(() => ({}));
      setStatus(data?.message || "Upload successful.");
      setContextFileExists(true);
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

  const handleSendMessage = async (e) => {
    e.preventDefault();
    const trimmed = chatInput.trim();
    if (!trimmed) return;

    // const nextId = messageHistoryArray.length
    //   ? Math.max(...messageHistoryArray.map((m) => m.id)) + 1
    //   : 1;
    // const userMsg = { id: nextId, role: "user", content: trimmed };

    const response = await fetch(
      `${process.env.NEXT_PUBLIC_API_BASE_URL}/chat`,
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${userReducer.token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          userMessage: trimmed,
          sessionId: messageHistoryArray.length + 1,
          messageHistoryArray: messageHistoryArray,
        }),
      }
    );

    // if (!res.ok) {
    //   const text = await res.text();
    //   throw new Error(text || `Upload failed with status ${res.status}`);
    // }

    // const data = await res.json().catch(() => ({}));

    // const botMsg = {
    //   id: nextId + 1,
    //   role: "assistant",
    //   content: data?.assistantResponse || "Got it 👍 (stub reply for now).",
    // };
    let resJson = null;
    const contentType = response.headers.get("Content-Type");

    if (contentType?.includes("application/json")) {
      resJson = await response.json();
    }

    if (response.ok) {
      // if (resJson.user.isAdminForKvManagerWebsite) {
      console.log(resJson);
      // resJson.email = email;
      try {
        console.log("resJson", JSON.stringify(resJson));
        // dispatch(loginUser(resJson));
        // router.push("/chat/welcome");
        setMessageHistoryArray(resJson.history);
      } catch (error) {
        console.error("Error logging in:", error.message);
        // setRequestResponseMessage("There's a problem with the website");
        // setIsOpenModalWarning(true);
      }
      // setMessageHistoryArray(prev => [...prev, userMsg, botMsg]);
      // setChatInput("");
    } else {
      const errorMessage =
        resJson?.error || `There was a server error: ${response.status}`;
      console.error(errorMessage);
    }
  };

  return (
    <TemplateView>
      <main className={styles.main}>
        <h1 className={styles.title}>Welcome</h1>

        {/* ===== UPLOAD ===== */}
        {contextFileExists ? (
          <div>
            <button
              // type="submit"
              onClick={fetchDeleteContextFile}
              className={styles.btnDeleteUserContextFile}
              // disabled={!chatInput.trim()}
            >
              Delete User Context File
            </button>
          </div>
        ) : (
          <div className={styles.divUploadGroup}>
            <h3>Upload</h3>
            <form
              onSubmit={handleUploadContextFile}
              encType="multipart/form-data"
              className={styles.form}
            >
              <div className={styles.divInputGroup}>
                <label htmlFor="dbFileUpload">Upload data file (.csv):</label>
                <input
                  id="dbFileUpload"
                  name="file"
                  type="file"
                  accept=".csv"
                  onChange={handleFileChange}
                  className={styles.inputField}
                />
              </div>
              <button
                type="submit"
                className={styles.submitButton}
                disabled={isUploading || !file}
              >
                {isUploading ? "Uploading…" : "Upload"}
              </button>
            </form>
            {status && (
              <p aria-live="polite" className={styles.statusMsg}>
                {status}
              </p>
            )}
          </div>
        )}

        {/* ===== CHAT ===== */}
        <div className={styles.divChatGroup}>
          <h3>Chat</h3>

          <div className={styles.divChatHistory} role="log" aria-live="polite">
            {messageHistoryArray.map((m) => (
              <div
                key={m.id}
                className={`${styles.message} ${
                  m.role === "user" ? styles.fromUser : styles.fromSamurai
                }`}
              >
                {m.messageBoxContent}
              </div>
            ))}
          </div>

          <form
            className={styles.divChatInputGroup}
            onSubmit={handleSendMessage}
          >
            <input
              className={styles.chatInput}
              type="text"
              placeholder="Type a message…"
              value={chatInput}
              onChange={(e) => setChatInput(e.target.value)}
            />
            <button
              type="submit"
              className={`${styles.submitButton} ${styles.chatSendButton}`}
              disabled={!chatInput.trim()}
            >
              Send
            </button>
          </form>
        </div>
      </main>
    </TemplateView>
  );
}
