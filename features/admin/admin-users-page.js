"use client";

import { useEffect, useState } from "react";
import { Ban, RotateCcw, Shield, UserX } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";

export function AdminUsersPage() {
  const [query, setQuery] = useState("");
  const [users, setUsers] = useState([]);

  async function loadUsers() {
    const response = await fetch(`/api/admin/users?q=${encodeURIComponent(query)}`);
    const data = await response.json();
    setUsers(data.data?.items || []);
  }

  async function action(id, payload) {
    await fetch(`/api/admin/users/${id}`, { method: "PATCH", headers: { "Content-Type": "application/json" }, body: JSON.stringify(payload) });
    loadUsers();
  }

  useEffect(() => {
    loadUsers();
  }, []);

  return (
    <div className="space-y-6">
      <div>
        <p className="text-sm text-muted-foreground">Admin</p>
        <h1 className="text-3xl font-semibold">User Management</h1>
      </div>
      <Card>
        <CardHeader><CardTitle>Users</CardTitle></CardHeader>
        <CardContent className="space-y-4">
          <div className="flex gap-2">
            <Input value={query} onChange={(event) => setQuery(event.target.value)} placeholder="Search users" />
            <Button onClick={loadUsers}>Search</Button>
          </div>
          <div className="space-y-2">
            {users.map((user) => (
              <div key={user._id} className="grid gap-3 rounded-md border p-3 text-sm lg:grid-cols-[1fr_auto] lg:items-center">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="font-medium">{user.name}</p>
                    <Badge tone={user.role === "admin" ? "success" : "muted"}>{user.role}</Badge>
                    <Badge tone={user.accountStatus === "active" ? "success" : "warning"}>{user.accountStatus}</Badge>
                  </div>
                  <p className="text-muted-foreground">{user.email}</p>
                  <p className="text-xs text-muted-foreground">Plan: {user.subscription?.planKey || "free"} · AI Today: {user.aiUsage?.count || 0}</p>
                </div>
                <div className="flex flex-wrap gap-2">
                  <Button size="sm" variant="outline" onClick={() => action(user._id, { action: "suspend" })}><UserX className="h-4 w-4" /> Suspend</Button>
                  <Button size="sm" variant="outline" onClick={() => action(user._id, { action: "ban" })}><Ban className="h-4 w-4" /> Ban</Button>
                  <Button size="sm" variant="outline" onClick={() => action(user._id, { action: "restore" })}><RotateCcw className="h-4 w-4" /> Restore</Button>
                  <Button size="sm" variant="outline" onClick={() => action(user._id, { action: "role", value: user.role === "admin" ? "user" : "admin" })}><Shield className="h-4 w-4" /> Role</Button>
                  <Button size="sm" variant="outline" onClick={() => action(user._id, { action: "reset_subscription" })}>Reset Plan</Button>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
