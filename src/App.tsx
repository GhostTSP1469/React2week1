import { useState } from "react";
import { create } from "zustand";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Formik, Form, Field } from "formik";



type CardItem = {
  id: number;
  name: string;
  status: "active" | "inactive";
  method: string;
  amount: string;
  image: string;
};


const STORAGE_KEY = "cards";

const loadData = (): CardItem[] => {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    return saved ? JSON.parse(saved) : [];
  } catch {
    return [];
  }
};

type Store = {
  data: CardItem[];
  add: (item: CardItem) => void;
  update: (item: CardItem) => void;
  remove: (id: number) => void;
  toggleStatus: (id: number) => void;
};

export const useStore = create<Store>((set, get) => ({
  data: loadData(),

  add: (item) => {
    const updated = [...get().data, item];
    localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
    set({ data: updated });
  },

  update: (item) => {
    const updated = get().data.map((i) => (i.id === item.id ? item : i));
    localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
    set({ data: updated });
  },

  remove: (id) => {
    const updated = get().data.filter((i) => i.id !== id);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
    set({ data: updated });
  },

  toggleStatus: (id) => {
    const updated = get().data.map((i) =>
      i.id === id
        ? { ...i, status: i.status === "active" ? "inactive" : "active" }
        : i
    );
    localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
    set({ data: updated });
  },
}));



export default function App() {
  const { data, remove, toggleStatus } = useStore();
  const [open, setOpen] = useState(false);
  const [editItem, setEditItem] = useState<CardItem | null>(null);
  const [infoItem, setInfoItem] = useState<CardItem | null>(null);

  return (
    <div className="p-6 space-y-4">
      <Button onClick={() => setOpen(true)}>Add</Button>

      <Table>
        <TableHeader>
          <TableRow>
            <TableHead>Avatar</TableHead>
            <TableHead>Name</TableHead>
            <TableHead>Status</TableHead>
            <TableHead>Actions</TableHead>
          </TableRow>
        </TableHeader>

        <TableBody>
          {data.map((item) => (
            <TableRow key={item.id}>
              <TableCell>
                {item.image && (
                  <img src={item.image} className="w-10 h-10 rounded-full" />
                )}
              </TableCell>

              <TableCell>{item.name}</TableCell>

              <TableCell>
                <Button
                  variant={item.status === "active" ? "default" : "outline"}
                  onClick={() => toggleStatus(item.id)}
                >
                  {item.status}
                </Button>
              </TableCell>

              <TableCell className="space-x-2">
                <Button onClick={() => setInfoItem(item)}>Info</Button>
                <Button
                  onClick={() => {
                    setEditItem(item);
                    setOpen(true);
                  }}
                >
                  Edit
                </Button>
                <Button onClick={() => remove(item.id)}>Delete</Button>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>

      <FormModal
        open={open}
        setOpen={setOpen}
        editItem={editItem}
        setEditItem={setEditItem}
      />

      <InfoModal item={infoItem} setItem={setInfoItem} />
    </div>
  );
}



function FormModal({
  open,
  setOpen,
  editItem,
  setEditItem,
}: any) {
  const { add, update } = useStore();

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{editItem ? "Edit" : "Add"}</DialogTitle>
        </DialogHeader>

        <Formik
          initialValues={{
            name: editItem?.name || "",
            status: editItem?.status || "active",
            method: editItem?.method || "",
            amount: editItem?.amount || "",
            image: editItem?.image || "",
          }}
          enableReinitialize
          onSubmit={(values) => {
            const item: CardItem = {
              id: editItem ? editItem.id : Date.now(),
              ...values,
            };

            editItem ? update(item) : add(item);

            setOpen(false);
            setEditItem(null);
          }}
        >
          {({ setFieldValue }) => (
            <Form className="space-y-3">
              <Field name="name" placeholder="Name" className="border p-2 w-full" />

              <Field as="select" name="status" className="border p-2 w-full">
                <option value="active">active</option>
                <option value="inactive">inactive</option>
              </Field>

              <Field name="method" placeholder="Method" className="border p-2 w-full" />
              <Field name="amount" placeholder="Amount" className="border p-2 w-full" />

              <input
                type="file"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (!file) return;

                  const reader = new FileReader();
                  reader.onloadend = () => {
                    setFieldValue("image", reader.result);
                  };
                  reader.readAsDataURL(file);
                }}
              />

              <Button type="submit" className="w-full">
                Save
              </Button>
            </Form>
          )}
        </Formik>
      </DialogContent>
    </Dialog>
  );
}



function InfoModal({ item, setItem }: any) {
  return (
    <Dialog open={!!item} onOpenChange={() => setItem(null)}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Info</DialogTitle>
        </DialogHeader>

        {item && (
          <div className="space-y-3">
            {item.image && (
              <img src={item.image} className="w-full h-48 object-cover" />
            )}

            <p><b>Name:</b> {item.name}</p>
            <p><b>Status:</b> {item.status}</p>
            <p><b>Method:</b> {item.method}</p>
            <p><b>Amount:</b> {item.amount}</p>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
