import { useRef, useState } from 'react';

export default function IdScanStage({ onScanComplete, loading, error }) {
  const fileInputRef = useRef(null);
  const [preview, setPreview] = useState(null);
  const [selectedFile, setSelectedFile] = useState(null);

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setSelectedFile(file);
    setPreview(URL.createObjectURL(file));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (selectedFile) {
      onScanComplete(selectedFile);
    }
  };

  return (
    <div className="flex min-h-screen flex-col items-center justify-center px-8">
      <div className="w-full max-w-2xl text-center">
        <div className="mb-2 inline-flex items-center gap-2 rounded-full bg-teal-500/10 px-4 py-1 text-sm font-medium text-teal-400">
          Step 1 of 3
        </div>
        <h1 className="mt-4 text-5xl font-bold tracking-tight text-white">
          Zero-Wait OPD Kiosk
        </h1>
        <p className="mt-4 text-xl text-slate-400">
          Upload your Aadhaar, license, or government ID to begin triage
        </p>
      </div>

      <form
        onSubmit={handleSubmit}
        className="mt-12 w-full max-w-xl rounded-2xl border border-slate-700 bg-slate-900/80 p-10 shadow-2xl backdrop-blur"
      >
        <label
          htmlFor="id-upload"
          className="flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed border-slate-600 bg-slate-800/50 px-8 py-16 transition hover:border-teal-500 hover:bg-slate-800"
        >
          {preview ? (
            <img
              src={preview}
              alt="ID preview"
              className="mb-4 max-h-48 rounded-lg object-contain"
            />
          ) : (
            <svg
              className="mb-4 h-16 w-16 text-slate-500"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={1.5}
                d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"
              />
            </svg>
          )}
          <span className="text-lg font-semibold text-teal-400">Upload ID</span>
          <span className="mt-2 text-sm text-slate-500">
            Tap to select an image (JPG, PNG)
          </span>
        </label>

        <input
          ref={fileInputRef}
          id="id-upload"
          type="file"
          accept="image/*"
          className="hidden"
          onChange={handleFileChange}
        />

        {error && (
          <p className="mt-4 rounded-lg bg-red-500/10 px-4 py-3 text-center text-red-400">
            {error}
          </p>
        )}

        <button
          type="submit"
          disabled={!selectedFile || loading}
          className="mt-8 w-full rounded-xl bg-teal-600 py-4 text-lg font-semibold text-white transition hover:bg-teal-500 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {loading ? (
            <span className="inline-flex items-center justify-center gap-3">
              <Spinner />
              Scanning ID…
            </span>
          ) : (
            'Continue to Triage'
          )}
        </button>
      </form>
    </div>
  );
}

function Spinner() {
  return (
    <svg
      className="h-6 w-6 animate-spin"
      xmlns="http://www.w3.org/2000/svg"
      fill="none"
      viewBox="0 0 24 24"
    >
      <circle
        className="opacity-25"
        cx="12"
        cy="12"
        r="10"
        stroke="currentColor"
        strokeWidth="4"
      />
      <path
        className="opacity-75"
        fill="currentColor"
        d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"
      />
    </svg>
  );
}
