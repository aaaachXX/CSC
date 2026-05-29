import { useState } from "react";
import { Upload, X, Image as ImageIcon, Loader2 } from "lucide-react";
import { api } from "@/lib/api";
import { toast } from "sonner";
import { SignedImage } from "@/lib/signedImage";

export const ImageUpload = ({
  value,
  onChange,
  folder = "general",
}: {
  value?: string | null;
  onChange: (url: string) => void;
  folder?: string;
}) => {
  const [uploading, setUploading] = useState(false);

  const handleFile = async (file: File) => {
    if (!file.type.startsWith("image/")) { toast.error("Please choose an image file"); return; }
    if (file.size > 5 * 1024 * 1024)     { toast.error("Max file size is 5MB"); return; }
    setUploading(true);
    try {
      const fd = new FormData();
      fd.append("file", file);
      fd.append("bucket", "site-images");
      fd.append("folder", folder);
      const r = await api<{ file_path: string }>("/storage/upload", { method: "POST", body: fd as any });
      // file_path comes back as "site-images/uid/uuid.ext" — store as storage:// ref
      onChange(`storage://${r.file_path}`);
      toast.success("Image uploaded");
    } catch (err: any) {
      toast.error(err.message || "Upload failed");
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="space-y-3">
      {value ? (
        <div className="relative group inline-block">
          <SignedImage src={value} alt="" className="w-32 h-32 object-cover rounded-xl border border-border" />
          <button
            type="button"
            onClick={() => onChange("")}
            className="absolute -top-2 -right-2 w-7 h-7 rounded-full bg-destructive text-destructive-foreground flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      ) : (
        <div className="w-32 h-32 rounded-xl border-2 border-dashed border-border flex items-center justify-center text-muted-foreground">
          <ImageIcon className="w-8 h-8 opacity-50" />
        </div>
      )}

      <label className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-secondary hover:bg-secondary/80 cursor-pointer text-sm transition-colors">
        {uploading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Upload className="w-4 h-4" />}
        {uploading ? "Uploading..." : "Upload Image"}
        <input
          type="file"
          accept="image/*"
          className="hidden"
          disabled={uploading}
          onChange={(e) => {
            const f = e.target.files?.[0];
            if (f) handleFile(f);
            e.currentTarget.value = "";
          }}
        />
      </label>
    </div>
  );
};
