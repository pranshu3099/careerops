import { useId } from "react";
import { Loader2, Upload } from "lucide-react";

export default function ResumeFilePicker({ onChange, fileName, uploading = false, disabled = false }) {
  const id = useId();

  return (
    <div className="flex min-w-0 flex-wrap items-center gap-x-3 gap-y-2 rounded-xl border border-dashed border-slate-300 bg-white p-2.5">
      <input
        id={id}
        type="file"
        accept="application/pdf,.pdf"
        aria-describedby={`${id}-details`}
        disabled={disabled || uploading}
        onChange={onChange}
        className="peer sr-only"
      />
      <label
        htmlFor={id}
        className="inline-flex shrink-0 cursor-pointer items-center gap-2 rounded-lg border border-indigo-100 bg-indigo-50 px-3 py-2 text-xs font-semibold text-indigo-700 transition-colors hover:bg-indigo-100 peer-focus-visible:ring-2 peer-focus-visible:ring-indigo-500 peer-focus-visible:ring-offset-2 peer-disabled:pointer-events-none peer-disabled:opacity-60"
      >
        {uploading ? (
          <Loader2 aria-hidden="true" className="h-4 w-4 animate-spin" />
        ) : (
          <Upload aria-hidden="true" className="h-4 w-4" />
        )}
        Choose PDF
      </label>
      <div id={`${id}-details`} className="min-w-[6rem] flex-1 text-xs text-slate-500" aria-live="polite">
        {fileName && (
          <p className="truncate font-medium text-slate-700" title={fileName}>
            {fileName}
          </p>
        )}
        <p>{uploading ? "Uploading resume…" : "PDF, up to 5 MB"}</p>
      </div>
    </div>
  );
}
