import React, { useEffect, useState } from "react";
import { useNavigate, useParams, Link } from "react-router-dom";
import ApiGroupForm from "./ApiGroupForm";
import { Modal } from "../../components/ui/modal";
import { Table, TableHeader, TableBody, TableRow, TableCell } from "../../components/ui/table";

type Group = { id: string; name: string; price: number };

type ApiItem = {
  id: string;
  baseUrl: string;
  endpoint: string;
  vendor?: string;
  limit?: number;
  cost?: number;
  active?: boolean;
};

const ApiGroupDetails: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [group, setGroup] = useState<Group | null>(null);
  const [apis, setApis] = useState<ApiItem[]>([]);
  const [showEdit, setShowEdit] = useState(false);

  useEffect(() => {
    if (!id) return;
    const raw = localStorage.getItem("api-groups");
    if (raw) {
      const groups: Group[] = JSON.parse(raw);
      setGroup(groups.find((g) => g.id === id) || null);
    }

    const rawApis = localStorage.getItem(`api-group-${id}`);
    if (rawApis) setApis(JSON.parse(rawApis));
  }, [id]);

  useEffect(() => {
    if (!id) return;
    localStorage.setItem(`api-group-${id}`, JSON.stringify(apis));
  }, [apis, id]);

  const onEdit = ({ name, price }: { name: string; price: number }) => {
    if (!id) return;
    const raw = localStorage.getItem("api-groups");
    if (!raw) return;
    const groups: Group[] = JSON.parse(raw);
    const updated = groups.map((g) => (g.id === id ? { ...g, name, price } : g));
    localStorage.setItem("api-groups", JSON.stringify(updated));
    setGroup(updated.find((g) => g.id === id) || null);
    setShowEdit(false);
  };

  const toggleActive = (apiId: string) => {
    setApis((prev) => prev.map((a) => (a.id === apiId ? { ...a, active: !a.active } : a)));
  };

  const removeApi = (apiId: string) => {
    if (!confirm("Remove API from group?")) return;
    setApis((prev) => prev.filter((a) => a.id !== apiId));
  };

  const [showAdd, setShowAdd] = useState(false);
  const SAMPLE_APIS: ApiItem[] = [
    { id: "a1", baseUrl: "https://api.vendor1.com", endpoint: "/v1/translate", vendor: "Vendor A", limit: 1000, cost: 0.01, active: true },
    { id: "a2", baseUrl: "https://api.vendor2.com", endpoint: "/v1/sentiment", vendor: "Vendor B", limit: 5000, cost: 0.005 },
    { id: "a3", baseUrl: "https://api.vendor3.com", endpoint: "/v1/classify", vendor: "Vendor C", limit: 2000, cost: 0.02 },
  ];
  const [available] = useState<ApiItem[]>(SAMPLE_APIS);
  const [selected, setSelected] = useState<Record<string, boolean>>({});

  useEffect(() => {
    // when opening picker, preselect existing
    if (!showAdd) return;
    const map: Record<string, boolean> = {};
    apis.forEach((a) => (map[a.id] = true));
    setSelected(map);
  }, [showAdd]);

  const toggleSelect = (apiId: string) => setSelected((s) => ({ ...s, [apiId]: !s[apiId] }));

  const addSelected = () => {
    const toAdd = available.filter((a) => selected[a.id]);
    const merged = [...apis.filter((e) => !toAdd.some((t) => t.id === e.id)), ...toAdd];
    setApis(merged);
    setShowAdd(false);
  };

  if (!group) return (
    <div className="p-6">Group not found. <Link to="/api-groups">Back to list</Link></div>
  );

  return (
    <div className="p-6">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h2 className="text-xl font-semibold">{group.name}</h2>
          <div className="text-sm text-gray-500">ID: <span className="font-mono">{group.id}</span></div>
        </div>

        <div className="flex gap-2">
          <button type="button" onClick={() => navigate(-1)} className="inline-flex h-8 items-center justify-center rounded-full border border-slate-300 px-3 text-sm text-slate-700 hover:bg-slate-50">Back</button>
          <button type="button" onClick={() => setShowEdit(true)} className="inline-flex h-8 items-center justify-center rounded-full border border-slate-300 px-3 text-sm text-slate-700 hover:bg-slate-50">Edit</button>
          <button type="button" onClick={() => setShowAdd(true)} className="inline-flex h-8 items-center justify-center rounded-full bg-indigo-600 px-3 text-sm font-medium text-white hover:bg-indigo-500">Add APIs</button>
        </div>
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-700 dark:bg-slate-900">
        <h3 className="font-medium mb-3">APIs in this group</h3>
        {apis.length === 0 ? (
          <div className="text-gray-500">No APIs added yet.</div>
        ) : (
          <Table className="min-w-full text-left">
            <TableHeader className="text-xs text-gray-500 uppercase">
              <TableRow>
                <TableCell isHeader className="px-4 py-3">Base URL</TableCell>
                <TableCell isHeader className="px-4 py-3">Endpoint</TableCell>
                <TableCell isHeader className="px-4 py-3">Vendor</TableCell>
                <TableCell isHeader className="px-4 py-3">Limit</TableCell>
                <TableCell isHeader className="px-4 py-3">Cost</TableCell>
                <TableCell isHeader className="px-4 py-3">Active</TableCell>
                <TableCell isHeader className="px-4 py-3">Actions</TableCell>
              </TableRow>
            </TableHeader>
            <TableBody>
              {apis.map((a) => (
                <TableRow key={a.id} className="border-t">
                  <TableCell className="px-4 py-3">{a.baseUrl}</TableCell>
                  <TableCell className="px-4 py-3">{a.endpoint}</TableCell>
                  <TableCell className="px-4 py-3">{a.vendor}</TableCell>
                  <TableCell className="px-4 py-3">{a.limit ?? "-"}</TableCell>
                  <TableCell className="px-4 py-3">{a.cost ?? "-"}</TableCell>
                  <TableCell className="px-4 py-3">
                    <button
                      type="button"
                      onClick={() => toggleActive(a.id)}
                      className={`relative inline-flex items-center h-6 w-12 rounded-full transition-colors ${a.active ? 'bg-indigo-600' : 'bg-slate-200'} cursor-pointer`}
                    >
                      <span className={`inline-block h-4 w-4 transform bg-white rounded-full transition-transform ${a.active ? 'translate-x-6' : 'translate-x-1'}`} />
                    </button>
                  </TableCell>
                  <TableCell className="px-4 py-3">
                    <div className="flex gap-2">
                      <button type="button" onClick={() => removeApi(a.id)} className="inline-flex h-8 items-center justify-center rounded-full bg-red-50 px-3 text-sm text-red-600 hover:bg-red-100">Remove</button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}
      </div>

      {showAdd && (
        <Modal isOpen={showAdd} onClose={() => setShowAdd(false)} className="p-6 max-w-2xl">
          <h3 className="text-lg font-semibold mb-4">Add APIs to group</h3>
          <ul className="space-y-3 max-h-72 overflow-auto">
            {available.map((a) => (
              <li key={a.id} className="flex items-center justify-between border rounded p-3">
                <div>
                  <div className="font-medium">{a.vendor} - {a.endpoint}</div>
                  <div className="text-sm text-gray-500">{a.baseUrl}</div>
                </div>
                <div className="flex items-center gap-3">
                  <label className="inline-flex items-center">
                    <input type="checkbox" checked={!!selected[a.id]} onChange={() => toggleSelect(a.id)} />
                  </label>
                </div>
              </li>
            ))}
          </ul>

          <div className="mt-4 flex justify-end gap-2">
            <button type="button" onClick={() => setShowAdd(false)} className="inline-flex h-9 items-center justify-center rounded-full border border-slate-300 px-4 text-sm text-slate-700 hover:bg-slate-50">Cancel</button>
            <button type="button" onClick={addSelected} className="inline-flex h-9 items-center justify-center rounded-full bg-indigo-600 px-4 text-sm font-medium text-white hover:bg-indigo-500">Add Selected</button>
          </div>
        </Modal>
      )}

      <ApiGroupForm open={showEdit} onClose={() => setShowEdit(false)} onSubmit={onEdit} initial={group} />
    </div>
  );
};

export default ApiGroupDetails;
