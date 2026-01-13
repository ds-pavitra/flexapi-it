import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import ApiGroupForm from "./ApiGroupForm";
import { Table, TableHeader, TableBody, TableRow, TableCell } from "../../components/ui/table";

type Group = { id: string; name: string; price: number };

const STORAGE_KEY = "api-groups";

const ApiGroupList: React.FC = () => {
  const [groups, setGroups] = useState<Group[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [editing, setEditing] = useState<Group | null>(null);

  useEffect(() => {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      setGroups(JSON.parse(raw));
    } else {
      // seed sample
      const sample = [
        { id: "grp-1", name: "Starter Group", price: 0.02 },
        { id: "grp-2", name: "Premium Group", price: 0.05 },
      ];
      setGroups(sample);
      localStorage.setItem(STORAGE_KEY, JSON.stringify(sample));

      const sampleApis = [
        { id: "a1", baseUrl: "https://api.vendor1.com", endpoint: "/v1/translate", vendor: "Vendor A", limit: 1000, cost: 0.01, active: true },
        { id: "a2", baseUrl: "https://api.vendor2.com", endpoint: "/v1/sentiment", vendor: "Vendor B", limit: 5000, cost: 0.005 },
      ];
      localStorage.setItem(`api-group-grp-1`, JSON.stringify(sampleApis));
    }
  }, []);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(groups));
  }, [groups]);

  const createGroup = ({ id, name, price }: { id?: string; name: string; price: number }) => {
    if (id) {
      setGroups((prev) => prev.map((g) => (g.id === id ? { ...g, name, price } : g)));
    } else {
      const newGroup: Group = { id: `grp-${Date.now()}`, name, price };
      setGroups((prev) => [newGroup, ...prev]);
    }
    setShowForm(false);
    setEditing(null);
  };

  const remove = (id: string) => {
    if (!confirm("Delete this group?")) return;
    setGroups((prev) => prev.filter((g) => g.id !== id));
    localStorage.removeItem(`api-group-${id}`);
  };

  return (
    <div className="p-6">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-xl font-semibold">API Groups</h2>
        <div className="flex gap-3">
          <button type="button" onClick={() => { setEditing(null); setShowForm(true); }} className="inline-flex h-9 items-center justify-center rounded-full bg-indigo-600 px-4 text-sm font-medium text-white hover:bg-indigo-500">Add Group</button>
        </div>
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-700 dark:bg-slate-900">
        <Table className="min-w-full text-left">
          <TableHeader className="text-xs text-gray-500 uppercase bg-gray-50">
            <TableRow>
              <TableCell isHeader className="px-4 py-3">Group ID</TableCell>
              <TableCell isHeader className="px-4 py-3">Name</TableCell>
              <TableCell isHeader className="px-4 py-3">Price</TableCell>
              <TableCell isHeader className="px-4 py-3">Actions</TableCell>
            </TableRow>
          </TableHeader>
          <TableBody>
            {groups.length === 0 && (
              <tr>
                <td colSpan={4} className="px-4 py-6 text-center text-gray-500">No groups yet — create one.</td>
              </tr>
            )}

            {groups.map((g) => (
              <TableRow key={g.id} className="border-t">
                <TableCell className="px-4 py-3">
                  <Link to={`/api-groups/${g.id}`} className="text-brand-500 font-mono">{g.id}</Link>
                </TableCell>
                <TableCell className="px-4 py-3">{g.name}</TableCell>
                <TableCell className="px-4 py-3">${g.price.toFixed(2)}</TableCell>
                <TableCell className="px-4 py-3">
                  <div className="flex gap-2">
                    <button type="button" onClick={() => { setEditing(g); setShowForm(true); }} className="inline-flex h-8 items-center justify-center rounded-full border border-slate-300 px-3 text-sm text-slate-700 hover:bg-slate-50">Edit</button>
                    <button type="button" onClick={() => remove(g.id)} className="inline-flex h-8 items-center justify-center rounded-full bg-red-50 px-3 text-sm text-red-600 hover:bg-red-100">Delete</button>
                  </div>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>

      <ApiGroupForm open={showForm} onClose={() => setShowForm(false)} onSubmit={createGroup} initial={editing ?? undefined} />
    </div>
  );
};

export default ApiGroupList;
