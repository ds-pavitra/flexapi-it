import React, { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";


type ApiItem = {
  id: string;
  baseUrl: string;
  endpoint: string;
  vendor?: string;
  limit?: number;
  cost?: number;
  active?: boolean;
};

const SAMPLE_APIS: ApiItem[] = [
  { id: "a1", baseUrl: "https://api.vendor1.com", endpoint: "/v1/translate", vendor: "Vendor A", limit: 1000, cost: 0.01, active: true },
  { id: "a2", baseUrl: "https://api.vendor2.com", endpoint: "/v1/sentiment", vendor: "Vendor B", limit: 5000, cost: 0.005 },
  { id: "a3", baseUrl: "https://api.vendor3.com", endpoint: "/v1/classify", vendor: "Vendor C", limit: 2000, cost: 0.02 },
];

const AddApisToGroup: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [selected, setSelected] = useState<Record<string, boolean>>({});
  const [available] = useState<ApiItem[]>(SAMPLE_APIS);

  useEffect(() => {
    // load previously selected into selected map
    if (!id) return;
    const raw = localStorage.getItem(`api-group-${id}`);
    if (raw) {
      const existing: ApiItem[] = JSON.parse(raw);
      const map: Record<string, boolean> = {};
      existing.forEach((e) => (map[e.id] = true));
      setSelected(map);
    }
  }, [id]);

  const toggle = (apiId: string) => {
    setSelected((s) => ({ ...s, [apiId]: !s[apiId] }));
  };

  const addSelected = () => {
    if (!id) return;
    const raw = localStorage.getItem(`api-group-${id}`);
    const existing: ApiItem[] = raw ? JSON.parse(raw) : [];
    const toAdd = available.filter((a) => selected[a.id]);
    // ensure we don't duplicate
    const merged = [...existing.filter((e) => !toAdd.some((t) => t.id === e.id)), ...toAdd];
    localStorage.setItem(`api-group-${id}`, JSON.stringify(merged));
    navigate(`/api-groups/${id}`);
  };

  return (
    <div className="p-6">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-xl font-semibold">Add APIs to group</h2>
        <div className="flex gap-2">
          <button onClick={() => navigate(-1)} className="inline-flex h-9 items-center justify-center rounded-full border border-slate-300 px-3 text-xs">Back</button>
        </div>
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-700 dark:bg-slate-900">
        <ul className="space-y-3">
          {available.map((a) => (
            <li key={a.id} className="flex items-center justify-between border rounded p-3">
              <div>
                <div className="font-medium">{a.vendor} - {a.endpoint}</div>
                <div className="text-sm text-gray-500">{a.baseUrl}</div>
              </div>
              <div className="flex items-center gap-3">
                <label className="inline-flex items-center">
                  <input type="checkbox" checked={!!selected[a.id]} onChange={() => toggle(a.id)} />
                </label>
              </div>
            </li>
          ))}
        </ul>

        <div className="mt-4 flex justify-end gap-2">
          <button type="button" onClick={() => navigate(-1)} className="inline-flex h-9 items-center justify-center rounded-full border border-slate-300 px-4 text-sm text-slate-700 hover:bg-slate-50">Cancel</button>
          <button type="button" onClick={addSelected} className="inline-flex h-9 items-center justify-center rounded-full bg-indigo-600 px-4 text-sm font-medium text-white hover:bg-indigo-500">Add</button>
        </div>
      </div>
    </div>
  );
};

export default AddApisToGroup;
