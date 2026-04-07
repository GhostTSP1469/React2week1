import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableFooter,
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

const STORAGE_KEY = "cards";

// 🔥 Тип карточки
type CardItem = {
  id: number;
  title: string;
  status: string;
  method: string;
  amount: string;
  image: string;
};

export default function App() {
  const [data, setData] = useState<CardItem[]>([]);
  const [open, setOpen] = useState<boolean>(false);
  const [isEdit, setIsEdit] = useState<boolean>(false);
  const [selected, setSelected] = useState<CardItem | null>(null);

  const [form, setForm] = useState<CardItem>({
    id: 0,
    title: "",
    status: "",
    method: "",
    amount: "",
    image: "",
  });

  useEffect(() => {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      setData(JSON.parse(saved) as CardItem[]);
    }
  }, []);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  }, [data]);


  const handleImage = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();

    reader.onloadend = () => {
      setForm((prev) => ({
        ...prev,
        image: reader.result as string,
      }));
    };

    reader.readAsDataURL(file);
  };

  const handleAdd = () => {
    const newItem: CardItem = {
      ...form,
      id: Date.now(),
    };

    setData((prev) => [...prev, newItem]);
    setOpen(false);
    resetForm();
  };

  const handleEdit = () => {
    setData((prev) =>
      prev.map((item) => (item.id === form.id ? form : item))
    );
    setOpen(false);
    resetForm();
  };

  const handleDelete = (id: number) => {
    setData((prev) => prev.filter((item) => item.id !== id));
  };

  const resetForm = () => {
    setForm({
      id: 0,
      title: "",
      status: "",
      method: "",
      amount: "",
      image: "",
    });
    setIsEdit(false);
  };

  return (
    <div className="p-6 space-y-6">
      <Button onClick={() => setOpen(true)}>Add Card</Button>

      <Table>
        <TableCaption>CRUD Table</TableCaption>
        <TableHeader>
          <TableRow>
            <TableHead>Title</TableHead>
            <TableHead>Status</TableHead>
            <TableHead>Method</TableHead>
            <TableHead>Amount</TableHead>
            <TableHead>Image</TableHead>
            <TableHead>Actions</TableHead>
          </TableRow>
        </TableHeader>

        <TableBody>
          {data.map((item) => (
            <TableRow key={item.id}>
              <TableCell>{item.title}</TableCell>
              <TableCell>{item.status}</TableCell>
              <TableCell>{item.method}</TableCell>
              <TableCell>{item.amount}</TableCell>
              <TableCell>
                {item.image && (
                  <img src={item.image} className="w-12 h-12 object-cover" />
                )}
              </TableCell>
              <TableCell className="space-x-2">
                <Button onClick={() => setSelected(item)}>Info</Button>
                <Button
                  onClick={() => {
                    setForm(item);
                    setIsEdit(true);
                    setOpen(true);
                  }}
                >
                  Edit
                </Button>
                <Button
                  variant="destructive"
                  onClick={() => handleDelete(item.id)}
                >
                  Delete
                </Button>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>

        <TableFooter>
          <TableRow>
            <TableCell colSpan={6}>Total: {data.length}</TableCell>
          </TableRow>
        </TableFooter>
      </Table>

     
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>{isEdit ? "Edit" : "Add"} Card</DialogTitle>
          </DialogHeader>

          <div className="space-y-3">
            <input
              placeholder="Title"
              value={form.title}
              onChange={(e) =>
                setForm({ ...form, title: e.target.value })
              }
              className="border p-2 w-full"
            />

            <input
              placeholder="Status"
              value={form.status}
              onChange={(e) =>
                setForm({ ...form, status: e.target.value })
              }
              className="border p-2 w-full"
            />

            <input
              placeholder="Method"
              value={form.method}
              onChange={(e) =>
                setForm({ ...form, method: e.target.value })
              }
              className="border p-2 w-full"
            />

            <input
              placeholder="Amount"
              value={form.amount}
              onChange={(e) =>
                setForm({ ...form, amount: e.target.value })
              }
              className="border p-2 w-full"
            />

            <input type="file" onChange={handleImage} />

            {form.image && (
              <img src={form.image} className="w-20 h-20 object-cover" />
            )}

            <Button
              onClick={isEdit ? handleEdit : handleAdd}
              className="w-full"
            >
              {isEdit ? "Save" : "Add"}
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      
      <Dialog open={!!selected} onOpenChange={() => setSelected(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Info</DialogTitle>
          </DialogHeader>

          {selected && (
            <Card>
              <CardHeader>
                <CardTitle>{selected.title}</CardTitle>
                <CardDescription>{selected.status}</CardDescription>
              </CardHeader>
              <CardContent>
                <p>Method: {selected.method}</p>
                <p>Amount: {selected.amount}</p>
                {selected.image && (
                  <img src={selected.image} className="w-full mt-2" />
                )}
              </CardContent>
              <CardFooter>
                <Button onClick={() => setSelected(null)}>Close</Button>
              </CardFooter>
            </Card>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}