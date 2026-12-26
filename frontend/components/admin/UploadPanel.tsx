"use client";

import { adminApi, type UploadTarget } from "@/utils/api/client";
import { useRef, useState } from "react";
import { StatusPill } from "./StatusPill";

type UploadPanelProps = {
  target: UploadTarget;
  label: string;
  accept: string;
  onUploaded?: () => void;
};

export function UploadPanel({ target, label, accept, onUploaded }: UploadPanelProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");

  const upload = async () => {
    const file = inputRef.current?.files?.[0];
    if (!file) {
      setError("Choose a file first.");
      return;
    }
    setUploading(true);
    setError("");
    try {
      await adminApi.upload(target, file);
      onUploaded?.();
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "Upload failed.");
    } finally {
      setUploading(false);
    }
  };

  return (
    <section className="min-w-0 rounded-xl border border-zinc-700 bg-zinc-900/70 p-4 sm:p-5">
      <div className="flex flex-wrap items-center justify-between gap-3"><h3 className="font-bold">{label}</h3>{uploading && <StatusPill status="uploading" />}</div>
      <div className="mt-4 flex flex-col gap-3 sm:flex-row">
        <input ref={inputRef} type="file" accept={accept} className="max-w-full min-w-0 flex-1 rounded border border-zinc-600 bg-black p-2 text-base file:mr-3 file:max-w-full file:rounded file:border-0 file:bg-white file:px-3 file:py-2 file:font-bold file:text-black" />
        <button type="button" disabled={uploading} onClick={upload} className="min-h-11 rounded bg-red-600 px-5 font-bold hover:bg-red-700 disabled:cursor-wait disabled:opacity-60">{uploading ? "Uploading…" : "Upload"}</button>
      </div>
      {error && <p className="mt-3 text-sm text-red-300">{error}</p>}
    </section>
  );
}
