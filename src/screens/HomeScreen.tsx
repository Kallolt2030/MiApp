// src/screens/HomeScreen.tsx
import {
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";

import { NativeStackScreenProps } from "@react-navigation/native-stack";
import { RootStackParamList, Usuario } from "../types/navigation";

type Props = NativeStackScreenProps<RootStackParamList, "Home"> & {
  usuario: Usuario;
  cerrarSesion: () => void;
};

export default function HomeScreen({
  navigation,
  usuario,
  cerrarSesion,
}: Props) {
  return (
    <ScrollView contentContainerStyle={styles.container}>
      <View style={styles.header}>
        <Text style={styles.greeting}>BIENVENIDO</Text>
        <Text style={styles.title}>¡Hola, {usuario.nombre}!</Text>
        <Text style={styles.subtitle}>Panel de administración de MiApp</Text>
      </View>

      <View style={styles.profile}>
        <Text style={styles.profileTitle}>Mi perfil</Text>
        <Text style={styles.label}>Nombre</Text>
        <Text style={styles.value}>{usuario.nombre}</Text>

        <Text style={styles.label}>Correo electrónico</Text>
        <Text style={styles.value}>{usuario.correo}</Text>

        <Text style={styles.label}>Rol</Text>
        <Text style={styles.value}>{usuario.rol}</Text>
      </View>

      {usuario.rol === "Administrador" && (
        <>
          <Text style={styles.sectionTitle}>Administración</Text>

          <TouchableOpacity
            style={styles.menuButton}
            onPress={() => navigation.navigate("Users")}
          >
            <Text style={styles.menuIcon}>👥</Text>
            <View style={styles.menuContent}>
              <Text style={styles.menuTitle}>Gestión de usuarios</Text>
              <Text style={styles.menuSubtitle}>
                Consultar, registrar y administrar usuarios
              </Text>
            </View>
            <Text style={styles.arrow}>›</Text>
          </TouchableOpacity>
        </>
      )}

      <TouchableOpacity style={styles.logoutButton} onPress={cerrarSesion}>
        <Text style={styles.logoutText}>Cerrar sesión</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flexGrow: 1,
    padding: 25,
    backgroundColor: "#F4F6FA",
  },
  header: {
    marginTop: 35,
    marginBottom: 30,
  },
  greeting: {
    color: "#2457A7",
    fontWeight: "bold",
    fontSize: 13,
    letterSpacing: 2,
  },
  title: {
    fontSize: 28,
    fontWeight: "bold",
    color: "#202A3A",
    marginTop: 8,
  },
  subtitle: {
    color: "#777",
    marginTop: 8,
  },
  profile: {
    backgroundColor: "#FFFFFF",
    padding: 20,
    borderRadius: 15,
    marginBottom: 30,
  },
  profileTitle: {
    fontSize: 18,
    fontWeight: "bold",
    color: "#2457A7",
    marginBottom: 15,
  },
  label: {
    color: "#888",
    fontSize: 12,
    marginTop: 10,
  },
  value: {
    color: "#263445",
    fontSize: 15,
    fontWeight: "600",
    marginTop: 4,
  },
  sectionTitle: {
    fontSize: 19,
    fontWeight: "bold",
    color: "#202A3A",
    marginBottom: 15,
  },
  menuButton: {
    backgroundColor: "#FFFFFF",
    borderRadius: 15,
    padding: 18,
    flexDirection: "row",
    alignItems: "center",
  },
  menuIcon: {
    fontSize: 30,
    marginRight: 15,
  },
  menuContent: {
    flex: 1,
  },
  menuTitle: {
    fontSize: 16,
    fontWeight: "bold",
    color: "#2457A7",
  },
  menuSubtitle: {
    fontSize: 12,
    color: "#777",
    marginTop: 5,
  },
  arrow: {
    fontSize: 28,
    color: "#2457A7",
  },
  logoutButton: {
    backgroundColor: "#2457A7",
    padding: 16,
    borderRadius: 12,
    alignItems: "center",
    marginTop: 30,
  },
  logoutText: {
    color: "#FFFFFF",
    fontWeight: "bold",
    fontSize: 15,
  },
});
