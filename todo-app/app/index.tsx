import { createId, loadTodos, saveTodos, Todo } from "@/src/lib/todoStore";
import { useEffect, useState, useCallback } from "react";
import { Pressable, Text, View, ScrollView} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { router } from "expo-router";
import { useFocusEffect } from "@react-navigation/native";
import { formatDueAt } from "@/src/lib/time";


export default function TodoListScreen() {
  const [todos, setTodos] = useState<Todo[]>([]);
  const H48 = 48 * 60 * 60 * 1000;

  function isDueWithin48h(todo: any) {
    if (todo.dueAt == null) return false;
    return todo.dueAt - Date.now() <= H48;
  }

  function sortIncomplete(a: any, b: any) {
    const aHasDue = a.dueAt != null;
    const bHasDue = b.dueAt != null;

    if (aHasDue && !bHasDue) return -1;
    if (!aHasDue && bHasDue) return 1;

    if (aHasDue && bHasDue && a.dueAt !== b.dueAt) return a.dueAt - b.dueAt;

    return (b.createdAt ?? 0) - (a.createdAt ?? 0);
  }

  function sortComplete(a: any, b: any) {
    return (b.completedAt ?? 0) - (a.completedAt ?? 0);
  }

  function sortColumn(list: any[]) {
    const incomplete = list.filter((t) => !t.done).slice().sort(sortIncomplete);
    const complete = list.filter((t) => t.done).slice().sort(sortComplete);
    return [...incomplete, ...complete];
  }

  //刷新
  useFocusEffect(
    useCallback(() => {
      let alive = true;

      (async () => {
        const data = await loadTodos();
        if (alive) setTodos(data);
      })();

      return () => {
        alive = false;
      };
    }, [])
  );


  function toggleTodo(id: string) {
    const now = Date.now();
    setTodos((prev) =>
      prev.map((t) => {
        if (t.id !== id) return t;
        const nextDone = !t.done;
        return {
          ...t,
          done: nextDone,
          updatedAt: now,
          completedAt: nextDone ? now : null,
        };
      })
    );
  }

  function removeTodo(id: string) {
    setTodos((prev) => prev.filter((t) => t.id !== id));
  }
  // 分组三列
  const importantUrgent: Todo[] = [];
  const importantLater: Todo[] = [];
  const normalTodos: Todo[] = [];

  todos.forEach((t) => {
    const imp = t.importance ?? "normal";
    if (imp === "important") {
      if (isDueWithin48h(t)) importantUrgent.push(t);
      else importantLater.push(t);
    } else {
      normalTodos.push(t);
    }
  });

    const col1 = sortColumn(importantUrgent);
    const col2 = sortColumn(importantLater);
    const col3 = sortColumn(normalTodos);

    // 渲染卡片
    function renderCard(item: Todo) {
      const overdue = !item.done && item.dueAt != null && Date.now() > item.dueAt; //逾期判断条件

      return (
        <Pressable
          key={item.id}
          onPress={() =>
            router.push({ pathname: "/todo/[id]", params: { id: item.id } })
          }
          style={{
            backgroundColor: "#ffffff",
            borderRadius: 16,
            borderWidth: overdue ? 2 : 1,
            borderColor: overdue ? "#f59e0b" : "#e7e5e4", // amber-500 / stone-200
            padding: 12,
            opacity: item.done ? 0.6 : 1,

            // iOS
            shadowColor: overdue ? "#f59e0b" : undefined,
            shadowOpacity: overdue ? 0.35 : 0,
            shadowRadius: overdue ? 8 : 0,
            shadowOffset: { width: 0, height: 0 },

            // Android
            elevation: overdue ? 3 : 0,
          }}
        >

          <View style={{ flexDirection: "row", alignItems: "center" }}>

            {/* 避免触发整卡onPress*/}
            <Pressable
              onPress={(e: any) => {
                e?.stopPropagation?.();
                toggleTodo(item.id);
              }}
              style={{
                width: 22,
                height: 22,
                borderRadius: 6,
                borderWidth: 1,
                borderColor: "#a8a29e",
                alignItems: "center",
                justifyContent: "center",
                backgroundColor: item.done ? "#fef3c7" : "#fff",
                marginRight: 10,
              }}
            >
              {item.done ? <Text style={{ color: "#b45309" }}>✓</Text> : null}
            </Pressable>

            {/* 标题 + tag */}
            <View style={{ flex: 1 }}>
              <Text
                style={{
                  fontSize: 16,
                  fontWeight: "600",
                  color: item.done ? "#78716c" : "#1c1917",
                  textDecorationLine: item.done ? "line-through" : "none",
                }}
                numberOfLines={2}
              >
                {item.title || "（无标题）"}
              </Text>

              <View style={{ flexDirection: "row", marginTop: 6 }}>
                <View
                  style={{
                    paddingVertical: 3,
                    paddingHorizontal: 10,
                    borderRadius: 999,
                    borderWidth: 1,

                    borderColor:
                      (item.importance ?? "normal") === "important"
                        ? "#f59e0b" // amber-500
                        : "#d6d3d1", // stone-300

                    backgroundColor:
                      (item.importance ?? "normal") === "important"
                        ? "#fffbeb" // amber-50
                        : "#fafaf9", // stone-50
                  }}
                >
                  <Text
                    style={{
                      fontSize: 12,
                      fontWeight: "700",

                      color:
                        (item.importance ?? "normal") === "important"
                          ? "#b45309" // amber-700
                          : "#78716c", // stone-500
                    }}
                  >
                    {(item.importance ?? "normal") === "important" ? "重要" : "不重要"}
                  </Text>
                </View>
              </View>
            </View>

            {/* 删除：阻止冒泡 */}
            <Pressable
              onPress={(e: any) => {
                e?.stopPropagation?.();
                removeTodo(item.id);
              }}
              style={{ paddingVertical: 6, paddingHorizontal: 8, marginLeft: 8 }}
            >
              <Text style={{ color: "#b45309", fontWeight: "700" }}>删除</Text>
            </Pressable>
          </View>

          {item.dueAt != null && (  //过滤掉NULL情况，防止显示1970年或报错
            <Text style={{ marginTop: 6, color: overdue ? "#b45309" : "#78716c", fontSize: 12 }}>
              计划时间：{formatDueAt(item.dueAt)}
            </Text>
          )}
        </Pressable>
      );
    }

    function renderGroup(title: string, list: Todo[]) {
      const open = list.filter((t) => !t.done).length;
      const total = list.length;

      return (
        <View
          style={{
            backgroundColor: "#fafaf9", // stone-50
            borderRadius: 18,
            borderWidth: 1,
            borderColor: "#e7e5e4",
            padding: 12,
          }}
        >
          <View style={{ flexDirection: "row", alignItems: "center", marginBottom: 8 }}>
            <Text style={{ fontWeight: "800", color: "#44403c", flex: 1 }}>
              {title}
            </Text>

            <View
              style={{
                backgroundColor: "#fff",
                borderRadius: 999,
                borderWidth: 1,
                borderColor: "#e7e5e4",
                paddingVertical: 2,
                paddingHorizontal: 10,
              }}
            >
              <Text style={{ color: "#78716c", fontSize: 12 }}>
                {open}/{total}
              </Text>
            </View>
          </View>

          {total === 0 ? (
            <Text style={{ color: "#a8a29e" }}>暂无此类任务</Text>
          ) : (
            <View style={{ gap: 10 }}>
              {list.map(renderCard)}
            </View>
          )}
        </View>
      );
    }

  return (
      <SafeAreaView style={{ flex: 1, backgroundColor: "#f5f5f4" }}>
      <View style={{ flex: 1, paddingHorizontal: 16, paddingTop: 12, paddingBottom: 16 }}>
      {/* 顶栏 */}
      <View style={{ flexDirection: "row", alignItems: "center", gap: 12 }}>
        <Text style={{ fontSize: 22, fontWeight: "700", flex: 1, color: "#1c1917" /* stone-900 */ }}>
          TODO
        </Text>
        <Pressable
            onPress={() => router.push("/todo/new")}
            style={{
              marginLeft: 10,
              backgroundColor: "#fef3c7", // amber-100
              borderColor: "#f59e0b",
              borderWidth: 1,
              paddingVertical: 8,
              paddingHorizontal: 12,
              borderRadius: 12,
            }}
          >
            <Text style={{ color: "#92400e", fontWeight: "700" }}>添加任务</Text>
          </Pressable>

      </View>

      <ScrollView  //确保页面可以滚动
        style={{ marginTop: 12 }}
        contentContainerStyle={{ paddingBottom: 24, gap: 12 }}
        showsVerticalScrollIndicator={false}
      >
        {renderGroup("重要 · 紧急", col1)}
        {renderGroup("重要 · 不紧急", col2)}
        {renderGroup("不重要", col3)}
      </ScrollView>


    </View>
    </SafeAreaView>
  );
}
