import {useCallback, useEffect, useRef, useState} from "react";
import {
  CloudArrowUpIcon,
  PhotoIcon,
  XMarkIcon,
  ExclamationTriangleIcon,
  ArrowPathIcon,
} from "@heroicons/react/24/outline";
import {compressImage, formatFileSize} from "../utils/imageCompress";

const MAX_SIZE_MB = 5;
const ACCEPTED = ["image/jpeg", "image/png", "image/webp", "image/jpg"];

export default function ImageUploader({
  value,
  onChange,
  onUpload,
  uploading = false,
}) {
  const inputRef = useRef(null);
  const [dragOver, setDragOver] = useState(false);
  const [preview, setPreview] = useState(value || null);
  const [error, setError] = useState("");
  const [compressing, setCompressing] = useState(false);
  const [info, setInfo] = useState(null);

  useEffect(() => {
    setPreview(value || null);
  }, [value]);

  const validate = (file) => {
    if (!ACCEPTED.includes(file.type))
      return "Format harus JPG, PNG, atau WEBP.";
    if (file.size > MAX_SIZE_MB * 1024 * 1024)
      return `Ukuran maksimal ${MAX_SIZE_MB} MB.`;
    return "";
  };

  const handleFile = useCallback(
    async (file) => {
      setError("");
      setInfo(null);
      if (!file) return;

      const err = validate(file);
      if (err) {
        setError(err);
        return;
      }

      setCompressing(true);
      try {
        const compressed = await compressImage(file, {
          maxSizeMB: 0.5, // produk 500KB
          maxWidthOrHeight: 1600, // produk 1600px
        });

        setInfo({
          before: file.size,
          after: compressed.size,
          saved: file.size - compressed.size,
        });

        setPreview(URL.createObjectURL(compressed));
        onChange?.(compressed);

        if (onUpload) {
          try {
            await onUpload(compressed);
          } catch (e) {
            setError(e?.message || "Upload gagal.");
          }
        }
      } catch (_) {
        setPreview(URL.createObjectURL(file));
        onChange?.(file);
      } finally {
        setCompressing(false);
      }
    },
    [onChange, onUpload],
  );

  const onDrop = (e) => {
    e.preventDefault();
    setDragOver(false);
    handleFile(e.dataTransfer.files?.[0]);
  };

  const onPick = (e) => {
    handleFile(e.target.files?.[0]);
    e.target.value = "";
  };

  const removeImage = () => {
    setPreview(null);
    setError("");
    setInfo(null);
    onChange?.(null);
    if (inputRef.current) inputRef.current.value = "";
  };

  const busy = uploading || compressing;

  return (
    <div className="space-y-3">
      {!preview ? (
        <div
          onDragOver={(e) => {
            e.preventDefault();
            setDragOver(true);
          }}
          onDragLeave={() => setDragOver(false)}
          onDrop={onDrop}
          onClick={() => !busy && inputRef.current?.click()}
          className={`group relative flex cursor-pointer flex-col items-center justify-center gap-3
            rounded-2xl border-2 border-dashed p-8 text-center transition-all
            ${busy ? "opacity-70 cursor-wait" : ""}
            ${
              dragOver
                ? "border-accent bg-accent-soft scale-[1.01]"
                : "border-line bg-surface/40 hover:border-accent/60 hover:bg-surface/70 dark:border-slate-700 dark:bg-slate-900/40"
            }`}
        >
          <div
            className={`flex h-14 w-14 items-center justify-center rounded-full
              bg-accent-soft text-accent ${dragOver ? "animate-bounce" : ""}`}
          >
            {compressing ? (
              <ArrowPathIcon className="h-7 w-7 animate-spin" />
            ) : (
              <CloudArrowUpIcon className="h-7 w-7" />
            )}
          </div>

          <div>
            <p className="text-sm font-medium text-ink dark:text-white">
              {compressing
                ? "Mengompres gambar…"
                : dragOver
                  ? "Lepaskan file di sini"
                  : "Tarik & lepas gambar"}
            </p>
            <p className="mt-1 text-xs text-muted dark:text-slate-400">
              atau{" "}
              <span className="font-semibold text-accent underline underline-offset-2">
                klik untuk pilih
              </span>{" "}
              • JPG, PNG, WEBP • maks {MAX_SIZE_MB} MB
            </p>
          </div>

          <input
            ref={inputRef}
            type="file"
            accept={ACCEPTED.join(",")}
            onChange={onPick}
            className="hidden"
          />
        </div>
      ) : (
        <div
          className="relative overflow-hidden rounded-2xl border border-line
          bg-white dark:bg-slate-900 dark:border-slate-800"
        >
          <div className="relative aspect-[16/10] w-full overflow-hidden bg-surface dark:bg-slate-800">
            <img
              src={preview}
              alt="Preview produk"
              className="h-full w-full object-cover"
            />
            <button
              type="button"
              onClick={removeImage}
              className="absolute right-3 top-3 rounded-full bg-black/60 p-2 text-white
                backdrop-blur transition hover:bg-black/80 hover:scale-110 active:scale-95"
              title="Hapus gambar"
            >
              <XMarkIcon className="h-4 w-4" />
            </button>

            {compressing && (
              <div className="absolute inset-0 flex items-center justify-center bg-black/40 backdrop-blur-sm">
                <div className="flex flex-col items-center gap-2 text-white">
                  <ArrowPathIcon className="h-6 w-6 animate-spin" />
                  <p className="text-xs font-medium">Mengompres…</p>
                </div>
              </div>
            )}
          </div>

          {/* Info kompresi */}
          {info && !compressing && (
            <div
              className="border-t border-line bg-emerald-50 px-4 py-2 text-xs text-emerald-700
              dark:bg-emerald-500/10 dark:border-slate-800 dark:text-emerald-400"
            >
              ✓ Dikompres: {formatFileSize(info.before)} →{" "}
              {formatFileSize(info.after)}{" "}
              <span className="opacity-70">
                (−{Math.round((info.saved / info.before) * 100)}%)
              </span>
            </div>
          )}

          {!busy && (
            <div className="flex items-center justify-between border-t border-line px-4 py-2.5 dark:border-slate-800">
              <p className="text-xs text-muted dark:text-slate-400">
                Gambar siap disimpan.
              </p>
              <button
                type="button"
                onClick={() => inputRef.current?.click()}
                className="inline-flex items-center gap-1.5 rounded-md px-2 py-1 text-xs font-medium
                  text-accent hover:bg-surface dark:hover:bg-slate-800"
              >
                <PhotoIcon className="h-3.5 w-3.5" />
                Ganti
              </button>
            </div>
          )}

          <input
            ref={inputRef}
            type="file"
            accept={ACCEPTED.join(",")}
            onChange={onPick}
            className="hidden"
          />
        </div>
      )}

      {error && (
        <p className="inline-flex items-center gap-1.5 text-xs font-medium text-rose-600 dark:text-rose-400">
          <ExclamationTriangleIcon className="h-4 w-4" />
          {error}
        </p>
      )}
    </div>
  );
}
