import AsyncStorage from "@react-native-async-storage/async-storage";

const KEY = "todos:v1";

export type Todo = {
  id: string;
  title: string;
  description: string;
  done: boolean;
  dueAt: number | null;
  importance: "important" | "normal";
  createdAt: number;
  updatedAt: number;
  completedAt: number | null;
};

export async function loadTodos(): Promise<Todo[]> {
  const raw = await AsyncStorage.getItem(KEY);
  if (!raw) return [];
  try {
    return JSON.parse(raw) as Todo[];
  } catch {
    return [];
  }
}

export async function saveTodos(todos: Todo[]): Promise<void> {
  await AsyncStorage.setItem(KEY, JSON.stringify(todos));
}

export function createId(): string {
  return Math.random().toString(36).slice(2, 10);
}
