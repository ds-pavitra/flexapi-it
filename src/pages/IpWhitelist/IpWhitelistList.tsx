import React, { useEffect, useState } from "react";
import { Modal } from "../../components/ui/modal";
import { Table, TableHeader, TableBody, TableRow, TableCell } from "../../components/ui/table";

const STORAGE_KEY = "ip-whitelist";

type IpEntry = { id: string; ip: string; active: boolean; whitelisted: boolean };

const IpModal: React.FC<{
  open: boolean;
  onClose: () => void;
  onSave: (e: IpEntry) => void;
  initial?: IpEntry | null;
}> = ({ open, onClose, onSave, initial = null }) => {
  const [ip, setIp] = useState("");
  const [active, setActive] = useState(true);
  const [whitelisted, setWhitelisted] = useState(true);

  React.useEffect(() => {
    setIp(initial?.ip || "");
    setActive(initial?.active ?? true);
    setWhitelisted(initial?.whitelisted ?? true);
  }, [initial, open]);

  return (
    <Modal isOpen={open} onClose={onClose} className="p-6 max-w-md">
      <h3 className="text-lg font-semibold mb-4">{initial ? "Edit" : "Add"} IP</h3>
      <div className="space-y-3">
        <div>
          <label className="block text-sm text-gray-600">IP Address</label>
          <input className="mt-1 block w-full rounded border border-slate-300 px-3 py-2 text-sm" value={ip} onChange={(e) => setIp(e.target.value)} />
        </div>
        <div className="flex gap-4 items-center">
          <div className="flex items-center gap-2">
            <span className="text-sm text-gray-600">Active</span>
            <button type="button" onClick={() => setActive(!active)} className={`relative inline-flex items-center h-6 w-12 rounded-full transition-colors ${active ? 'bg-indigo-600' : 'bg-slate-200'} cursor-pointer`}>
              <span className={`inline-block h-4 w-4 transform bg-white rounded-full transition-transform ${active ? 'translate-x-6' : 'translate-x-1'}`} />
            </button>
          </div>

          <div className="flex items-center gap-2">
            <span className="text-sm text-gray-600">Whitelisted</span>
            <button type="button" onClick={() => setWhitelisted(!whitelisted)} className={`relative inline-flex items-center h-6 w-12 rounded-full transition-colors ${whitelisted ? 'bg-indigo-600' : 'bg-slate-200'} cursor-pointer`}>
              <span className={`inline-block h-4 w-4 transform bg-white rounded-full transition-transform ${whitelisted ? 'translate-x-6' : 'translate-x-1'}`} />
            </button>
          </div>
        </div>

        <div className="flex justify-end gap-2 mt-4">
          <button type="button" onClick={onClose} className="inline-flex h-9 items-center justify-center rounded-full border border-slate-300 px-4 text-sm text-slate-700 hover:bg-slate-50">Cancel</button>
          <button type="button" onClick={() => onSave({ id: initial?.id || `ip-${Date.now()}`, ip: ip.trim(), active, whitelisted })} className="inline-flex h-9 items-center justify-center rounded-full bg-indigo-600 px-4 text-sm font-medium text-white hover:bg-indigo-500">Save</button>
        </div>
      </div>
    </Modal>
  );
};

const IpWhitelistList: React.FC = () => {
  const [ips, setIps] = useState<IpEntry[]>([]);
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<IpEntry | null>(null);

  useEffect(() => {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) setIps(JSON.parse(raw));
    else {
      const sample = [
        { id: "ip-1", ip: "192.168.0.10", active: true, whitelisted: true },
      ];
      setIps(sample);
      localStorage.setItem(STORAGE_KEY, JSON.stringify(sample));
    }
  }, []);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(ips));
  }, [ips]);

  const remove = (id: string) => {
    if (!confirm("Delete this IP?")) return;
    setIps((prev) => prev.filter((p) => p.id !== id));
  };

  const save = (entry: IpEntry) => {
    if (ips.some((p) => p.id === entry.id)) {
      setIps((prev) => prev.map((p) => (p.id === entry.id ? entry : p)));
    } else {
      setIps((prev) => [entry, ...prev]);
    }
    setOpen(false);
    setEditing(null);
  };

  const toggleActive = (id: string) => setIps((prev) => prev.map((p) => (p.id === id ? { ...p, active: !p.active } : p)));
  const toggleWhitelisted = (id: string) => setIps((prev) => prev.map((p) => (p.id === id ? { ...p, whitelisted: !p.whitelisted } : p)));

  return (
    <div className="p-6">
      <div className="flex items-center justify-between mb-6">
        <h2 className="text-xl font-semibold">IP Whitelisting</h2>
        <div>
          <button onClick={() => setOpen(true)} className="inline-flex h-9 items-center justify-center rounded-full bg-indigo-600 px-4 text-sm font-medium text-white hover:bg-indigo-500">Add IP</button>
        </div>
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-700 dark:bg-slate-900">
        <Table className="min-w-full text-left">
          <TableHeader className="text-xs text-gray-500 uppercase bg-gray-50">
            <TableRow>
              <TableCell isHeader className="px-4 py-3">IP</TableCell>
              <TableCell isHeader className="px-4 py-3">Active</TableCell>
              <TableCell isHeader className="px-4 py-3">Whitelisted</TableCell>
              <TableCell isHeader className="px-4 py-3">Actions</TableCell>
            </TableRow>
          </TableHeader>
          <TableBody>
            {ips.length === 0 && (
              <tr>
                <td colSpan={4} className="px-4 py-6 text-center text-gray-500">No IPs yet — add one.</td>
              </tr>
            )}

            {ips.map((p) => (
              <TableRow key={p.id} className="border-t">
                <TableCell className="px-4 py-3">{p.ip}</TableCell>
                <TableCell className="px-4 py-3">
                  <button
                    type="button"
                    onClick={() => toggleActive(p.id)}
                    className={`relative inline-flex items-center h-6 w-12 rounded-full transition-colors ${p.active ? 'bg-indigo-600' : 'bg-slate-200'} cursor-pointer`}
                  >
                    <span className={`inline-block h-4 w-4 transform bg-white rounded-full transition-transform ${p.active ? 'translate-x-6' : 'translate-x-1'}`} />
                  </button>
                </TableCell>
                <TableCell className="px-4 py-3">
                  <button
                    type="button"
                    onClick={() => toggleWhitelisted(p.id)}
                    className={`relative inline-flex items-center h-6 w-12 rounded-full transition-colors ${p.whitelisted ? 'bg-indigo-600' : 'bg-slate-200'} cursor-pointer`}
                  >
                    <span className={`inline-block h-4 w-4 transform bg-white rounded-full transition-transform ${p.whitelisted ? 'translate-x-6' : 'translate-x-1'}`} />
                  </button>
                </TableCell>
                <TableCell className="px-4 py-3">
                  <div className="flex gap-2">
                    <button type="button" onClick={() => { setEditing(p); setOpen(true); }} className="inline-flex h-8 items-center justify-center rounded-full border border-slate-300 px-3 text-sm text-slate-700 hover:bg-slate-50">Edit</button>
                    <button type="button" onClick={() => remove(p.id)} className="inline-flex h-8 items-center justify-center rounded-full bg-red-50 px-3 text-sm text-red-600 hover:bg-red-100">Delete</button>
                  </div>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>

      <IpModal open={open} onClose={() => { setOpen(false); setEditing(null); }} onSave={save} initial={editing} />
    </div>
  );
};

export default IpWhitelistList;
