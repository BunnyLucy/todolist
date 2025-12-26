import { useEffect, useMemo, useState } from "react";
import { View, Text, Pressable, Alert } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Stack, router, useLocalSearchParams } from "expo-router";
import { loadTodos, saveTodos, Todo } from "@/src/lib/todoStore";
import { formatDueAt } from "@/src/lib/time";


export default function TodoDetailScreen() {
  const params = useLocalSearchParams<{ id: string }>();
  const id = useMemo(() => String(params.id), [params]);

  const [loading, setLoading] = useState(true);
  const [todo, setTodo] = useState<Todo | null>(null);

  async function refresh() {
    setLoading(true);
    const todos = await loadTodos();
    const found = todos.find((t) => t.id === id) || null;
    setTodo(found);
    setLoading(false);
  }

  useEffect(() => {
    refresh();
  }, [id]);

  async function handleDelete() {
    Alert.alert("确认删除？", "删除后无法恢复", [
      { text: "取消", style: "cancel" },
      {
        text: "删除",
        style: "destructive",
        onPress: async () => {
          const todos = await loadTodos();
          const next = todos.filter((t) => t.id !== id);
          await saveTodos(next);
          router.replace("/"); // 回列表
        },
      },
    ]);
  }

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: "#f5f5f4" }}>
      <Stack.Screen options={{ title: "任务详情" }} />

      <View style={{ flex: 1, padding: 16, gap: 12 }}>
        {loading ? (
          <Text style={{ color: "#57534e" }}>加载中...</Text>
        ) : !todo ? (
          <View style={{ gap: 12 }}>
            <Text style={{ color: "#57534e" }}>找不到这条 TODO。</Text>
            <Pressable
              onPress={() => router.replace("/")}
              style={{
                alignSelf: "flex-start",
                paddingVertical: 10,
                paddingHorizontal: 12,
                borderRadius: 12,
                backgroundColor: "#fffbeb",
                borderColor: "#fcd34d",
                borderWidth: 1,
              }}
            >
              <Text style={{ color: "#b45309", fontWeight: "800" }}>返回列表</Text>
            </Pressable>
          </View>
        ) : (
          <>
            <View
              style={{
                backgroundColor: "#fff",
                borderRadius: 16,
                borderWidth: 1,
                borderColor: "#e7e5e4",
                padding: 14,
                gap: 8,
              }}
            >
              <Text style={{ fontSize: 18, fontWeight: "800", color: "#1c1917" }}>
                {todo.title || "（无标题）"}
              </Text>

              {todo.description ? (
                <Text style={{ color: "#57534e", lineHeight: 20 }}>
                  {todo.description}
                </Text>
              ) : (
                <Text style={{ color: "#a8a29e" }}>（暂无描述）</Text>
              )}

              <View style={{ flexDirection: "row", gap: 8 }}>
                <View
                  style={{
                    paddingVertical: 4,
                    paddingHorizontal: 10,
                    borderRadius: 999,
                    backgroundColor: todo.importance === "important" ? "#fef3c7" : "#f5f5f4",
                    borderWidth: 1,
                    borderColor: todo.importance === "important" ? "#f59e0b" : "#e7e5e4",
                  }}
                >
                  <Text style={{ color: "#b45309", fontWeight: "700", fontSize: 12 }}>
                    {todo.importance === "important" ? "重要" : "不重要"}
                  </Text>
                </View>

                <View
                  style={{
                    paddingVertical: 4,
                    paddingHorizontal: 10,
                    borderRadius: 999,
                    backgroundColor: todo.done ? "#fef3c7" : "#fff",
                    borderWidth: 1,
                    borderColor: todo.done ? "#f59e0b" : "#e7e5e4",
                  }}
                >
                  <Text style={{ color: "#b45309", fontWeight: "700", fontSize: 12 }}>
                    {todo.done ? "已完成" : "未完成"}
                  </Text>
                </View>
              </View>

              {todo.dueAt != null && (
                <Text style={{ fontSize: 12, color: "#78716c" }}>
                  计划时间：{formatDueAt(todo.dueAt)}
                </Text>
              )}

            </View>

            {/* 操作按钮 */}
            <View style={{ flexDirection: "row", gap: 10 }}>
              <Pressable
                onPress={() =>
                  router.push({
                    pathname: "/todo/[id]/edit",
                    params: { id },
                  })
                }
                style={{
                  paddingVertical: 10,
                  paddingHorizontal: 12,
                  borderRadius: 12,
                  backgroundColor: "#fff",
                  borderColor: "#e7e5e4",
                  borderWidth: 1,
                }}
              >
                <Text style={{ color: "#b45309", fontWeight: "800" }}>编辑</Text>
              </Pressable>

              <Pressable
                onPress={handleDelete}
                style={{
                  paddingVertical: 10,
                  paddingHorizontal: 12,
                  borderRadius: 12,
                  backgroundColor: "#fff",
                  borderColor: "#e7e5e4",
                  borderWidth: 1,
                }}
              >
                <Text style={{ color: "#b45309", fontWeight: "800" }}>删除</Text>
              </Pressable>
            </View>
          </>
        )}
      </View>
    </SafeAreaView>
  );
}
