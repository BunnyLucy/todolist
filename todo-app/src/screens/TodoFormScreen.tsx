//复用组件，控制新建与编辑

import { useEffect, useMemo, useState } from "react";
import { View, Text, TextInput, Pressable, Alert, Platform } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { Stack, router, useLocalSearchParams } from "expo-router";
import { createId, loadTodos, saveTodos, Todo } from "@/src/lib/todoStore";
import DateTimePicker from "@react-native-community/datetimepicker";


type Mode = "create" | "edit";

export default function TodoFormScreen({ mode }: { mode: Mode }) {
  const params = useLocalSearchParams<{ id?: string }>();
  const id = useMemo(() => (params?.id ? String(params.id) : null), [params]);

  const isEdit = mode === "edit";

  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);

  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [importance, setImportance] = useState<"important" | "normal">("normal");

  const [error, setError] = useState<string | null>(null);
  const [dueAt, setDueAt] = useState<number | null>(null);
  const [showPicker, setShowPicker] = useState(false);
  const [pickerMode, setPickerMode] = useState<"date" | "time">("date");
  const [tempDate, setTempDate] = useState<Date>(new Date()); //选完日期后暂存，再选时间，防止dismiss报错



  // 编辑模式：加载 todo，回填表单
  useEffect(() => {
    (async () => {
      setLoading(true);
      setNotFound(false);
      setError(null);

      if (!isEdit) {
        setLoading(false);
        return;
      }

      if (!id) {
        setNotFound(true);
        setLoading(false);
        return;
      }

      const todos = await loadTodos();
      const todo = todos.find((t) => t.id === id);

      if (!todo) {
        setNotFound(true);
        setLoading(false);
        return;
      }

      setTitle(todo.title ?? "");
      setDescription(todo.description ?? "");
      setImportance((todo.importance ?? "normal") === "important" ? "important" : "normal");
      setDueAt(todo.dueAt ?? null);
      const d = todo.dueAt != null ? new Date(todo.dueAt) : new Date();
      setTempDate(d);
      setLoading(false);
    })();
  }, [isEdit, id]);

  async function handleSubmit() {
    setError(null);

    const trimmed = title.trim();
    if (!trimmed) {
      setError("标题不能为空");
      return;
    }

    const now = Date.now();
    const todos = await loadTodos();

    if (!isEdit) {
      // 创建
      const created: Todo = {
        id: createId(),
        title: trimmed,
        description: description ?? "",
        done: false,
        dueAt: dueAt ?? null,
        importance,
        createdAt: now,
        updatedAt: now,
        completedAt: null,
      };

      await saveTodos([created, ...todos]);

      router.replace("/"); //返回首页
      return;
    }

    // 编辑
    if (!id) {
      Alert.alert("出错了", "缺少任务 ID");
      return;
    }

    const idx = todos.findIndex((t) => t.id === id);
    if (idx === -1) {
      setNotFound(true);
      return;
    }

    const old = todos[idx];
    const next: Todo = {
      ...old,
      title: trimmed,
      description: description ?? "",
      importance,
      updatedAt: now,
      dueAt: dueAt ?? null,
    };

    const nextTodos = todos.slice();
    nextTodos[idx] = next;

    await saveTodos(nextTodos);

    router.replace("/"); //返回首页
  }

  // 顶栏标题
  const headerTitle = isEdit ? "编辑任务" : "新建任务";

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: "#f5f5f4" }}>
      <Stack.Screen options={{ title: headerTitle }} />

      <View style={{ flex: 1, padding: 16 }}>
        {loading ? (
          <Text style={{ color: "#57534e" }}>加载中...</Text>
        ) : notFound ? (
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
              <Text style={{ color: "#b45309", fontWeight: "700" }}>返回列表</Text>
            </Pressable>
          </View>
        ) : (
          <View style={{ gap: 12 }}>
            {/* 标题 */}
            <View style={{ gap: 6 }}>
              <Text style={{ color: "#1c1917", fontWeight: "600" }}>标题 *</Text>
              <TextInput
                value={title}
                onChangeText={setTitle}
                placeholder="这次任务的名称是..."
                placeholderTextColor="#a8a29e"
                style={{
                  backgroundColor: "#fff",
                  borderColor: "#fcd34d", // amber-300
                  borderWidth: 1,
                  borderRadius: 12,
                  paddingHorizontal: 12,
                  paddingVertical: 10,
                  color: "#1c1917",
                }}
              />
            </View>

            {/* 描述 */}
            <View style={{ gap: 6 }}>
              <Text style={{ color: "#1c1917", fontWeight: "600" }}>描述</Text>
              <TextInput
                value={description}
                onChangeText={setDescription}
                placeholder="需要的话就备注一下任务细节吧！"
                placeholderTextColor="#a8a29e"
                multiline
                style={{
                  backgroundColor: "#fff",
                  borderColor: "#e7e5e4", // stone-200
                  borderWidth: 1,
                  borderRadius: 12,
                  paddingHorizontal: 12,
                  paddingVertical: 10,
                  minHeight: 90,
                  color: "#1c1917",
                  textAlignVertical: "top",
                }}
              />
            </View>

            {/* 重要性 */}
            <View style={{ gap: 8 }}>
              <Text style={{ color: "#1c1917", fontWeight: "600" }}>重要性</Text>

              <View style={{ flexDirection: "row", gap: 10 }}>
                <Pressable
                  onPress={() => setImportance("important")}
                  style={{
                    paddingVertical: 10,
                    paddingHorizontal: 12,
                    borderRadius: 12,
                    borderWidth: 1,
                    borderColor: importance === "important" ? "#f59e0b" : "#e7e5e4",
                    backgroundColor: importance === "important" ? "#fef3c7" : "#fff",
                  }}
                >
                  <Text style={{ color: importance === "important" ? "#b45309" : "#57534e", fontWeight: "700" }}>
                    重要
                  </Text>
                </Pressable>

                <Pressable
                  onPress={() => setImportance("normal")}
                  style={{
                    paddingVertical: 10,
                    paddingHorizontal: 12,
                    borderRadius: 12,
                    borderWidth: 1,
                    borderColor: importance === "normal" ? "#f59e0b" : "#e7e5e4",
                    backgroundColor: importance === "normal" ? "#fef3c7" : "#fff",
                  }}
                >
                  <Text style={{ color: importance === "normal" ? "#b45309" : "#57534e", fontWeight: "700" }}>
                    不重要
                  </Text>
                </Pressable>
              </View>
            </View>

            {/* 截止时间（DDL） */}
            <View style={{ gap: 8 }}>
              <Text style={{ color: "#1c1917", fontWeight: "600" }}>截止时间（可选）</Text>

              <View style={{ flexDirection: "row", gap: 10, alignItems: "center" }}>
                <Pressable
                  onPress={() => {
                    setPickerMode("date");
                    const base = dueAt != null ? new Date(dueAt) : new Date();
                    setTempDate(base);
                    setShowPicker(true);
                    }}
                  style={{
                    paddingVertical: 10,
                    paddingHorizontal: 12,
                    borderRadius: 12,
                    borderWidth: 1,
                    borderColor: "#e7e5e4", // stone-200
                    backgroundColor: "#fff",
                  }}
                >
                  <Text style={{ color: "#1c1917", fontWeight: "600" }}>
                    {dueAt == null ? "选择时间" : new Date(dueAt).toLocaleString()}
                  </Text>
                </Pressable>

                {dueAt != null ? (
                  <Pressable
                    onPress={() => setDueAt(null)}
                    style={{
                      paddingVertical: 10,
                      paddingHorizontal: 12,
                      borderRadius: 12,
                      borderWidth: 1,
                      borderColor: "#e7e5e4",
                      backgroundColor: "#fffbeb", // amber-50
                    }}
                  >
                    <Text style={{ color: "#b45309", fontWeight: "800" }}>清除</Text>
                  </Pressable>
                ) : null}
              </View>

              {showPicker ? (
                <DateTimePicker
                    value={pickerMode === "date" ? tempDate : tempDate}
                    mode={pickerMode}
                    display={Platform.OS === "ios" ? "spinner" : "default"}
                    onChange={(event, selectedDate) => {
                    // Android：取消会走 dismissed
                    if (Platform.OS !== "ios") {
                        if (event?.type === "dismissed") {
                        setShowPicker(false);
                        setPickerMode("date");
                        return;
                        }
                    }

                    if (!selectedDate) return;

                    if (pickerMode === "date") {
                        // 先选日期：只更新年月日，保留原来的时分（或默认当前时分）
                        const d = new Date(tempDate);
                        d.setFullYear(selectedDate.getFullYear(), selectedDate.getMonth(), selectedDate.getDate());
                        setTempDate(d);

                        // 下一步选时间（不关 picker）
                        setPickerMode("time");
                        if (Platform.OS === "ios") {
                        // iOS spinner 下可以继续滚动，不需要关
                        }
                    } else {
                        // 再选时间：更新时分，组合成最终 dueAt
                        const d = new Date(tempDate);
                        d.setHours(selectedDate.getHours(), selectedDate.getMinutes(), 0, 0);
                        setTempDate(d);
                        setDueAt(d.getTime());

                        // 结束
                        setShowPicker(false);
                        setPickerMode("date");
                    }
                    }}
                />
                ) : null}

            </View>


            {/* 错误提示 */}
            {error ? (
              <Text style={{ color: "#b45309", fontWeight: "700" }}>{error}</Text>
            ) : null}

            <View
            style={{
                flexDirection: "row",
                alignItems: "center",
                marginTop: 12,
            }}
            >
            {/* 提交按钮 */}
            <Pressable
                onPress={handleSubmit}
                style={{
                paddingVertical: 10,
                paddingHorizontal: 14,
                borderRadius: 14,
                backgroundColor: "#fef3c7",
                borderColor: "#f59e0b",
                borderWidth: 1,
                }}
            >
                <Text style={{ color: "#b45309", fontWeight: "800" }}>
                {isEdit ? "保存修改" : "创建"}
                </Text>
            </Pressable>
            </View>
          </View>
        )}
      </View>
    </SafeAreaView>
  );
}
