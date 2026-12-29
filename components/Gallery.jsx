"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import { functions } from "@/lib/wedding";
import { makeZip, saveBlob, splitParts } from "@/lib/zip";
import { photoUrl } from "@/lib/photo-url";
import UploadDialog from "./UploadDialog";

const PAGE = 60;
const tabs = [...functions.map(({ id, name }) => ({ id, name })), { id: "all", name: "All photos" }];
const plural = (n) => `${n} photo${n === 1 ? "" : "s"}`;

export default function Gallery({ start }) {
  const [tab, setTab] = useState(tabs.some((t) => t.id === start) ? start : "haldi");
  const [state, setState] = useState({ status: "loading", photos: [] });
  const [shown, setShown] = useState(PAGE);
  const [picked, setPicked] = useState(null); // null: select mode band hai
  const [open, setOpen] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [zip, setZip] = useState(null);
  const request = useRef(0);
  const viewer = useRef(null);
  const current = tabs.find((t) => t.id === tab);
  const fn = functions.find((f) => f.id === tab);

  const load = useCallback(async (id, fresh) => {
    const mine = ++request.current;
    try {
      const res = await fetch(`/api/photos?function=${id}${fresh ? `&fresh=${Date.now()}` : ""}`);
      if (!res.ok) throw new Error();
      const data = await res.json();
      if (mine === request.current) setState({ status: "ready", photos: data.photos });
    } catch {
      if (mine === request.current) setState({ status: "error", photos: [] });
    }
  }, []);

  useEffect(() => {
    load(tab);
  }, [tab, load]);

  function choose(id) {
    if (id === tab) return;
    setTab(id);
    setState({ status: "loading", photos: [] });
    setShown(PAGE);
    setPicked(null);
    setOpen(null);
  }

  function retry() {
    setState({ status: "loading", photos: [] });
    load(tab, true);
  }

  async function downloadMany(photos) {
    const parts = splitParts(photos);
    const label = current.name.replace(/[^\w]+/g, "-");
    let done = 0;
    let failed = 0;
    setZip({ done, total: photos.length });
    try {
      for (let i = 0; i < parts.length; i++) {
        const result = await makeZip(parts[i], tab === "all", () => setZip({ done: ++done, total: photos.length }));
        failed += result.failed;
        if (result.failed < parts[i].length) {
          saveBlob(result.blob, `Nishant-Shalini-${label}${parts.length > 1 ? `-part-${i + 1}` : ""}.zip`);
        }
      }
      const saved = photos.length - failed;
      setZip({
        message:
          (saved ? `${plural(saved)} downloaded${parts.length > 1 ? ` in ${parts.length} ZIP files` : ""}.` : "") +
          (failed ? ` ${plural(failed)} could not be downloaded. Check your internet and try again.` : ""),
      });
      if (!failed) setPicked(null);
    } catch {
      setZip({ message: "The download stopped. Select fewer photos and try again." });
    }
  }

  function toggle(id) {
    setPicked((old) => {
      const next = new Set(old);
      next.has(id) ? next.delete(id) : next.add(id);
      return next;
    });
  }

  const { status, photos } = state;
  const photo = open === null ? null : photos[open];
  const move = (by) => setOpen((i) => (i + by + photos.length) % photos.length);

  useEffect(() => {
    const el = viewer.current;
    if (photo && !el.open) el.showModal();
    if (!photo && el.open) el.close();
  }, [photo]);

  const busy = zip && !zip.message;

  return (
    <section id="photos" className={`gallery tone-${tab}`}>
      <div className="gallery-head">
        <div>
          <h1>Guest and family photos</h1>
          <p>Pick a function to see its photos. Took some yourself? Add them for everyone.</p>
        </div>
        <button className="button solid" onClick={() => setUploading(true)}>Upload photos</button>
      </div>

      <div className="tabs" role="group" aria-label="Choose a function">
        {tabs.map((t) => (
          <button key={t.id} aria-pressed={t.id === tab} disabled={Boolean(busy)} onClick={() => choose(t.id)}>
            {t.name}
          </button>
        ))}
      </div>

      <div className="panel">
        {status === "loading" && <p className="note" role="status">Loading photos…</p>}

        {status === "error" && (
          <div className="note" role="alert">
            <h3>Photos did not load</h3>
            <p>Check your internet connection and try again.</p>
            <button className="button solid" onClick={retry}>Try again</button>
          </div>
        )}

        {status === "ready" && photos.length === 0 && (
          <div className="note">
            <img src={`/art/scene-${fn ? fn.id : "wedding"}.svg`} alt="" width="150" height="190" />
            <h3>No {fn ? `${fn.name} ` : ""}photos yet</h3>
            <p>
              {fn
                ? `The function is on ${fn.day} ${fn.month}. Its photos will appear here.`
                : "Photos from every function will appear here once the celebrations begin."}
            </p>
          </div>
        )}

        {photos.length > 0 && (
          <>
            <div className="bar">
              <p>{picked ? `${picked.size} of ${photos.length} selected` : plural(photos.length)}</p>
              <div>
                <button className="button" disabled={Boolean(busy)} onClick={() => setPicked(picked ? null : new Set())}>
                  {picked ? "Cancel" : "Select"}
                </button>
                {picked ? (
                  <button
                    className="button solid"
                    disabled={Boolean(busy) || !picked.size}
                    onClick={() => downloadMany(photos.filter((p) => picked.has(p.id)))}
                  >
                    Download selected
                  </button>
                ) : (
                  <button className="button solid" disabled={Boolean(busy)} onClick={() => downloadMany(photos)}>
                    Download all
                  </button>
                )}
              </div>
            </div>

            <ul className="grid">
              {photos.slice(0, shown).map((p, i) => (
                <li key={p.id} className={picked?.has(p.id) ? "picked" : ""}>
                  <button
                    className="thumb"
                    aria-label={picked ? `Select photo ${i + 1}` : `Open photo ${i + 1}`}
                    aria-pressed={picked ? picked.has(p.id) : undefined}
                    onClick={() => (picked ? toggle(p.id) : setOpen(i))}
                  >
                    <img src={photoUrl(p.id, 480)} alt="" loading="lazy" />
                  </button>
                  {!picked && (
                    <a className="save" href={photoUrl(p.id)} download aria-label={`Download photo ${i + 1}`}>
                      <DownloadIcon />
                    </a>
                  )}
                </li>
              ))}
            </ul>
            {photos.length > shown && (
              <button className="button more" onClick={() => setShown(shown + PAGE)}>Show more photos</button>
            )}
          </>
        )}
      </div>

      {zip && (
        <div className="toast" role="status">
          {busy ? (
            <>
              <span>Preparing {zip.done} of {zip.total}. Keep this page open.</span>
              <progress value={zip.done} max={zip.total} />
            </>
          ) : (
            <>
              <span>{zip.message}</span>
              <button onClick={() => setZip(null)}>Close</button>
            </>
          )}
        </div>
      )}

      <dialog
        ref={viewer}
        className="viewer"
        aria-label="Photo"
        onClose={() => setOpen(null)}
        onKeyDown={(e) => {
          if (e.key === "ArrowRight") move(1);
          if (e.key === "ArrowLeft") move(-1);
        }}
      >
        {photo && (
          <>
            <div className="viewer-top">
              <span>{open + 1} of {photos.length}</span>
              <a className="button gold" href={photoUrl(photo.id)} download>Download</a>
              <button className="button line" onClick={() => setOpen(null)}>Close</button>
            </div>
            <img key={photo.id} src={photoUrl(photo.id, 1600)} alt={`Photo ${open + 1}`} />
            <div className="viewer-nav">
              <button className="button line" onClick={() => move(-1)}>Previous</button>
              <button className="button line" onClick={() => move(1)}>Next</button>
            </div>
          </>
        )}
      </dialog>

      {uploading && (
        <UploadDialog
          initial={fn ? tab : "haldi"}
          onClose={() => setUploading(false)}
          onUploaded={(id) => {
            if (id === tab || tab === "all") load(tab, true);
            else choose(id);
          }}
        />
      )}
    </section>
  );
}

function DownloadIcon() {
  return (
    <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M12 4v11M7 11l5 5 5-5M5 20h14" />
    </svg>
  );
}
