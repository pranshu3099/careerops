"use client";

import { useState } from "react";
import { applicationResumeUrl, attachApplicationResume, validateResumeFile } from "@/lib/applications";

export default function ApplicationResume({ applicationId, initialResume, onAttached }) {
  const [attachedResume, setAttachedResume] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");
  const resume = attachedResume ?? initialResume;
  const url = applicationResumeUrl(applicationId);

  const handleUpload = async (event) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    const validationError = validateResumeFile(file);
    setError(validationError);
    if (validationError) return;

    setUploading(true);
    try {
      setAttachedResume(await attachApplicationResume(applicationId, file));
      await onAttached?.();
    } catch (uploadError) {
      setError(uploadError.message);
    } finally {
      setUploading(false);
    }
  };

  return (
    <section className="rounded-xl border border-slate-100 bg-slate-50 px-4 py-3">
      <h4 className="text-xs font-semibold text-slate-800">Resume</h4>
      {resume ? (
        <>
          <p className="mt-1 break-all text-sm text-slate-700">{resume.fileName}</p>
          <div className="mt-2 flex gap-4 text-sm font-medium text-indigo-600">
            <a href={url} target="_blank" rel="noopener noreferrer">Open PDF</a>
            <a href={`${url}?download=1`}>Download</a>
          </div>
        </>
      ) : (
        <>
          <p className="mt-1 text-sm text-slate-600">No resume attached</p>
          <label className="mt-2 block text-xs font-medium text-slate-700">
            {uploading ? "Uploading…" : "Attach a PDF (up to 5 MB)"}
            <input
              type="file"
              accept="application/pdf,.pdf"
              disabled={uploading}
              onChange={handleUpload}
              className="mt-1 block w-full text-sm"
            />
          </label>
        </>
      )}
      {error && <p role="alert" className="mt-2 text-xs text-rose-600">{error}</p>}
    </section>
  );
}
