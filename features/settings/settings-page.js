"use client";

import { useState } from "react";
import { Download, ShieldAlert, Trash2 } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

const resources = ["tasks", "habits", "goals", "timeline", "win_journal", "reflections", "ai_memories", "reports"];

export function SettingsPage() {
  const [status, setStatus] = useState("");

  async function exportData(format) {
    const response = await fetch("/api/export", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ resources, format }) });
    setStatus(response.ok ? `${format.toUpperCase()} export queued.` : "Export failed.");
  }

  async function action(actionName) {
    const response = await fetch("/api/account/actions", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ action: actionName }) });
    setStatus(response.ok ? "Account action completed." : "Account action failed.");
  }

  return (
    <div className="space-y-6">
      <div>
        <p className="text-sm text-muted-foreground">Account</p>
        <h1 className="text-3xl font-semibold">Settings</h1>
      </div>
      <Card>
        <CardHeader><CardTitle>Export Data</CardTitle></CardHeader>
        <CardContent className="flex flex-wrap gap-2">
          {["json", "csv", "pdf"].map((format) => (
            <Button key={format} variant="outline" onClick={() => exportData(format)}><Download className="h-4 w-4" /> {format.toUpperCase()}</Button>
          ))}
        </CardContent>
      </Card>
      <Card>
        <CardHeader><CardTitle>Privacy & AI Memory</CardTitle></CardHeader>
        <CardContent className="flex flex-wrap gap-2">
          <Button variant="outline" onClick={() => action("clear_ai_memory")}>Clear AI Memory</Button>
          <Button variant="outline" onClick={() => action("reset_ai_relationship")}>Reset AI Relationship</Button>
          <Button variant="outline" onClick={() => action("reset_timeline")}>Reset Timeline</Button>
          <Button variant="outline" onClick={() => action("clear_chat_history")}>Clear Chat History</Button>
          <Button variant="outline" onClick={() => action("manage_privacy")}><ShieldAlert className="h-4 w-4" /> Manage Privacy</Button>
        </CardContent>
      </Card>
      <Card>
        <CardHeader><CardTitle>Account Controls</CardTitle></CardHeader>
        <CardContent className="flex flex-wrap gap-2">
          <Button variant="outline" onClick={() => action("deactivate_account")}>Deactivate Account</Button>
          <Button variant="destructive" onClick={() => action("delete_account")}><Trash2 className="h-4 w-4" /> Delete Account</Button>
        </CardContent>
      </Card>
      {status ? <p className="text-sm text-muted-foreground">{status}</p> : null}
    </div>
  );
}
