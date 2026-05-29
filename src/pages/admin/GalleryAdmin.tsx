import { AdminLayout } from "@/components/admin/AdminLayout";
import { PageHeader, Field, Input, Card } from "@/components/admin/ui";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";
import { useEffect, useState } from "react";
import { ImageUpload } from "@/components/admin/ImageUpload";
import { SignedImage } from "@/lib/signedImage";
import { Plus, Trash2, Save, Image as ImageIcon } from "lucide-react";
import { toast } from "sonner";
import { useSiteContent, useSaveSiteContent } from "@/hooks/useSiteContent";

interface GalleryItem {
  id: string;
  image_url: string;
  title: string | null;
  category: string;
  sort_order: number;
}
interface SectionMeta {
  eyebrow: string;
  title_line1: string;
  title_line2: string;
  description: string;
}

const GalleryAdmin = () => {
  const qc = useQueryClient();

  const { data: meta } = useSiteContent<SectionMeta>("gallery_section");
  const saveMeta = useSaveSiteContent("gallery_section");
  const [secForm, setSecForm] = useState<SectionMeta | null>(null);
  useEffect(() => {
    setSecForm(
      meta ?? {
        eyebrow: "GALLERY",
        title_line1: "Moments",
        title_line2: "Captured",
        description: "A glimpse into our events, workshops and community.",
      }
    );
  }, [meta]);

  const { data: items = [] } = useQuery({
    queryKey: ["gallery_items_admin"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("gallery_items")
        .select("*")
        .order("sort_order");
      if (error) throw error;
      return data as GalleryItem[];
    },
  });

  const save = useMutation({
    mutationFn: async (m: GalleryItem) => {
      const { error } = await supabase.from("gallery_items").upsert(m);
      if (error) throw error;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["gallery_items_admin"] });
      qc.invalidateQueries({ queryKey: ["gallery_items"] });
      toast.success("Saved");
    },
    onError: (e: any) => toast.error(e.message),
  });

  const del = useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from("gallery_items").delete().eq("id", id);
      if (error) throw error;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["gallery_items_admin"] });
      qc.invalidateQueries({ queryKey: ["gallery_items"] });
      toast.success("Deleted");
    },
  });

  const addItem = async () => {
    const { error } = await supabase.from("gallery_items").insert({
      image_url: "",
      title: "New image",
      category: "general",
      sort_order: items.length + 1,
    });
    if (error) toast.error(error.message);
    else qc.invalidateQueries({ queryKey: ["gallery_items_admin"] });
  };

  return (
    <AdminLayout>
      <PageHeader
        title="Gallery"
        description="Upload, organize and categorize gallery images."
      />

      {secForm && (
        <Card className="mb-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-semibold">Section heading</h2>
            <button
              onClick={() => saveMeta.mutate(secForm)}
              className="btn-cyber !py-2 !px-4 text-sm"
            >
              <Save className="w-4 h-4" />
              Save heading
            </button>
          </div>
          <div className="grid md:grid-cols-2 gap-4">
            <Field label="EYEBROW">
              <Input
                value={secForm.eyebrow}
                onChange={(e) => setSecForm({ ...secForm, eyebrow: e.target.value })}
              />
            </Field>
            <Field label="TITLE 1">
              <Input
                value={secForm.title_line1}
                onChange={(e) => setSecForm({ ...secForm, title_line1: e.target.value })}
              />
            </Field>
            <Field label="TITLE 2 (gradient)">
              <Input
                value={secForm.title_line2}
                onChange={(e) => setSecForm({ ...secForm, title_line2: e.target.value })}
              />
            </Field>
            <Field label="DESCRIPTION">
              <Input
                value={secForm.description}
                onChange={(e) => setSecForm({ ...secForm, description: e.target.value })}
              />
            </Field>
          </div>
        </Card>
      )}

      <div className="flex items-center justify-between mb-5">
        <h2 className="font-semibold">Images ({items.length})</h2>
        <button onClick={addItem} className="btn-cyber !py-2 !px-4 text-sm">
          <Plus className="w-4 h-4" />
          Add Image
        </button>
      </div>

      <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {items.map((it) => (
          <ItemCard
            key={it.id}
            item={it}
            onSave={(v) => save.mutate(v)}
            onDelete={() => del.mutate(it.id)}
          />
        ))}
      </div>
    </AdminLayout>
  );
};

const ItemCard = ({
  item,
  onSave,
  onDelete,
}: {
  item: GalleryItem;
  onSave: (m: GalleryItem) => void;
  onDelete: () => void;
}) => {
  const [m, setM] = useState(item);
  useEffect(() => setM(item), [item]);
  return (
    <Card>
      <div className="aspect-video w-full rounded-xl overflow-hidden border border-border bg-secondary/40 mb-4 flex items-center justify-center">
        {m.image_url ? (
          <SignedImage src={m.image_url} alt={m.title ?? ""} className="w-full h-full object-cover" />
        ) : (
          <ImageIcon className="w-8 h-8 text-muted-foreground" />
        )}
      </div>
      <div className="space-y-3">
        <Field label="TITLE">
          <Input
            value={m.title ?? ""}
            onChange={(e) => setM({ ...m, title: e.target.value })}
          />
        </Field>
        <Field label="CATEGORY" hint="Used for filter tabs (e.g. events, workshops).">
          <Input
            value={m.category}
            onChange={(e) =>
              setM({ ...m, category: e.target.value.trim().toLowerCase() || "general" })
            }
          />
        </Field>
        <Field label="SORT ORDER">
          <Input
            type="number"
            value={m.sort_order}
            onChange={(e) => setM({ ...m, sort_order: +e.target.value })}
          />
        </Field>
        <Field label="IMAGE">
          <ImageUpload
            folder="gallery"
            value={m.image_url}
            onChange={(url) => setM({ ...m, image_url: url })}
          />
        </Field>
      </div>
      <div className="flex gap-2 mt-5 pt-5 border-t border-border/50">
        <button
          onClick={() => onSave(m)}
          disabled={!m.image_url}
          className="btn-cyber !py-2 !px-4 text-sm flex-1 justify-center disabled:opacity-50"
        >
          <Save className="w-4 h-4" />
          Save
        </button>
        <button
          onClick={onDelete}
          className="px-4 py-2 rounded-xl bg-destructive/10 text-destructive hover:bg-destructive/20"
        >
          <Trash2 className="w-4 h-4" />
        </button>
      </div>
    </Card>
  );
};

export default GalleryAdmin;
