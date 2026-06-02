"use client";

import { useEffect, useState } from "react";
import { Loader2, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { PageHeader } from "@/components/ui/page-header";
import { useAuthStore } from "@/store/auth-store";
import { authApi, resumeApi } from "@/lib/api";

interface Resume {
  _id: string;
  originalName: string;
  fileSize: number;
  createdAt: string;
}

export default function ProfilePage() {
  const { user, setUser } = useAuthStore();
  const [form, setForm] = useState({
    name: user?.name || "",
    title: user?.title || "",
    bio: user?.bio || "",
  });
  const [resumes, setResumes] = useState<Resume[]>([]);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (user) {
      setForm({ name: user.name, title: user.title || "", bio: user.bio || "" });
    }
    resumeApi.getAll().then((res) => setResumes(res.data.resumes || []));
  }, [user]);

  const handleSave = async () => {
    setSaving(true);
    try {
      const { data } = await authApi.updateProfile(form);
      setUser(data.user);
      toast.success("Settings saved");
    } catch {
      toast.error("Save failed");
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteResume = async (id: string) => {
    if (!confirm("Delete this document?")) return;
    try {
      await resumeApi.delete(id);
      setResumes((prev) => prev.filter((r) => r._id !== id));
      toast.success("Document removed");
    } catch {
      toast.error("Delete failed");
    }
  };

  return (
    <div>
      <PageHeader
        title="Settings"
        description="Manage your profile and uploaded documents."
      />

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Profile</CardTitle>
            <CardDescription>{user?.email}</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <label className="text-label">Full name</label>
              <Input
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
              />
            </div>
            <div className="space-y-2">
              <label className="text-label">Title</label>
              <Input
                placeholder="e.g. Product Manager"
                value={form.title}
                onChange={(e) => setForm({ ...form, title: e.target.value })}
              />
            </div>
            <div className="space-y-2">
              <label className="text-label">Bio</label>
              <textarea
                value={form.bio}
                onChange={(e) => setForm({ ...form, bio: e.target.value })}
                rows={3}
                className="textarea-professional"
              />
            </div>
            <Button onClick={handleSave} disabled={saving}>
              {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : "Save changes"}
            </Button>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Documents</CardTitle>
            <CardDescription>
              {resumes.length} resume{resumes.length !== 1 ? "s" : ""} on file
            </CardDescription>
          </CardHeader>
          <CardContent>
            {resumes.length === 0 ? (
              <p className="text-sm text-[#666666]">No documents uploaded</p>
            ) : (
              <div className="divide-y divide-white/[0.06]">
                {resumes.map((r) => (
                  <div
                    key={r._id}
                    className="flex items-center justify-between gap-4 py-3 first:pt-0 last:pb-0"
                  >
                    <div className="min-w-0">
                      <p className="truncate text-sm text-white">{r.originalName}</p>
                      <p className="text-xs text-[#666666]">
                        {(r.fileSize / 1024).toFixed(0)} KB ·{" "}
                        {new Date(r.createdAt).toLocaleDateString()}
                      </p>
                    </div>
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => handleDeleteResume(r._id)}
                      aria-label="Delete"
                    >
                      <Trash2 className="h-4 w-4 text-[#666666]" />
                    </Button>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
