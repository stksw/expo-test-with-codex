import { useState, useEffect, useCallback } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  FlatList,
  StyleSheet,
  Alert,
} from "react-native";
import * as SQLite from "expo-sqlite";

interface Todo {
  id: number;
  title: string;
  completed: number;
}

export default function TodoScreen() {
  const [db, setDb] = useState<SQLite.SQLiteDatabase | null>(null);
  const [todos, setTodos] = useState<Todo[]>([]);
  const [inputText, setInputText] = useState("");

  // データベース初期化
  useEffect(() => {
    const initDb = async () => {
      const database = await SQLite.openDatabaseAsync("todos.db");
      await database.execAsync(`
        CREATE TABLE IF NOT EXISTS todos (
          id INTEGER PRIMARY KEY AUTOINCREMENT,
          title TEXT NOT NULL,
          completed INTEGER DEFAULT 0
        );
      `);
      setDb(database);
    };
    initDb();
  }, []);

  // Todoリスト取得
  const loadTodos = useCallback(async () => {
    if (!db) return;
    const result = await db.getAllAsync<Todo>("SELECT * FROM todos ORDER BY id DESC");
    setTodos(result);
  }, [db]);

  useEffect(() => {
    loadTodos();
  }, [loadTodos]);

  // Todo追加
  const addTodo = async () => {
    if (!db || !inputText.trim()) return;
    await db.runAsync("INSERT INTO todos (title) VALUES (?)", inputText.trim());
    setInputText("");
    loadTodos();
  };

  // Todo完了/未完了切替
  const toggleTodo = async (id: number, currentStatus: number) => {
    if (!db) return;
    await db.runAsync(
      "UPDATE todos SET completed = ? WHERE id = ?",
      currentStatus ? 0 : 1,
      id
    );
    loadTodos();
  };

  // Todo削除
  const deleteTodo = async (id: number) => {
    if (!db) return;
    Alert.alert("削除確認", "このTodoを削除しますか？", [
      { text: "キャンセル", style: "cancel" },
      {
        text: "削除",
        style: "destructive",
        onPress: async () => {
          await db.runAsync("DELETE FROM todos WHERE id = ?", id);
          loadTodos();
        },
      },
    ]);
  };

  const renderItem = ({ item }: { item: Todo }) => (
    <View style={styles.todoItem}>
      <TouchableOpacity
        style={styles.todoContent}
        onPress={() => toggleTodo(item.id, item.completed)}
      >
        <View style={[styles.checkbox, item.completed && styles.checked]}>
          {item.completed ? <Text style={styles.checkmark}>✓</Text> : null}
        </View>
        <Text style={[styles.todoText, item.completed && styles.completedText]}>
          {item.title}
        </Text>
      </TouchableOpacity>
      <TouchableOpacity
        style={styles.deleteButton}
        onPress={() => deleteTodo(item.id)}
      >
        <Text style={styles.deleteButtonText}>削除</Text>
      </TouchableOpacity>
    </View>
  );

  return (
    <View style={styles.container}>
      <View style={styles.inputContainer}>
        <TextInput
          style={styles.input}
          value={inputText}
          onChangeText={setInputText}
          placeholder="新しいTodoを入力..."
          onSubmitEditing={addTodo}
        />
        <TouchableOpacity style={styles.addButton} onPress={addTodo}>
          <Text style={styles.addButtonText}>追加</Text>
        </TouchableOpacity>
      </View>

      <FlatList
        data={todos}
        renderItem={renderItem}
        keyExtractor={(item) => item.id.toString()}
        style={styles.list}
        ListEmptyComponent={
          <Text style={styles.emptyText}>Todoがありません</Text>
        }
      />

      <View style={styles.statsContainer}>
        <Text style={styles.statsText}>
          合計: {todos.length}件 / 完了: {todos.filter((t) => t.completed).length}件
        </Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#f5f5f5",
    padding: 16,
  },
  inputContainer: {
    flexDirection: "row",
    marginBottom: 16,
  },
  input: {
    flex: 1,
    backgroundColor: "#fff",
    borderRadius: 8,
    paddingHorizontal: 16,
    paddingVertical: 12,
    fontSize: 16,
    borderWidth: 1,
    borderColor: "#ddd",
  },
  addButton: {
    backgroundColor: "#007AFF",
    borderRadius: 8,
    paddingHorizontal: 20,
    marginLeft: 8,
    justifyContent: "center",
  },
  addButtonText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "600",
  },
  list: {
    flex: 1,
  },
  todoItem: {
    flexDirection: "row",
    backgroundColor: "#fff",
    borderRadius: 8,
    padding: 16,
    marginBottom: 8,
    alignItems: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  todoContent: {
    flex: 1,
    flexDirection: "row",
    alignItems: "center",
  },
  checkbox: {
    width: 24,
    height: 24,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: "#007AFF",
    marginRight: 12,
    justifyContent: "center",
    alignItems: "center",
  },
  checked: {
    backgroundColor: "#007AFF",
  },
  checkmark: {
    color: "#fff",
    fontSize: 14,
    fontWeight: "bold",
  },
  todoText: {
    fontSize: 16,
    color: "#333",
    flex: 1,
  },
  completedText: {
    textDecorationLine: "line-through",
    color: "#999",
  },
  deleteButton: {
    backgroundColor: "#FF3B30",
    borderRadius: 6,
    paddingHorizontal: 12,
    paddingVertical: 6,
  },
  deleteButtonText: {
    color: "#fff",
    fontSize: 14,
  },
  emptyText: {
    textAlign: "center",
    color: "#999",
    marginTop: 32,
    fontSize: 16,
  },
  statsContainer: {
    paddingVertical: 12,
    borderTopWidth: 1,
    borderTopColor: "#ddd",
  },
  statsText: {
    textAlign: "center",
    color: "#666",
    fontSize: 14,
  },
});
