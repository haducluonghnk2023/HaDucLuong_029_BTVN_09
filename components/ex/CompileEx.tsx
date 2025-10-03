import React, { useEffect, useState } from "react";
import {
  Alert,
  FlatList,
  Modal,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";

interface User {
  id: string;
  name: string;
  phone: string;
  email: string;
}

const KEY_USER = "users";

export default function ContactApp() {
  const [data, setData] = useState<User[]>([]);
  const [modalVisible, setModalVisible] = useState(false);
  const [editingUser, setEditingUser] = useState<User | null>(null);
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");

  useEffect(() => {
    const loadData = async () => {
      try {
        const json = await AsyncStorage.getItem(KEY_USER);
        if (json) {
          setData(JSON.parse(json));
        }
      } catch (e) {
        console.error("Lỗi load dữ liệu:", e);
      }
    };
    loadData();
  }, []);

  useEffect(() => {
    const saveData = async () => {
      try {
        await AsyncStorage.setItem(KEY_USER, JSON.stringify(data));
      } catch (e) {
        console.error("Lỗi lưu dữ liệu:", e);
      }
    };
    saveData();
  }, [data]);

  const openAddForm = () => {
    setEditingUser(null);
    setName("");
    setPhone("");
    setEmail("");
    setModalVisible(true);
  };

  const openEditForm = (user: User) => {
    setEditingUser(user);
    setName(user.name);
    setPhone(user.phone);
    setEmail(user.email);
    setModalVisible(true);
  };

  const saveUser = () => {
    if (!name.trim() || !phone.trim()) {
      Alert.alert("Lỗi", "Tên và số điện thoại không được để trống!");
      return;
    }

    if (editingUser) {
      setData((prev) =>
        prev.map((u) =>
          u.id === editingUser.id ? { ...u, name, phone, email } : u
        )
      );
    } else {
      const newUser: User = {
        id: Date.now().toString(),
        name,
        phone,
        email,
      };
      setData((prev) => [...prev, newUser]);
    }

    setModalVisible(false);
  };

  const deleteUser = (id: string) => {
    const user = data.find((u) => u.id === id);
    Alert.alert(
      "Xác nhận",
      `Bạn có chắc muốn xóa ${user?.name || "liên hệ này"}?`,
      [
        { text: "Hủy" },
        {
          text: "Xóa",
          style: "destructive",
          onPress: () => {
            setData((prev) => prev.filter((u) => u.id !== id));
          },
        },
      ]
    );
  };

  const renderItem = ({ item }: { item: User }) => (
    <TouchableOpacity
      style={style.item}
      onPress={() => openEditForm(item)}
      onLongPress={() => deleteUser(item.id)}
    >
      <View>
        <Text style={style.name}>{item.name}</Text>
        <Text>{item.phone}</Text>
      </View>
    </TouchableOpacity>
  );

  return (
    <View>
      <View style={style.container}>
        <Text style={style.title}>Danh bạ</Text>
        <TouchableOpacity style={style.addBtn} onPress={openAddForm}>
          <Text style={style.addBtnText}>Thêm mới</Text>
        </TouchableOpacity>
      </View>

      <FlatList
        data={data}
        renderItem={renderItem}
        keyExtractor={(item) => item.id}
        ListEmptyComponent={
          <Text style={{ textAlign: "center" }}>Danh bạ của bạn trống</Text>
        }
      />

      <Modal visible={modalVisible} animationType="slide" transparent={true}>
        <View style={style.modalContainer}>
          <View style={style.modalContent}>
            <Text style={style.modalTitle}>
              {editingUser ? "Sửa liên hệ" : "Thêm liên hệ mới"}
            </Text>

            <TextInput
              style={style.input}
              placeholder="Tên"
              value={name}
              onChangeText={setName}
            />
            <TextInput
              style={style.input}
              placeholder="Số điện thoại"
              value={phone}
              onChangeText={setPhone}
              keyboardType="phone-pad"
            />
            <TextInput
              style={style.input}
              placeholder="Email"
              value={email}
              onChangeText={setEmail}
              keyboardType="email-address"
            />

            <View style={style.modalButtons}>
              <TouchableOpacity onPress={() => setModalVisible(false)}>
                <Text style={{ color: "red" }}>Hủy</Text>
              </TouchableOpacity>

              {editingUser && (
                <TouchableOpacity
                  onPress={() => {
                    setModalVisible(false);
                    deleteUser(editingUser.id);
                  }}
                >
                  <Text style={{ color: "orange" }}>Xóa</Text>
                </TouchableOpacity>
              )}

              <TouchableOpacity onPress={saveUser}>
                <Text style={{ color: "blue" }}>Lưu</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const style = StyleSheet.create({
  container: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    padding: 15,
    borderBottomWidth: 1,
    borderBottomColor: "#ccc",
  },
  title: {
    fontSize: 20,
    fontWeight: "bold",
  },
  addBtn: {
    backgroundColor: "#007BFF",
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 10,
  },
  addBtnText: {
    color: "white",
    fontWeight: "bold",
    fontSize: 16,
  },
  item: {
    padding: 15,
    borderBottomWidth: 1,
    borderBottomColor: "#eee",
  },
  name: {
    fontWeight: "bold",
    fontSize: 16,
  },
  modalContainer: {
    flex: 1,
    justifyContent: "center",
    backgroundColor: "rgba(0,0,0,0.3)",
  },
  modalContent: {
    margin: 20,
    backgroundColor: "white",
    borderRadius: 10,
    padding: 20,
    elevation: 5,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: "bold",
    marginBottom: 10,
  },
  input: {
    borderWidth: 1,
    borderColor: "#ccc",
    padding: 10,
    marginVertical: 5,
    borderRadius: 5,
  },
  modalButtons: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 15,
  },
});
