"use client";
import { useEffect, useRef, useState } from "react";
import { functions, MAX_FILE_MB, MAX_UPLOAD } from "@/lib/wedding";

const TYPES = {
  jpg: "image/jpeg", jpeg: "image/jpeg", png: "image/png", webp: "image/webp",
  gif: "image/gif", heic: "image/heic", heif: "image/heif", avif: "image/avif",
};

const typeOf = (file) =>
  Object.values(TYPES).includes(file.type) ? file.type : TYPES[file.name.split(".").pop().toLowerCase()];

function put(url, file, onProgress) {
  return new Promise((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open("PUT", url);
    xhr.setRequestHeader("Content-Type", typeOf(file));
    xhr.upload.onprogress = (e) => onProgress(e.loaded);
    xhr.onload = () => (xhr.status >= 200 && xhr.status < 300 ? resolve() : reject(new Error()));
    xhr.onerror = () => reject(new Error());
    xhr.send(file);
  });
}

export default function UploadDialog({ initial, onClose, onUploaded }) {
  const dialog = useRef(null);
  const input = useRef(null);
  const [fn, setFn] = useState(initial);
  const [files, setFiles] = useState([]);
  const [code, setCode] = useState("");
  const [needsCode, setNeedsCode] = useState(false);
  const [error, setError] = useState("");
  const [progress, setProgress] = useState(null);
  const [finished, setFinished] = useState(0);
  const busy = progress !== null;

  useEffect(() => {
    dialog.current.showModal();
  }, []);

  useEffect(() => {
    if (!busy) return;
    const warn = (e) => e.preventDefault();
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [busy]);

  function pick(list) {
    const chosen = [...list];
    input.current.value = "";
    if (!chosen.length) return;
    setFinished(0);
    const good = chosen.filter((f) => typeOf(f) && f.size > 0 && f.size <= MAX_FILE_MB * 1024 * 1024);
    if (good.length > MAX_UPLOAD) {
      setFiles([]);
      setError(`You chose ${good.length} photos. Choose up to ${MAX_UPLOAD} at a time.`);
      return;
    }
    setFiles(good);
    const skipped = chosen.length - good.length;
    setError(skipped ? `${skipped} file${skipped > 1 ? "s" : ""} skipped. Only photos up to ${MAX_FILE_MB} MB each can be uploaded.` : "");
  }

  async function upload(event) {
    event.preventDefault();
    if (!files.length || busy) return;
    setError("");
    setProgress(0);
    const failed = [];
    try {
      const res = await fetch("/api/upload", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          function: fn,
          code,
          files: files.map((f) => ({ name: f.name, type: typeOf(f), size: f.size })),
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        if (res.status === 401) {
          setNeedsCode(true);
          setError(needsCode ? data.error : "Enter the upload code shared by the family.");
        } else setError(data.error);
        return;
      }

      const total = files.reduce((sum, f) => sum + f.size, 0);
      const sent = files.map(() => 0);
      let next = 0;
      const worker = async () => {
        while (next < files.length) {
          const i = next++;
          try {
            if (!data.urls[i]) throw new Error();
            await put(data.urls[i], files[i], (loaded) => {
              sent[i] = Math.min(loaded, files[i].size);
              setProgress(sent.reduce((a, b) => a + b, 0) / total);
            });
          } catch {
            failed.push(files[i]);
          }
        }
      };
      await Promise.all([worker(), worker(), worker()]);

      const ok = files.length - failed.length;
      setFiles(failed);
      setFinished(ok);
      if (failed.length) setError(`${failed.length} could not be uploaded. Press Upload to try them again.`);
      if (ok) onUploaded(fn);
    } catch {
      setError("The upload did not start. Check your internet and try again.");
    } finally {
      setProgress(null);
    }
  }

  return (
    <dialog
      ref={dialog}
      className="upload"
      aria-labelledby="upload-title"
      onCancel={(e) => busy && e.preventDefault()}
      onClose={onClose}
    >
      <form onSubmit={upload}>
        <h3 id="upload-title">Upload photos</h3>

        <label htmlFor="upload-function">Which function are these from?</label>
        <select id="upload-function" value={fn} disabled={busy} onChange={(e) => setFn(e.target.value)}>
          {functions.map((f) => <option key={f.id} value={f.id}>{f.name}</option>)}
        </select>

        <input
          ref={input}
          id="upload-files"
          className="file-input"
          type="file"
          accept="image/*,.heic,.heif"
          multiple
          disabled={busy}
          onChange={(e) => pick(e.target.files)}
        />
        <label htmlFor="upload-files" className="drop">
          <b>{files.length ? `${files.length} photo${files.length > 1 ? "s" : ""} chosen` : "Choose photos"}</b>
          <span>{files.length ? "Tap to choose different ones" : `1 to ${MAX_UPLOAD} photos at a time`}</span>
        </label>

        {needsCode && (
          <>
            <label htmlFor="upload-code">Upload code</label>
            <input id="upload-code" value={code} disabled={busy} autoComplete="off" onChange={(e) => setCode(e.target.value)} />
          </>
        )}

        {finished > 0 && (
          <p className="ok" role="status">{finished} photo{finished > 1 ? "s" : ""} uploaded. Thank you!</p>
        )}
        {error && <p className="err" role="alert">{error}</p>}
        {busy && (
          <p className="sending">
            <progress value={progress} max="1" aria-label="Upload progress" />
            Uploading {Math.round(progress * 100)}%. Keep this page open.
          </p>
        )}

        <div className="actions">
          <button type="button" className="button" disabled={busy} onClick={() => dialog.current.close()}>Close</button>
          <button className="button solid" disabled={busy || !files.length}>Upload</button>
        </div>
      </form>
    </dialog>
  );
}
