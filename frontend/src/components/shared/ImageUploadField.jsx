import React, { useRef, useState } from "react";
import { Upload, X, RefreshCw, Image as ImageIcon, CheckCircle2, AlertCircle } from "lucide-react";
import { apiUploadImage, apiDeleteImage } from "@/api";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import SafeImage from "./SafeImage";

const ALLOWED_TYPES = ["image/jpeg", "image/jpg", "image/png", "image/webp"];
const ALLOWED_EXT_REGEX = /\.(jpe?g|png|webp)$/i;
const MAX_SIZE_BYTES = 5 * 1024 * 1024; // 5 MB

export default function ImageUploadField({
  folder = "general",
  label = "Upload Image",
  hint = "JPG, JPEG, PNG or WEBP · Max 5 MB",
  multiple = false,
  maxFiles = 4,
  value = null, // single: { url, publicId } | null; multiple: [{ url, publicId }]
  onChange,
  onError,
  className = "",
  compact = false,
}) {
  const inputRef = useRef(null);
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [previewUrls, setPreviewUrls] = useState([]);
  const [statusMsg, setStatusMsg] = useState(null); // { type: 'success'|'error', text }
  const [dragOver, setDragOver] = useState(false);

  const items = multiple ? (Array.isArray(value) ? value : []) : value?.url ? [value] : [];

  function validateFile(file) {
    if (!file) return "No file selected.";
    const validMime = ALLOWED_TYPES.includes((file.type || "").toLowerCase());
    const validExt = ALLOWED_EXT_REGEX.test(file.name || "");
    if (!validMime || !validExt) {
      return `Unsupported format "${file.name}". Please choose JPG, JPEG, PNG, or WEBP.`;
    }
    if (file.size > MAX_SIZE_BYTES) {
      const mb = (file.size / (1024 * 1024)).toFixed(2);
      return `"${file.name}" is ${mb} MB. Maximum allowed size is 5 MB.`;
    }
    return null;
  }

  async function handleFiles(fileList) {
    const selected = Array.from(fileList || []);
    if (!selected.length) return;

    const availableSlots = multiple ? Math.max(0, maxFiles - items.length) : 1;
    if (multiple && availableSlots === 0) {
      const msg = `Maximum ${maxFiles} images allowed.`;
      setStatusMsg({ type: "error", text: msg });
      onError?.(msg);
      return;
    }

    const filesToProcess = multiple ? selected.slice(0, availableSlots) : [selected[0]];

    for (const file of filesToProcess) {
      const errMsg = validateFile(file);
      if (errMsg) {
        setStatusMsg({ type: "error", text: errMsg });
        onError?.(errMsg);
        return;
      }
    }

    // Create local object previews BEFORE uploading
    const localPreviews = filesToProcess.map((f) => URL.createObjectURL(f));
    setPreviewUrls(localPreviews);
    setUploading(true);
    setProgress(0);
    setStatusMsg(null);

    try {
      const uploadedResults = [];
      for (let i = 0; i < filesToProcess.length; i++) {
        const file = filesToProcess[i];
        const res = await apiUploadImage(file, folder, (pct) => {
          const overall = Math.round(((i + pct / 100) / filesToProcess.length) * 100);
          setProgress(overall);
        });

        if (!res?.success || !res.data?.url) {
          throw new Error(res?.message || "Image upload failed");
        }
        uploadedResults.push(res.data);
      }

      if (multiple) {
        onChange?.([...items, ...uploadedResults]);
      } else {
        // Delete previous Cloudinary image if replacing an unsaved one or let parent handle
        if (value?.publicId && value.publicId !== uploadedResults[0].publicId) {
          apiDeleteImage(value.publicId).catch(() => {});
        }
        onChange?.(uploadedResults[0]);
      }

      setStatusMsg({
        type: "success",
        text: `${uploadedResults.length} image${uploadedResults.length > 1 ? "s" : ""} uploaded`,
      });
    } catch (err) {
      const msg = err?.message || "Upload failed";
      setStatusMsg({ type: "error", text: msg });
      onError?.(msg);
    } finally {
      localPreviews.forEach((u) => URL.revokeObjectURL(u));
      setPreviewUrls([]);
      setUploading(false);
      setProgress(0);
      if (inputRef.current) inputRef.current.value = "";
    }
  }

  async function handleRemove(idx) {
    const target = items[idx];
    if (!target) return;

    if (target.publicId) {
      const res = await apiDeleteImage(target.publicId);
      if (!res?.success) {
        setStatusMsg({ type: "error", text: res?.message || "Could not delete image" });
        return;
      }
    }

    if (multiple) {
      onChange?.(items.filter((_, i) => i !== idx));
    } else {
      onChange?.(null);
    }
    setStatusMsg({ type: "success", text: "Image removed" });
  }

  return (
    <div className={cn("space-y-2.5", className)}>
      {label && (
        <div className="flex items-center justify-between">
          <label className="text-xs font-semibold text-foreground">{label}</label>
          <span className="text-[11px] text-muted-foreground">{hint}</span>
        </div>
      )}

      <input
        ref={inputRef}
        type="file"
        accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp"
        multiple={multiple}
        className="hidden"
        onChange={(e) => handleFiles(e.target.files)}
      />

      {/* Dropzone */}
      {(multiple ? items.length < maxFiles : items.length === 0) && (
        <div
          onClick={() => !uploading && inputRef.current?.click()}
          onDragOver={(e) => {
            e.preventDefault();
            setDragOver(true);
          }}
          onDragLeave={() => setDragOver(false)}
          onDrop={(e) => {
            e.preventDefault();
            setDragOver(false);
            if (!uploading) handleFiles(e.dataTransfer.files);
          }}
          className={cn(
            "rounded-2xl border-2 border-dashed transition-all cursor-pointer flex flex-col items-center justify-center text-center select-none",
            compact ? "px-4 py-3.5" : "px-5 py-6",
            dragOver
              ? "border-[#E1306C] bg-[#E1306C]/10"
              : "border-border bg-muted/30 hover:border-[#E1306C]/60 hover:bg-accent/40",
            uploading && "pointer-events-none opacity-80"
          )}
        >
          <div className="w-10 h-10 rounded-xl ig-gradient-soft text-[#E1306C] flex items-center justify-center mb-2">
            <Upload size={18} />
          </div>
          <div className="text-xs font-semibold text-foreground">
            {uploading ? `Uploading... ${progress}%` : "Click or drag & drop image here"}
          </div>
          <div className="text-[11px] text-muted-foreground mt-0.5">
            {multiple ? `Up to ${maxFiles} photos (${items.length}/${maxFiles} added)` : hint}
          </div>
        </div>
      )}

      {/* Pre-upload local preview & real upload progress bar */}
      {uploading && (
        <div className="space-y-2 rounded-xl border border-border bg-card p-3">
          {previewUrls.length > 0 && (
            <div className="flex gap-2 flex-wrap">
              {previewUrls.map((url, idx) => (
                <img
                  key={idx}
                  src={url}
                  alt="Upload preview"
                  className="w-16 h-16 rounded-xl object-cover border border-border opacity-80"
                />
              ))}
            </div>
          )}
          <div className="cc-progress-bar">
            <div className="cc-progress-fill" style={{ width: `${progress}%` }} />
          </div>
          <div className="text-[11px] font-mono text-muted-foreground flex justify-between">
            <span>Uploading image...</span>
            <span className="font-bold text-[#E1306C]">{progress}%</span>
          </div>
        </div>
      )}

      {/* Uploaded image previews with Replace & Delete */}
      {items.length > 0 && (
        <div className={cn("grid gap-2.5", multiple ? "grid-cols-2 sm:grid-cols-4" : "grid-cols-1")}>
          {items.map((img, idx) => (
            <div
              key={img.publicId || img.url || idx}
              className="relative group rounded-xl overflow-hidden border border-border bg-muted/30"
            >
              <SafeImage
                src={img.url}
                alt={img.originalName || "Uploaded media"}
                className={cn("w-full object-cover", multiple ? "h-28" : "max-h-56")}
              />
              <div className="absolute top-2 right-2 flex gap-1.5">
                {!multiple && (
                  <Button
                    type="button"
                    size="sm"
                    variant="secondary"
                    className="h-7 px-2.5 text-[11px] rounded-lg bg-black/70 text-white hover:bg-black/85 border-0"
                    onClick={() => inputRef.current?.click()}
                  >
                    <RefreshCw size={11} className="mr-1" />
                    Replace
                  </Button>
                )}
                <Button
                  type="button"
                  size="icon"
                  variant="destructive"
                  className="h-7 w-7 rounded-lg bg-[#FD1D1D]/90 text-white hover:bg-[#FD1D1D] border-0"
                  onClick={() => handleRemove(idx)}
                  title="Delete image"
                >
                  <X size={13} />
                </Button>
              </div>
              {img.format && (
                <div className="absolute bottom-2 left-2 bg-black/60 backdrop-blur-sm text-white font-mono text-[9.5px] px-2 py-0.5 rounded-md uppercase">
                  {img.format} {img.bytes ? `· ${Math.round(img.bytes / 1024)} KB` : ""}
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Status message */}
      {statusMsg && (
        <div
          className={cn(
            "flex items-center gap-1.5 text-xs font-medium px-3 py-2 rounded-xl border",
            statusMsg.type === "error"
              ? "bg-[#FD1D1D]/10 text-[#FD1D1D] border-[#FD1D1D]/25"
              : "bg-emerald-500/10 text-emerald-700 dark:text-emerald-300 border-emerald-500/25"
          )}
        >
          {statusMsg.type === "error" ? <AlertCircle size={14} /> : <CheckCircle2 size={14} />}
          <span>{statusMsg.text}</span>
        </div>
      )}
    </div>
  );
}
