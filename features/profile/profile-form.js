"use client";

import { useSession } from "next-auth/react";
import { Camera, Edit3, Loader2, Sparkles, Clock3, Globe2, Palette } from "lucide-react";
import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input, Textarea } from "@/components/ui/input";

const emptyForm = {
  name: "",
  email: "",
  phone: "",
  timezone: "UTC",
  language: "en",
  themePreference: "system",
  bio: ""
};

function getInitials(name) {
  const parts = (name || "Momentum User").trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "MU";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

async function uploadImage(file, type) {
  const formData = new FormData();
  formData.append("file", file);
  formData.append("type", type === "profile" ? "profileImage" : "coverImage");

  const response = await fetch("/api/profile/upload", {
    method: "POST",
    body: formData
  });

  const result = await response.json().catch(() => null);
  if (!response.ok) {
    throw new Error(result?.message || "Image upload failed.");
  }

  return result?.url;
}

export function ProfileForm() {
  const { data: session, update } = useSession();
  const [form, setForm] = useState(emptyForm);
  const [profileImage, setProfileImage] = useState("");
  const [coverImage, setCoverImage] = useState("");
  const [status, setStatus] = useState("");
  const [isEditing, setIsEditing] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    async function loadProfile() {
      setIsLoading(true);
      try {
        const response = await fetch("/api/profile");
        if (!response.ok) throw new Error("Unable to load profile");
        const result = await response.json();
        const user = result?.user || {};
        setForm({
          name: user.name || session?.user?.name || "",
          email: user.email || session?.user?.email || "",
          phone: user.phone || "",
          timezone: user.timezone || "UTC",
          language: user.language || "en",
          themePreference: user.themePreference || "system",
          bio: user.bio || ""
        });
        setProfileImage(user.image || session?.user?.image || "");
        setCoverImage(user.coverImage || "");
      } catch (error) {
        setStatus(error.message || "Profile could not be loaded.");
      } finally {
        setIsLoading(false);
      }
    }

    loadProfile();
  }, [session?.user?.email]);

  async function handleFileUpload(event, type) {
    const file = event.target.files?.[0];
    if (!file) return;
    if (file.size > 2 * 1024 * 1024) {
      setStatus("Please keep image uploads under 2MB.");
      return;
    }

    try {
      setStatus("Uploading image to Cloudinary...");
      const uploadedUrl = await uploadImage(file, type);
      if (type === "profile") {
        setProfileImage(uploadedUrl);
      } else {
        setCoverImage(uploadedUrl);
      }
      setStatus("Image uploaded and ready to save.");
    } catch (error) {
      setStatus(error.message || "Image upload failed.");
    }
  }

  async function onSubmit(event) {
    event.preventDefault();
    setStatus("");
    setIsSaving(true);

    const payload = {
      name: form.name,
      phone: form.phone || "",
      bio: form.bio || "",
      language: form.language || "en",
      timezone: form.timezone || "UTC",
      themePreference: form.themePreference || "system",
      ...(profileImage ? { profileImage } : {}),
      ...(coverImage ? { coverImage } : {})
    };

    try {
      const response = await fetch("/api/profile", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload)
      });
      const result = await response.json().catch(() => null);

      if (!response.ok) {
        throw new Error(result?.message || "Profile update failed.");
      }

      const user = result?.user || {};
      setForm({
        name: user.name || form.name,
        email: user.email || form.email,
        phone: user.phone || "",
        timezone: user.timezone || "UTC",
        language: user.language || "en",
        themePreference: user.themePreference || "system",
        bio: user.bio || ""
      });
      setProfileImage(user.image || profileImage || "");
      setCoverImage(user.coverImage || coverImage || "");
      await update?.({ image: user.image || profileImage || session?.user?.image });
      setStatus("Profile updated beautifully.");
      setIsEditing(false);
    } catch (error) {
      setStatus(error.message || "Profile update failed.");
    } finally {
      setIsSaving(false);
    }
  }

  return (
    <div className="space-y-6">
      <Card className="overflow-hidden border-border/70 bg-gradient-to-br from-card via-background to-card shadow-[0_20px_80px_rgba(15,23,42,0.08)]">
        <div className="relative h-56 overflow-hidden md:h-72">
          {coverImage ? (
            <img src={coverImage} alt="Cover preview" className="h-full w-full object-cover" />
          ) : (
            <div className="h-full w-full bg-[radial-gradient(circle_at_top_left,_rgba(56,189,248,0.28),_transparent_32%),radial-gradient(circle_at_top_right,_rgba(167,139,250,0.25),_transparent_34%),linear-gradient(135deg,_hsl(var(--primary))_0%,_hsl(var(--accent))_100%)]" />
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-background/90 via-background/20 to-transparent" />
          <div className="absolute inset-x-0 bottom-0 flex flex-col gap-4 p-5 md:flex-row md:items-end md:justify-between md:p-8">
            <div className="flex items-center gap-4">
              <label className="group relative h-24 w-24 cursor-pointer overflow-hidden rounded-full border-4 border-background shadow-xl">
                {profileImage ? (
                  <img src={profileImage} alt="Profile preview" className="h-full w-full object-cover" />
                ) : (
                  <div className="flex h-full w-full items-center justify-center bg-muted text-2xl font-semibold text-foreground">
                    {getInitials(form.name)}
                  </div>
                )}
                <div className="absolute inset-0 flex items-center justify-center bg-black/40 opacity-0 transition group-hover:opacity-100">
                  <Camera className="h-5 w-5 text-white" />
                </div>
                <input type="file" accept="image/*" className="sr-only" onChange={(event) => handleFileUpload(event, "profile")} />
              </label>
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <Sparkles className="h-4 w-4 text-primary" />
                  <p className="text-sm font-medium text-primary">Premium profile</p>
                </div>
                <h2 className="text-2xl font-semibold text-foreground">{form.name || "Your name"}</h2>
                <p className="text-sm text-muted-foreground">{form.bio || "Add a short bio so your momentum profile feels personal."}</p>
              </div>
            </div>
            <Button type="button" variant="outline" className="w-fit self-start" onClick={() => setIsEditing((value) => !value)}>
              <Edit3 className="h-4 w-4" />
              {isEditing ? "Cancel" : "Edit profile"}
            </Button>
          </div>
        </div>
        <CardContent className="grid gap-4 p-5 md:grid-cols-[1.1fr_0.9fr] md:p-8">
          <div className="space-y-4 rounded-2xl border border-border/70 bg-background/80 p-5">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-semibold text-foreground">Profile snapshot</p>
                <p className="text-sm text-muted-foreground">Fresh identity, prettier presence, better focus.</p>
              </div>
              <div className="rounded-full bg-primary/10 px-3 py-1 text-xs font-medium text-primary">Live</div>
            </div>
            <div className="grid gap-3 sm:grid-cols-2">
              <div className="rounded-xl border border-border/70 bg-muted/50 p-3">
                <div className="mb-2 flex items-center gap-2 text-sm font-medium text-foreground">
                  <Clock3 className="h-4 w-4 text-primary" />
                  Timezone
                </div>
                <p className="text-sm text-muted-foreground">{form.timezone || "UTC"}</p>
              </div>
              <div className="rounded-xl border border-border/70 bg-muted/50 p-3">
                <div className="mb-2 flex items-center gap-2 text-sm font-medium text-foreground">
                  <Globe2 className="h-4 w-4 text-primary" />
                  Language
                </div>
                <p className="text-sm text-muted-foreground">{form.language || "en"}</p>
              </div>
              <div className="rounded-xl border border-border/70 bg-muted/50 p-3 sm:col-span-2">
                <div className="mb-2 flex items-center gap-2 text-sm font-medium text-foreground">
                  <Palette className="h-4 w-4 text-primary" />
                  Theme preference
                </div>
                <p className="text-sm text-muted-foreground">{form.themePreference || "system"}</p>
              </div>
            </div>
          </div>

          <div className="rounded-2xl border border-border/70 bg-background/80 p-5">
            <div className="mb-4 flex items-center justify-between">
              <div>
                <p className="text-sm font-semibold text-foreground">Personal details</p>
                <p className="text-sm text-muted-foreground">Everything updates instantly when you save.</p>
              </div>
              {isEditing ? (
                <div className="rounded-full bg-emerald-500/10 px-3 py-1 text-xs font-medium text-emerald-600">Editing</div>
              ) : null}
            </div>
            {isLoading ? (
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <Loader2 className="h-4 w-4 animate-spin" />
                Loading your profile...
              </div>
            ) : isEditing ? (
              <form className="space-y-4" onSubmit={onSubmit}>
                <div className="grid gap-4 md:grid-cols-2">
                  <Input name="name" value={form.name} onChange={(event) => setForm((current) => ({ ...current, name: event.target.value }))} placeholder="Full name" required />
                  <Input name="email" value={form.email} placeholder="Email" disabled />
                  <Input name="phone" value={form.phone} onChange={(event) => setForm((current) => ({ ...current, phone: event.target.value }))} placeholder="Phone number" />
                  <Input name="timezone" value={form.timezone} onChange={(event) => setForm((current) => ({ ...current, timezone: event.target.value }))} placeholder="Timezone" required />
                  <Input name="language" value={form.language} onChange={(event) => setForm((current) => ({ ...current, language: event.target.value }))} placeholder="Language" required />
                  <select name="themePreference" value={form.themePreference} onChange={(event) => setForm((current) => ({ ...current, themePreference: event.target.value }))} className="h-10 rounded-md border bg-background px-3 text-sm">
                    <option value="system">System theme</option>
                    <option value="light">Light theme</option>
                    <option value="dark">Dark theme</option>
                  </select>
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium text-foreground" htmlFor="cover-image">Background photo</label>
                  <label className="flex cursor-pointer items-center justify-center rounded-xl border border-dashed border-border/80 bg-muted/40 px-3 py-4 text-sm text-muted-foreground transition hover:bg-muted/70">
                    <Camera className="mr-2 h-4 w-4" />
                    Upload a cover photo
                    <input id="cover-image" type="file" accept="image/*" className="sr-only" onChange={(event) => handleFileUpload(event, "cover")} />
                  </label>
                </div>
                <Textarea name="bio" value={form.bio} onChange={(event) => setForm((current) => ({ ...current, bio: event.target.value }))} placeholder="Tell the world who you are" className="min-h-28" />
                <div className="flex flex-wrap items-center gap-3">
                  <Button type="submit" disabled={isSaving}>
                    {isSaving ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
                    {isSaving ? "Saving" : "Save profile"}
                  </Button>
                  {status ? <p className="text-sm text-muted-foreground">{status}</p> : null}
                </div>
              </form>
            ) : (
              <div className="space-y-4">
                <div className="rounded-xl border border-border/70 bg-muted/40 p-4 text-sm text-muted-foreground">
                  <p className="font-medium text-foreground">Your profile is ready for the spotlight.</p>
                  <p className="mt-1">Use the edit button to add your voice, style, and visuals.</p>
                </div>
                <div className="flex flex-wrap gap-2">
                  <div className="rounded-full bg-muted px-3 py-1 text-sm text-foreground">{form.email || "Email ready"}</div>
                  <div className="rounded-full bg-muted px-3 py-1 text-sm text-foreground">{form.phone || "Phone optional"}</div>
                  <div className="rounded-full bg-muted px-3 py-1 text-sm text-foreground">{form.themePreference || "system"}</div>
                </div>
              </div>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
