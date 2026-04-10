import { useFormik } from "formik"
import { useEffect, useState } from "react"
import type { ChangeEvent } from "react"
import { useDispatch, useSelector } from "react-redux"
import * as Yup from "yup"
import { Alert } from "@/components/ui/alert"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import type { AppDispatch, RootState } from "./store/appStore"
import {
  IMAGE_BASE_URL,
  addTodo,
  addTodoImages,
  clearSelectedTodo,
  deleteTodo,
  deleteTodoImage,
  fetchTodoById,
  fetchTodos,
  updateTodo,
} from "./store/todoSlice"
import type { Todo, TodoImage } from "./store/todoSlice"

type FormValues = {
  name: string
  description: string
  isCompleted: boolean
}

const emptyValues: FormValues = {
  name: "",
  description: "",
  isCompleted: false,
}

const validationSchema = Yup.object({
  name: Yup.string().trim().required("Имя обязательно"),
  description: Yup.string().trim().required("Описание обязательно"),
  isCompleted: Yup.boolean().required(),
})

const getImageUrl = (image: TodoImage) => {
  if (image.imageName.startsWith("http")) {
    return image.imageName
  }

  return `${IMAGE_BASE_URL}/${image.imageName}`
}

export default function App() {
  const dispatch = useDispatch<AppDispatch>()
  const { data, error, loading, selectedTodo, submitting } = useSelector(
    (state: RootState) => state.todo
  )

  const [files, setFiles] = useState<File[]>([])
  const [editId, setEditId] = useState<number | null>(null)
  const [openDialog, setOpenDialog] = useState(false)
  const [infoOpen, setInfoOpen] = useState(false)
  const [fileError, setFileError] = useState<string | null>(null)

  const editItem = editId === null ? undefined : data.find((item) => item.id === editId)

  const formik = useFormik<FormValues>({
    initialValues: editItem
      ? {
          name: editItem.name,
          description: editItem.description,
          isCompleted: Boolean(editItem.isCompleted),
        }
      : emptyValues,
    validationSchema,
    enableReinitialize: true,
    onSubmit: async (values, helpers) => {
      setFileError(null)

      if (editId === null && files.length === 0) {
        setFileError("Выберите хотя бы одно фото")
        helpers.setSubmitting(false)
        return
      }

      const name = values.name.trim()
      const description = values.description.trim()

      try {
        if (editId !== null) {
          await dispatch(
            updateTodo({
              id: editId,
              name,
              description,
              isCompleted: values.isCompleted,
            })
          ).unwrap()

          if (files.length > 0) {
            await dispatch(addTodoImages({ id: editId, files })).unwrap()
          }
        } else {
          const formData = new FormData()
          formData.append("Name", name)
          formData.append("Description", description)
          files.forEach((file) => formData.append("Images", file))

          await dispatch(addTodo(formData)).unwrap()
        }

        helpers.resetForm({ values: emptyValues })
        setFiles([])
        setEditId(null)
        setOpenDialog(false)
      } catch {
        helpers.setSubmitting(false)
      }
    },
  })

  const resetForm = () => {
    formik.resetForm({ values: emptyValues })
    setEditId(null)
    setFiles([])
    setFileError(null)
  }

  const handleFilesChange = (event: ChangeEvent<HTMLInputElement>) => {
    const selectedFiles = Array.from(event.currentTarget.files ?? [])
    setFiles(selectedFiles)

    if (selectedFiles.length > 0) {
      setFileError(null)
    }
  }

  const handleFormOpenChange = (open: boolean) => {
    setOpenDialog(open)

    if (!open) {
      resetForm()
    }
  }

  const startCreate = () => {
    resetForm()
    setOpenDialog(true)
  }

  const startEdit = (todo: Todo) => {
    setEditId(todo.id)
    setFiles([])
    setFileError(null)
    formik.resetForm({
      values: {
        name: todo.name,
        description: todo.description,
        isCompleted: Boolean(todo.isCompleted),
      },
    })
    setOpenDialog(true)
  }

  const openInfo = async (id: number) => {
    dispatch(clearSelectedTodo())
    setInfoOpen(true)
    await dispatch(fetchTodoById(id))
  }

  const handleInfoOpenChange = (open: boolean) => {
    setInfoOpen(open)

    if (!open) {
      dispatch(clearSelectedTodo())
    }
  }

  const handleDeleteTodo = async (id: number) => {
    const shouldDelete = window.confirm("Удалить задачу?")

    if (!shouldDelete) {
      return
    }

    try {
      await dispatch(deleteTodo(id)).unwrap()
    } catch {
      return
    }
  }

  const handleDeleteImage = async (imageId: number) => {
    try {
      await dispatch(deleteTodoImage(imageId)).unwrap()
    } catch {
      return
    }
  }

  useEffect(() => {
    dispatch(fetchTodos())
  }, [dispatch])

  return (
    <div className="min-h-screen bg-zinc-50 p-4 text-zinc-950 sm:p-8">
      <div className="mx-auto max-w-6xl space-y-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        

          <Dialog open={openDialog} onOpenChange={handleFormOpenChange}>
            <DialogTrigger asChild>
              <Button onClick={startCreate}>Add</Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-lg">
              <DialogHeader>
                <DialogTitle>
                  {editId === null ? "Добавить задачу" : "Редактировать задачу"}
                </DialogTitle>
              </DialogHeader>

              <form onSubmit={formik.handleSubmit} className="space-y-4">
                <div className="space-y-1.5">
                  <Label htmlFor="name">
                    Имя
                  </Label>
                  <Input
                    id="name"
                    name="name"
                    onBlur={formik.handleBlur}
                    onChange={formik.handleChange}
                    placeholder="Название задачи"
                    value={formik.values.name}
                  />
                  {formik.touched.name && formik.errors.name && (
                    <p className="text-sm text-destructive">{formik.errors.name}</p>
                  )}
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="description">
                    Описание
                  </Label>
                  <Textarea
                    id="description"
                    name="description"
                    onBlur={formik.handleBlur}
                    onChange={formik.handleChange}
                    placeholder="Описание задачи"
                    value={formik.values.description}
                  />
                  {formik.touched.description && formik.errors.description && (
                    <p className="text-sm text-destructive">
                      {formik.errors.description}
                    </p>
                  )}
                </div>

                {editId !== null && (
                  <Label className="w-fit">
                    <Checkbox
                      checked={formik.values.isCompleted}
                      id="isCompleted"
                      name="isCompleted"
                      onCheckedChange={(checked) =>
                        formik.setFieldValue("isCompleted", checked === true)
                      }
                    />
                    Выполнено
                  </Label>
                )}

                {editId !== null && (
                  <div className="space-y-2">
                    <p className="text-sm font-medium">Текущие фото</p>
                    {editItem?.images?.length ? (
                      <div className="grid grid-cols-2 gap-2">
                        {editItem.images.map((image) => (
                          <div
                            className="relative overflow-hidden rounded-lg border bg-muted"
                            key={image.id}
                          >
                            <img
                              alt={editItem.name}
                              className="h-28 w-full object-cover"
                              src={getImageUrl(image)}
                            />
                            <Button
                              className="absolute right-1 top-1 h-6 px-2"
                              disabled={submitting}
                              onClick={() => handleDeleteImage(image.id)}
                              size="sm"
                              type="button"
                              variant="destructive"
                            >
                              Delete
                            </Button>
                          </div>
                        ))}
                      </div>
                    ) : (
                      <p className="text-sm text-muted-foreground">Фото пока нет</p>
                    )}
                  </div>
                )}

                <div className="space-y-1.5">
                  <Label htmlFor="images">
                    {editId === null ? "Фото" : "Добавить фото"}
                  </Label>
                  <Input
                    accept="image/*"
                    id="images"
                    multiple
                    onChange={handleFilesChange}
                    type="file"
                  />
                  {files.length > 0 && (
                    <p className="text-sm text-muted-foreground">
                      Выбрано: {files.map((file) => file.name).join(", ")}
                    </p>
                  )}
                  {fileError && <p className="text-sm text-destructive">{fileError}</p>}
                </div>

                <Button
                  className="w-full"
                  disabled={formik.isSubmitting || submitting}
                  type="submit"
                >
                  {editId === null ? "Add" : "Save"}
                </Button>
              </form>
            </DialogContent>
          </Dialog>
        </div>

        {error && <Alert variant="destructive">{error}</Alert>}

        <div className="overflow-hidden rounded-lg border bg-background">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Name</TableHead>
                <TableHead>Description</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Photo</TableHead>
                <TableHead>Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {loading && data.length === 0 && (
                <TableRow>
                  <TableCell colSpan={5}>Загрузка...</TableCell>
                </TableRow>
              )}

              {!loading && data.length === 0 && (
                <TableRow>
                  <TableCell colSpan={5}>Задач пока нет</TableCell>
                </TableRow>
              )}

              {data.map((item) => (
                <TableRow key={item.id}>
                  <TableCell className="font-medium">{item.name}</TableCell>
                  <TableCell className="max-w-[280px] whitespace-normal">
                    {item.description}
                  </TableCell>
                  <TableCell>
                    <Badge variant={item.isCompleted ? "default" : "secondary"}>
                      {item.isCompleted ? "Done" : "In progress"}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <div className="flex min-w-32 flex-wrap gap-2">
                      {item.images?.length ? (
                        item.images.map((image) => (
                          <img
                            alt={item.name}
                            className="size-12 rounded-lg object-cover"
                            key={image.id}
                            src={getImageUrl(image)}
                          />
                        ))
                      ) : (
                        <span className="text-sm text-muted-foreground">Нет фото</span>
                      )}
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="flex flex-wrap gap-2">
                      <Button
                        onClick={() => openInfo(item.id)}
                        size="sm"
                        type="button"
                        variant="secondary"
                      >
                        Info
                      </Button>
                      <Button
                        onClick={() => startEdit(item)}
                        size="sm"
                        type="button"
                        variant="outline"
                      >
                        Edit
                      </Button>
                      <Button
                        disabled={submitting}
                        onClick={() => handleDeleteTodo(item.id)}
                        size="sm"
                        type="button"
                        variant="destructive"
                      >
                        Delete
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>

        <Dialog open={infoOpen} onOpenChange={handleInfoOpenChange}>
          <DialogContent className="sm:max-w-2xl">
            <DialogHeader>
              <DialogTitle>Информация о задаче</DialogTitle>
            </DialogHeader>

            {selectedTodo ? (
              <div className="space-y-4">
                <div className="space-y-1">
                  <h2 className="text-lg font-semibold">{selectedTodo.name}</h2>
                  <p className="whitespace-pre-wrap text-sm text-muted-foreground">
                    {selectedTodo.description}
                  </p>
                  <div className="flex items-center gap-2 text-sm">
                    <span>Status:</span>
                    <Badge variant={selectedTodo.isCompleted ? "default" : "secondary"}>
                      {selectedTodo.isCompleted ? "Done" : "In progress"}
                    </Badge>
                  </div>
                </div>

                <div className="space-y-2">
                  <p className="text-sm font-medium">Фото</p>
                  {selectedTodo.images?.length ? (
                    <div className="grid gap-3 sm:grid-cols-2">
                      {selectedTodo.images.map((image) => (
                        <img
                          alt={selectedTodo.name}
                          className="h-52 w-full rounded-lg object-cover"
                          key={image.id}
                          src={getImageUrl(image)}
                        />
                      ))}
                    </div>
                  ) : (
                    <p className="text-sm text-muted-foreground">Фото пока нет</p>
                  )}
                </div>
              </div>
            ) : (
              <p className="text-sm text-muted-foreground">Загрузка...</p>
            )}
          </DialogContent>
        </Dialog>
      </div>
    </div>
  )
}
