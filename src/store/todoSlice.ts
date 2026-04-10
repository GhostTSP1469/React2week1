import {
  createAsyncThunk,
  createSlice,
  isFulfilled,
  isPending,
  isRejected,
} from "@reduxjs/toolkit"
import axios from "axios"

export const API = "http://37.27.29.18:8001/api/to-dos"
export const IMAGE_BASE_URL = "http://37.27.29.18:8001/images"

export type TodoImage = {
  id: number
  imageName: string
}

export type Todo = {
  id: number
  name: string
  description: string
  isCompleted: boolean
  images?: TodoImage[]
}

type ApiResponse<T> = {
  data?: T
}

type TodoState = {
  data: Todo[]
  selectedTodo: Todo | null
  loading: boolean
  submitting: boolean
  error: string | null
}

type ThunkConfig = {
  rejectValue: string
}

type UpdateTodoPayload = {
  id: number
  name: string
  description: string
  isCompleted: boolean
}

type AddImagesPayload = {
  id: number
  files: File[]
}

const initialState: TodoState = {
  data: [],
  selectedTodo: null,
  loading: false,
  submitting: false,
  error: null,
}

const getResponseData = <T>(response: ApiResponse<T> | T): T => {
  if (typeof response === "object" && response !== null && "data" in response) {
    return (response as ApiResponse<T>).data as T
  }

  return response as T
}

const getErrorMessage = (error: unknown) => {
  if (axios.isAxiosError(error)) {
    const apiError = error.response?.data as { message?: string } | undefined
    return apiError?.message || error.message || "Ошибка API"
  }

  if (error instanceof Error) {
    return error.message
  }

  return "Что-то пошло не так"
}

const makeImagesFormData = (files: File[]) => {
  const formData = new FormData()
  files.forEach((file) => formData.append("Images", file))
  return formData
}

export const fetchTodos = createAsyncThunk<Todo[], void, ThunkConfig>(
  "todo/fetchTodos",
  async (_, { rejectWithValue }) => {
    try {
      const { data } = await axios.get<ApiResponse<Todo[]> | Todo[]>(API)
      const todos = getResponseData<Todo[]>(data)
      return Array.isArray(todos) ? todos : []
    } catch (error) {
      return rejectWithValue(getErrorMessage(error))
    }
  }
)

export const fetchTodoById = createAsyncThunk<Todo, number, ThunkConfig>(
  "todo/fetchTodoById",
  async (id, { rejectWithValue }) => {
    try {
      const { data } = await axios.get<ApiResponse<Todo> | Todo>(`${API}/${id}`)
      return getResponseData<Todo>(data)
    } catch (error) {
      return rejectWithValue(getErrorMessage(error))
    }
  }
)

export const addTodo = createAsyncThunk<void, FormData, ThunkConfig>(
  "todo/addTodo",
  async (formData, { dispatch, rejectWithValue }) => {
    try {
      await axios.post(API, formData)
      await dispatch(fetchTodos())
    } catch (error) {
      return rejectWithValue(getErrorMessage(error))
    }
  }
)

export const updateTodo = createAsyncThunk<void, UpdateTodoPayload, ThunkConfig>(
  "todo/updateTodo",
  async (payload, { dispatch, rejectWithValue }) => {
    try {
      await axios.put(API, payload)
      await dispatch(fetchTodos())
    } catch (error) {
      return rejectWithValue(getErrorMessage(error))
    }
  }
)

export const deleteTodo = createAsyncThunk<void, number, ThunkConfig>(
  "todo/deleteTodo",
  async (id, { dispatch, rejectWithValue }) => {
    try {
      await axios.delete(`${API}?id=${id}`)
      await dispatch(fetchTodos())
    } catch (error) {
      return rejectWithValue(getErrorMessage(error))
    }
  }
)

export const addTodoImages = createAsyncThunk<void, AddImagesPayload, ThunkConfig>(
  "todo/addTodoImages",
  async ({ id, files }, { dispatch, rejectWithValue }) => {
    try {
      await axios.post(`${API}/${id}/images`, makeImagesFormData(files))
      await dispatch(fetchTodos())
    } catch (error) {
      return rejectWithValue(getErrorMessage(error))
    }
  }
)

export const deleteTodoImage = createAsyncThunk<void, number, ThunkConfig>(
  "todo/deleteTodoImage",
  async (imageId, { dispatch, rejectWithValue }) => {
    try {
      await axios.delete(`${API}/images/${imageId}`)
      await dispatch(fetchTodos())
    } catch (error) {
      return rejectWithValue(getErrorMessage(error))
    }
  }
)

const todoSlice = createSlice({
  name: "todo",
  initialState,
  reducers: {
    clearSelectedTodo: (state) => {
      state.selectedTodo = null
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchTodos.pending, (state) => {
        state.loading = true
        state.error = null
      })
      .addCase(fetchTodos.fulfilled, (state, action) => {
        state.loading = false
        state.data = action.payload
      })
      .addCase(fetchTodos.rejected, (state, action) => {
        state.loading = false
        state.error = action.payload ?? "Не удалось загрузить задачи"
      })
      .addCase(fetchTodoById.pending, (state) => {
        state.loading = true
        state.selectedTodo = null
        state.error = null
      })
      .addCase(fetchTodoById.fulfilled, (state, action) => {
        state.loading = false
        state.selectedTodo = action.payload
      })
      .addCase(fetchTodoById.rejected, (state, action) => {
        state.loading = false
        state.error = action.payload ?? "Не удалось загрузить задачу"
      })
      .addMatcher(
        isPending(addTodo, updateTodo, deleteTodo, addTodoImages, deleteTodoImage),
        (state) => {
          state.submitting = true
          state.error = null
        }
      )
      .addMatcher(
        isFulfilled(addTodo, updateTodo, deleteTodo, addTodoImages, deleteTodoImage),
        (state) => {
          state.submitting = false
        }
      )
      .addMatcher(
        isRejected(addTodo, updateTodo, deleteTodo, addTodoImages, deleteTodoImage),
        (state, action) => {
          state.submitting = false
          state.error =
            typeof action.payload === "string"
              ? action.payload
              : "Не удалось выполнить действие"
        }
      )
  },
})

export const { clearSelectedTodo } = todoSlice.actions
export default todoSlice.reducer
