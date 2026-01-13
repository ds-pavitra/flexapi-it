import React, { useEffect, useState } from "react";
import { Modal } from "../../components/ui/modal";

type Props = {
  open: boolean;
  onClose: () => void;
  onSubmit: (data: { id?: string; name: string; price: number }) => void;
  initial?: { id?: string; name: string; price: number };
};

const ApiGroupForm: React.FC<Props> = ({ open, onClose, onSubmit, initial }) => {
  const [name, setName] = useState(initial?.name || "");
  const [price, setPrice] = useState<number>(initial?.price || 0);

  useEffect(() => {
    setName(initial?.name || "");
    setPrice(initial?.price || 0);
  }, [initial, open]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    onSubmit({ id: initial?.id, name: name.trim(), price });
  };

  return (
    <Modal isOpen={open} onClose={onClose} className="p-6 max-w-md">
      <h3 className="text-lg font-semibold mb-4">{initial ? "Edit" : "Create"} API Group</h3>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-sm text-gray-600">Group Name</label>
          <input
            className="mt-1 block w-full rounded border border-slate-300 px-3 py-2 text-sm"
            value={name}
            onChange={(e) => setName(e.target.value)}
          />
        </div>

        <div>
          <label className="block text-sm text-gray-600">Price</label>
          <input
            type="number"
            min={0}
            className="mt-1 block w-full rounded border border-slate-300 px-3 py-2 text-sm"
            value={price}
            onChange={(e) => setPrice(Number(e.target.value))}
          />
        </div>

        <div className="flex justify-end gap-3">
          <button type="button" onClick={onClose} className="inline-flex h-9 items-center justify-center rounded-full border border-slate-300 px-4 text-sm text-slate-700 hover:bg-slate-50">Cancel</button>
          <button type="submit" className="inline-flex h-9 items-center justify-center rounded-full bg-indigo-600 px-4 text-sm font-medium text-white hover:bg-indigo-500">Save</button>
        </div>
      </form>
    </Modal>
  );
};

export default ApiGroupForm;
