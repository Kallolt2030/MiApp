// src/screens/UsersScreen.tsx
import { useFocusEffect } from "@react-navigation/native";
import { NativeStackScreenProps } from "@react-navigation/native-stack";
import { useCallback, useState } from "react";
import {
  Alert,
  FlatList,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { supabase } from "../lib/supabaseClient";
import { RootStackParamList, Usuario } from "../types/navigation";

type Props = NativeStackScreenProps<RootStackParamList, "Users"> & {
  usuarioActivo: Usuario;
};

export default function UsersScreen({ navigation, usuarioActivo }: Props) {
  const [usuarios, setUsuarios] = useState<Usuario[]>([]);
  const [busqueda, setBusqueda] = useState("");
  const [filtro, setFiltro] = useState("Todos");
  const [loading, setLoading] = useState(true);

  // Cargar usuarios desde Supabase
  const cargarUsuarios = useCallback(async () => {
    const { data, error } = await supabase
      .from("usuarios")
      .select("*")
      .order("created_at", { ascending: false });

    if (error) {
      Alert.alert("Error", error.message);
    } else {
      setUsuarios(data as Usuario[]);
    }
    setLoading(false);
  }, []);

  // Recargar cada vez que la pantalla vuelve a estar en foco
  // (por ejemplo, después de agregar o editar un usuario)
  useFocusEffect(
    useCallback(() => {
      cargarUsuarios();
    }, [cargarUsuarios]),
  );

  const activos = usuarios.filter((u) => u.estado === "Activo").length;
  const inactivos = usuarios.filter((u) => u.estado === "Inactivo").length;

  const usuariosFiltrados = usuarios.filter((u) => {
    const coincideBusqueda =
      u.nombre.toLowerCase().includes(busqueda.toLowerCase()) ||
      u.correo.toLowerCase().includes(busqueda.toLowerCase());
    const coincideFiltro = filtro === "Todos" || u.estado === filtro;
    return coincideBusqueda && coincideFiltro;
  });

  const eliminarUsuario = async (id: string) => {
    if (id === usuarioActivo.id) {
      Alert.alert(
        "Acción no permitida",
        "No puedes eliminar tu propia cuenta.",
      );
      return;
    }

    Alert.alert("Eliminar usuario", "¿Deseas eliminar este usuario?", [
      { text: "Cancelar", style: "cancel" },
      {
        text: "Eliminar",
        style: "destructive",
        onPress: async () => {
          // Borra la cuenta de Auth (y en cascada su perfil).
          // La función SQL valida que quien llama sea administrador.
          const { error } = await supabase.rpc("eliminar_usuario", {
            user_id: id,
          });

          if (error) {
            Alert.alert("Error", error.message);
          } else {
            cargarUsuarios(); // recargar lista
          }
        },
      },
    ]);
  };

  const cambiarEstado = async (usuario: Usuario) => {
    if (usuario.id === usuarioActivo.id) {
      Alert.alert(
        "Acción no permitida",
        "No puedes desactivar tu propia cuenta.",
      );
      return;
    }

    const nuevoEstado = usuario.estado === "Activo" ? "Inactivo" : "Activo";

    const { error } = await supabase
      .from("usuarios")
      .update({ estado: nuevoEstado })
      .eq("id", usuario.id);

    if (error) {
      Alert.alert("Error", error.message);
    } else {
      cargarUsuarios();
    }
  };

  const renderUsuario = ({ item }: { item: Usuario }) => (
    <View style={styles.userCard}>
      <View style={styles.userHeader}>
        <View style={styles.avatar}>
          <Text style={styles.avatarText}>
            {item.nombre.charAt(0).toUpperCase()}
          </Text>
        </View>

        <View style={styles.userInfo}>
          <Text style={styles.userName}>{item.nombre}</Text>
          <Text style={styles.userEmail}>{item.correo}</Text>
        </View>

        <View
          style={[
            styles.statusBadge,
            item.estado === "Activo"
              ? styles.activeBadge
              : styles.inactiveBadge,
          ]}
        >
          <Text
            style={[
              styles.statusText,
              item.estado === "Activo"
                ? styles.activeText
                : styles.inactiveText,
            ]}
          >
            {item.estado}
          </Text>
        </View>
      </View>

      <View style={styles.userFooter}>
        <Text style={styles.roleText}>Rol: {item.rol}</Text>

        <View style={styles.actions}>
          <TouchableOpacity
            onPress={() =>
              navigation.navigate("UserDetails", {
                usuarioId: item.id,
              })
            }
          >
            <Text style={styles.actionText}>Ver</Text>
          </TouchableOpacity>

          <TouchableOpacity
            onPress={() =>
              navigation.navigate("EditUser", {
                usuarioId: item.id,
              })
            }
          >
            <Text style={styles.editText}>Editar</Text>
          </TouchableOpacity>

          <TouchableOpacity onPress={() => cambiarEstado(item)}>
            <Text style={styles.statusAction}>
              {item.estado === "Activo" ? "Desactivar" : "Activar"}
            </Text>
          </TouchableOpacity>

          <TouchableOpacity onPress={() => eliminarUsuario(item.id)}>
            <Text style={styles.deleteText}>Eliminar</Text>
          </TouchableOpacity>
        </View>
      </View>
    </View>
  );

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()}>
          <Text style={styles.backButton}>‹ Volver</Text>
        </TouchableOpacity>

        <Text style={styles.title}>Gestión de usuarios</Text>
        <Text style={styles.subtitle}>
          Administra las cuentas de tu aplicación
        </Text>
      </View>

      <View style={styles.statsContainer}>
        <View style={styles.statCard}>
          <Text style={styles.statNumber}>{usuarios.length}</Text>
          <Text style={styles.statLabel}>Total</Text>
        </View>

        <View style={styles.statCard}>
          <Text style={[styles.statNumber, { color: "#16A36A" }]}>
            {activos}
          </Text>
          <Text style={styles.statLabel}>Activos</Text>
        </View>

        <View style={styles.statCard}>
          <Text style={[styles.statNumber, { color: "#DC5555" }]}>
            {inactivos}
          </Text>
          <Text style={styles.statLabel}>Inactivos</Text>
        </View>
      </View>

      <TextInput
        style={styles.searchInput}
        placeholder="Buscar por nombre o correo..."
        placeholderTextColor="#999"
        value={busqueda}
        onChangeText={setBusqueda}
      />

      <View style={styles.filters}>
        {["Todos", "Activo", "Inactivo"].map((opcion) => (
          <TouchableOpacity
            key={opcion}
            style={[
              styles.filterButton,
              filtro === opcion && styles.selectedFilter,
            ]}
            onPress={() => setFiltro(opcion)}
          >
            <Text
              style={[
                styles.filterText,
                filtro === opcion && styles.selectedFilterText,
              ]}
            >
              {opcion}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      <View style={styles.listHeader}>
        <Text style={styles.listTitle}>Usuarios registrados</Text>

        <Text style={styles.counter}>
          {usuariosFiltrados.length} resultados
        </Text>
      </View>

      <FlatList
        data={usuariosFiltrados}
        keyExtractor={(item) => item.id}
        renderItem={renderUsuario}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={
          <Text style={styles.emptyText}>No se encontraron usuarios.</Text>
        }
      />

      <TouchableOpacity
        style={styles.addButton}
        onPress={() => navigation.navigate("AddUser")}
      >
        <Text style={styles.addButtonText}>+ Agregar usuario</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F4F6FA",
    paddingHorizontal: 20,
    paddingTop: 45,
  },
  header: {
    marginBottom: 20,
  },
  backButton: {
    color: "#2457A7",
    fontSize: 15,
    marginBottom: 15,
    fontWeight: "600",
  },
  title: {
    fontSize: 25,
    fontWeight: "bold",
    color: "#202A3A",
  },
  subtitle: {
    color: "#777",
    marginTop: 6,
    fontSize: 13,
  },
  statsContainer: {
    flexDirection: "row",
    gap: 10,
    marginBottom: 18,
  },
  statCard: {
    flex: 1,
    backgroundColor: "#FFFFFF",
    paddingVertical: 15,
    borderRadius: 12,
    alignItems: "center",
  },
  statNumber: {
    fontSize: 24,
    fontWeight: "bold",
    color: "#2457A7",
  },
  statLabel: {
    fontSize: 12,
    color: "#777",
    marginTop: 5,
  },
  searchInput: {
    backgroundColor: "#FFFFFF",
    borderRadius: 12,
    padding: 15,
    fontSize: 14,
    marginBottom: 15,
    color: "#202A3A",
  },
  filters: {
    flexDirection: "row",
    gap: 10,
    marginBottom: 20,
  },
  filterButton: {
    paddingVertical: 9,
    paddingHorizontal: 18,
    backgroundColor: "#FFFFFF",
    borderRadius: 20,
  },
  selectedFilter: {
    backgroundColor: "#2457A7",
  },
  filterText: {
    color: "#666",
    fontSize: 12,
    fontWeight: "600",
  },
  selectedFilterText: {
    color: "#FFFFFF",
  },
  listHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 12,
  },
  listTitle: {
    fontSize: 17,
    fontWeight: "bold",
    color: "#202A3A",
  },
  counter: {
    fontSize: 11,
    color: "#777",
  },
  listContent: {
    paddingBottom: 15,
    flexGrow: 1,
  },
  userCard: {
    backgroundColor: "#FFFFFF",
    borderRadius: 14,
    padding: 15,
    marginBottom: 12,
  },
  userHeader: {
    flexDirection: "row",
    alignItems: "center",
  },
  avatar: {
    width: 42,
    height: 42,
    borderRadius: 21,
    backgroundColor: "#E4EDFC",
    justifyContent: "center",
    alignItems: "center",
    marginRight: 12,
  },
  avatarText: {
    color: "#2457A7",
    fontSize: 19,
    fontWeight: "bold",
  },
  userInfo: {
    flex: 1,
  },
  userName: {
    color: "#202A3A",
    fontSize: 14,
    fontWeight: "bold",
  },
  userEmail: {
    color: "#888",
    fontSize: 11,
    marginTop: 4,
  },
  statusBadge: {
    paddingVertical: 5,
    paddingHorizontal: 9,
    borderRadius: 20,
  },
  activeBadge: {
    backgroundColor: "#DDF7E9",
  },
  inactiveBadge: {
    backgroundColor: "#FCE4E4",
  },
  statusText: {
    fontSize: 10,
    fontWeight: "bold",
  },
  activeText: {
    color: "#16834F",
  },
  inactiveText: {
    color: "#C33F3F",
  },
  userFooter: {
    borderTopWidth: 1,
    borderTopColor: "#EEEEEE",
    marginTop: 14,
    paddingTop: 12,
  },
  roleText: {
    color: "#777",
    fontSize: 12,
    marginBottom: 12,
  },
  actions: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: 15,
  },
  actionText: {
    color: "#2457A7",
    fontSize: 12,
    fontWeight: "bold",
  },
  editText: {
    color: "#D28B22",
    fontSize: 12,
    fontWeight: "bold",
  },
  statusAction: {
    color: "#16834F",
    fontSize: 12,
    fontWeight: "bold",
  },
  deleteText: {
    color: "#DC5555",
    fontSize: 12,
    fontWeight: "bold",
  },
  emptyText: {
    textAlign: "center",
    color: "#888",
    marginTop: 30,
  },
  addButton: {
    backgroundColor: "#2457A7",
    padding: 16,
    borderRadius: 12,
    alignItems: "center",
    marginBottom: 20,
    marginTop: 10,
  },
  addButtonText: {
    color: "#FFFFFF",
    fontSize: 15,
    fontWeight: "bold",
  },
});
