import { createContext, useContext, useEffect, useState } from "react";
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
  status: "active" | "inactivee";
  method: string;
  amount: string;
  image: string;
};

type ContextType = {
  data: CardItem[];
  add: (item: CardItem) => void;
  update: (item: CardItem) => void;
  remove: (id: number) => void;
  toggleStatus: (id: number) => void;
};

const AppContext = createContext<ContextType | null>(null);

const useApp = () => {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error("Context error");
  return ctx;
};

const STORAGE_KEY = "cards";

const DEFAULT_ITEMS: CardItem[] = [
  {
    id: 1,
    name: "Alice Johnson",
    status: "active",
    method: "Credit Card",
    amount: "$500",
    image: "https://api.dicebear.com/7.x/avataaars/svg?seed=Alice",
  },
  {
    id: 2,
    name: "Bob Smith",
    status: "active",
    method: "Debit Card",
    amount: "$750",
    image: "https://api.dicebear.com/7.x/avataaars/svg?seed=Bob",
  },
  {
    id: 3,
    name: "Carol White",
    status: "inactive",
    method: "PayPal",
    amount: "$300",
    image: "https://api.dicebear.com/7.x/avataaars/svg?seed=Carol",
  },
  {
    id: 4,
    name: "David Brown",
    status: "active",
    method: "Bank Transfer",
    amount: "$1200",
    image: "https://api.dicebear.com/7.x/avataaars/svg?seed=David",
  },
  {
    id: 5,
    name: "Eve Davis",
    status: "active",
    method: "Cryptocurrency",
    amount: "$2000",
    image: "https://api.dicebear.com/7.x/avataaars/svg?seed=Eve",
  },
];

function AppProvider({ children }: { children: React.ReactNode }) {
  const [data, setData] = useState<CardItem[]>(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (!saved) {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(DEFAULT_ITEMS));
        return DEFAULT_ITEMS;
      }

      const parsed = JSON.parse(saved) as any[];
      if (parsed && parsed.length > 0) {
        const normalized: CardItem[] = parsed.map((item) => ({
          id: item.id,
          name: item.name || item.title || "",
          status: item.status || "active",
          method: item.method || "",
          amount: item.amount || "",
          image: item.image || "",
        }));
        return normalized;
      }

     
      localStorage.setItem(STORAGE_KEY, JSON.stringify(DEFAULT_ITEMS));
      return DEFAULT_ITEMS;
    } catch (e) {
      console.error("localStorage parse error", e);
      localStorage.setItem(STORAGE_KEY, JSON.stringify(DEFAULT_ITEMS));
      return DEFAULT_ITEMS;
    }
  });

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  }, [data]);

  const add = (item: CardItem) => setData((prev) => [...prev, item]);

  const update = (item: CardItem) =>
    setData((prev) => prev.map((i) => (i.id === item.id ? item : i)));

  const remove = (id: number) =>
    setData((prev) => prev.filter((i) => i.id !== id));

  const toggleStatus = (id: number) => {
    setData((prev) =>
      prev.map((i) =>
        i.id === id
          ? { ...i, status: i.status === "active" ? "inactive" : "active" }
          : i
      )
    );
  };

  return (
    <AppContext.Provider value={{ data, add, update, remove, toggleStatus }}>
      {children}
    </AppContext.Provider>
  );
}

export default function App() {
  return (
    <AppProvider>
      <Main />
    </AppProvider>
  );
}

function Main() {
  const { data, remove, toggleStatus } = useApp();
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
                  <img
                    src={item.image}
                    className="w-10 h-10 rounded-full object-cover"
                  />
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
}: {
  open: boolean;
  setOpen: (v: boolean) => void;
  editItem: CardItem | null;
  setEditItem: (v: CardItem | null) => void;
}) {
  const { add, update } = useApp();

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

function InfoModal({
  item,
  setItem,
}: {
  item: CardItem | null;
  setItem: (v: CardItem | null) => void;
}) {
  return (
    <Dialog open={!!item} onOpenChange={() => setItem(null)}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>Info</DialogTitle>
        </DialogHeader>

        {item && (
          <div className="space-y-3">
            {item.image && (
              <img
                src={item.image}
                className="w-full h-48 object-cover rounded-lg"
              />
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
