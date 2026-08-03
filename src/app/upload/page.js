"use client";
import { useState, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import { useDispatch } from "react-redux";
import { fetchPosts, fetchStories } from "@/lib/features/posts/postsSlice";
import styles from "./upload.module.css";

export default function Upload() {
  const router = useRouter();
  const dispatch = useDispatch();
  const [user, setUser] = useState(null);
  const [file, setFile] = useState(null);
  const fileInputRef = useRef(null);
  const [caption, setCaption] = useState("");
  const [type, setType] = useState("post");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [dragOver, setDragOver] = useState(false);

  useEffect(() => {
    const storedUser = localStorage.getItem("user");
    if (!storedUser) {
      router.push("/login");
    } else {
      setUser(JSON.parse(storedUser));
    }
  }, [router]);

  const handleUpload = async (e) => {
    e.preventDefault();
    if (!file) return;

    setLoading(true);
    setError("");

    const formData = new FormData();
    formData.append("file", file);
    formData.append("userId", user.username);
    if (type === "post") formData.append("caption", caption);

    try {
      const endpoint = type === "post" ? "/api/posts" : "/api/stories";
      const res = await fetch(endpoint, {
        method: "POST",
        body: formData,
      });

      if (res.ok) {
        if (type === "post") {
          dispatch(fetchPosts());
        } else {
          dispatch(fetchStories());
        }
        router.push("/");
      } else {
        const data = await res.json();
        setError(data.error || "Upload failed");
      }
    } catch (err) {
      setError("An error occurred during upload");
    } finally {
      setLoading(false);
    }
  };

  const handleFileSelect = (selectedFile) => {
    const allowed = [
      "image/jpeg",
      "image/png",
      "image/webp",
      "image/gif",
      "video/mp4",
      "video/webm",
    ];
    if (!allowed.includes(selectedFile.type)) {
      setError("Please select a JPG, PNG, WebP, GIF, MP4, or WebM file.");
      return;
    }
    setError("");
    setFile(selectedFile);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setDragOver(false);
    if (e.dataTransfer.files[0]) {
      handleFileSelect(e.dataTransfer.files[0]);
    }
  };

  if (!user) return null;

  return (
    <div className={`container ${styles.uploadContainer}`}>
      <div className={styles.uploadBox}>
        <h2 className={styles.title}>Create new {type}</h2>

        {/* Type toggle */}
        <div className={styles.typeToggle}>
          <button
            className={type === "post" ? styles.activeType : styles.inactiveType}
            onClick={() => setType("post")}
            type="button"
          >
            📷 Post
          </button>
          <button
            className={type === "story" ? styles.activeType : styles.inactiveType}
            onClick={() => setType("story")}
            type="button"
          >
            ⏱️ Story
          </button>
        </div>

        <form onSubmit={handleUpload} className={styles.form}>
          {/* Drop zone / file selector */}
          {!file ? (
            <div
              className={`${styles.dropZone} ${dragOver ? styles.dropZoneActive : ""}`}
              onClick={() => fileInputRef.current.click()}
              onDragOver={(e) => {
                e.preventDefault();
                setDragOver(true);
              }}
              onDragLeave={() => setDragOver(false)}
              onDrop={handleDrop}
            >
              <div className={styles.dropIcon}>📷</div>
              <p className={styles.dropText}>
                Drag photos and videos here
              </p>
              <button type="button" className="btn-primary" style={{ marginTop: "16px" }}>
                Select from computer
              </button>
            </div>
          ) : (
            <div className={styles.preview}>
              {file.type.startsWith("video/") ? (
                <video
                  src={URL.createObjectURL(file)}
                  controls
                  className={styles.previewImage}
                />
              ) : (
                <img
                  src={URL.createObjectURL(file)}
                  alt="Preview"
                  className={styles.previewImage}
                />
              )}
              <button
                type="button"
                className={styles.removeFile}
                onClick={() => setFile(null)}
              >
                ✕ Remove
              </button>
            </div>
          )}

          <input
            type="file"
            accept="image/jpeg,image/png,image/webp,image/gif,video/mp4,video/webm"
            ref={fileInputRef}
            onChange={(e) => {
              if (e.target.files[0]) handleFileSelect(e.target.files[0]);
            }}
            style={{ display: "none" }}
          />

          {type === "post" && (
            <textarea
              placeholder="Write a caption..."
              className="input-field"
              value={caption}
              onChange={(e) => setCaption(e.target.value)}
              rows="3"
            />
          )}

          <button
            type="submit"
            className="btn-primary"
            disabled={loading || !file}
            style={{ width: "100%", padding: "12px" }}
          >
            {loading ? "Sharing..." : "Share"}
          </button>
        </form>
        {error && <p className={styles.error}>{error}</p>}
      </div>
    </div>
  );
}
