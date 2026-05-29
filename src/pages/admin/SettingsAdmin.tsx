import { AdminLayout } from "@/components/admin/AdminLayout";
import { PageHeader, Field, Input, Textarea, Card } from "@/components/admin/ui";
import { useSiteContent, useSaveSiteContent } from "@/hooks/useSiteContent";
import { useEffect, useState } from "react";
import { Save } from "lucide-react";

interface SettingsData {
  email: string;
  location: string;
  footer_tagline: string;
  footer_copyright: string;
  socials: { twitter: string; instagram: string; linkedin: string; github: string; youtube: string };
}

const SettingsAdmin = () => {
  const { data } = useSiteContent<SettingsData>("settings");
  const save = useSaveSiteContent("settings");
  const [form, setForm] = useState<SettingsData | null>(null);

  const { data: contact } = useSiteContent<any>("contact_section");
  const saveContact = useSaveSiteContent("contact_section");
  const [contactForm, setContactForm] = useState<any>(null);

  useEffect(() => { if (data) setForm(data); }, [data]);
  useEffect(() => { if (contact) setContactForm(contact); }, [contact]);

  if (!form) return <AdminLayout>Loading…</AdminLayout>;

  return (
    <AdminLayout>
      <PageHeader title="Site Settings" description="Contact info, social links and footer text."
        actions={<button onClick={() => save.mutate(form)} className="btn-cyber"><Save className="w-4 h-4" />Save settings</button>} />

      <Card className="mb-5">
        <h2 className="font-semibold mb-4">Contact info</h2>
        <div className="grid md:grid-cols-2 gap-4">
          <Field label="EMAIL"><Input type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} /></Field>
          <Field label="LOCATION"><Input value={form.location} onChange={(e) => setForm({ ...form, location: e.target.value })} /></Field>
        </div>
      </Card>

      <Card className="mb-5">
        <h2 className="font-semibold mb-4">Social links</h2>
        <div className="grid md:grid-cols-2 gap-4">
          {(["twitter", "instagram", "linkedin", "github", "youtube"] as const).map((k) => (
            <Field key={k} label={k.toUpperCase()}>
              <Input value={form.socials[k]} onChange={(e) => setForm({ ...form, socials: { ...form.socials, [k]: e.target.value } })} placeholder="https://..." />
            </Field>
          ))}
        </div>
      </Card>

      <Card className="mb-5">
        <h2 className="font-semibold mb-4">Footer</h2>
        <div className="space-y-3">
          <Field label="TAGLINE"><Textarea rows={2} value={form.footer_tagline} onChange={(e) => setForm({ ...form, footer_tagline: e.target.value })} /></Field>
          <Field label="COPYRIGHT"><Input value={form.footer_copyright} onChange={(e) => setForm({ ...form, footer_copyright: e.target.value })} /></Field>
        </div>
      </Card>

      {contactForm && (
        <Card>
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-semibold">Contact section heading</h2>
            <button onClick={() => saveContact.mutate(contactForm)} className="btn-cyber !py-2 !px-4 text-sm"><Save className="w-4 h-4" />Save heading</button>
          </div>
          <div className="grid md:grid-cols-2 gap-4">
            <Field label="EYEBROW"><Input value={contactForm.eyebrow ?? ""} onChange={(e) => setContactForm({ ...contactForm, eyebrow: e.target.value })} /></Field>
            <Field label="TITLE 1"><Input value={contactForm.title_line1 ?? ""} onChange={(e) => setContactForm({ ...contactForm, title_line1: e.target.value })} /></Field>
            <Field label="TITLE 2"><Input value={contactForm.title_line2 ?? ""} onChange={(e) => setContactForm({ ...contactForm, title_line2: e.target.value })} /></Field>
            <Field label="DESCRIPTION"><Input value={contactForm.description ?? ""} onChange={(e) => setContactForm({ ...contactForm, description: e.target.value })} /></Field>
          </div>
        </Card>
      )}
    </AdminLayout>
  );
};

export default SettingsAdmin;
