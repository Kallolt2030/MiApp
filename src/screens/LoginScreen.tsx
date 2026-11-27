// src/screens/LoginScreen.tsx
import { NativeStackScreenProps } from "@react-navigation/native-stack";
import { useState } from "react";
import {
  Alert,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { supabase } from "../lib/supabaseClient";
import { RootStackParamList } from "../types/navigation";

type Props = NativeStackScreenProps<RootStackParamList, "Login">;

export default function LoginScreen({ navigation }: Props) {
  const [correo, setCorreo] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  const iniciarSesion = async () => {
    if (!correo.trim() || !password.trim()) {
      Alert.alert("Campos incompletos", "Completa todos los campos.");
      return;
    }

    setLoading(true);
    const { error } = await supabase.auth.signInWithPassword({
      email: correo.trim().toLowerCase(),
      password: password,
    });
    setLoading(false);

    if (error) {
      let mensaje = error.message;
      if (error.message === "Invalid login credentials") {
        mensaje = "Correo o contraseña incorrectos.";
      } else if (error.message === "Email not confirmed") {
        mensaje = "Debes confirmar tu correo antes de iniciar sesión.";
      }
      Alert.alert("Acceso denegado", mensaje);
    }

    // Si todo sale bien, App.tsx detecta la sesión, valida que la cuenta
    // esté activa y cambia de pantalla automáticamente.
  };

  return (
    <View style={styles.container}>
      <Text style={styles.logo}>MiApp</Text>
      <Text style={styles.title}>Bienvenido</Text>
      <Text style={styles.subtitle}>Inicia sesión en tu cuenta</Text>

      <Text style={styles.label}>Correo electrónico</Text>
      <TextInput
        style={styles.input}
        placeholder="correo@ejemplo.com"
        placeholderTextColor="#999"
        keyboardType="email-address"
        autoCapitalize="none"
        value={correo}
        onChangeText={setCorreo}
      />

      <Text style={styles.label}>Contraseña</Text>
      <TextInput
        style={styles.input}
        placeholder="Ingresa tu contraseña"
        placeholderTextColor="#999"
        secureTextEntry
        value={password}
        onChangeText={setPassword}
      />

      <TouchableOpacity
        style={styles.button}
        onPress={iniciarSesion}
        disabled={loading}
      >
        <Text style={styles.buttonText}>
          {loading ? "Cargando..." : "Iniciar sesión"}
        </Text>
      </TouchableOpacity>

      <TouchableOpacity onPress={() => navigation.navigate("Register")}>
        <Text style={styles.link}>¿No tienes cuenta? Regístrate</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: "center",
    padding: 25,
    backgroundColor: "#F4F6FA",
  },
  logo: {
    fontSize: 22,
    fontWeight: "bold",
    color: "#2457A7",
    textAlign: "center",
    marginBottom: 25,
  },
  title: {
    fontSize: 32,
    fontWeight: "bold",
    textAlign: "center",
    color: "#2457A7",
  },
  subtitle: {
    textAlign: "center",
    marginBottom: 30,
    marginTop: 8,
    color: "#666",
  },
  label: {
    color: "#333",
    fontWeight: "600",
    marginBottom: 8,
  },
  input: {
    backgroundColor: "#fff",
    padding: 15,
    borderRadius: 10,
    marginBottom: 18,
    borderWidth: 1,
    borderColor: "#ddd",
    color: "#202A3A",
  },
  button: {
    backgroundColor: "#2457A7",
    padding: 16,
    borderRadius: 10,
    alignItems: "center",
    marginTop: 10,
  },
  buttonText: {
    color: "#fff",
    fontWeight: "bold",
  },
  link: {
    textAlign: "center",
    marginTop: 25,
    color: "#2457A7",
  },
});
