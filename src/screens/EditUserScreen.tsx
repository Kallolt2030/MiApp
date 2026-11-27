// src/screens/EditUserScreen.tsx
import { NativeStackScreenProps } from "@react-navigation/native-stack";
import { useEffect, useState } from "react";
import {
  Alert,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import { supabase } from "../lib/supabaseClient";
import {
  EstadoUsuario,
  RolUsuario,
  RootStackParamList,
  Usuario,
} from "../types/navigation";

type Props = NativeStackScreenProps<RootStackParamList, "EditUser">;

export default function EditUserScreen({ navigation, route }: Props) {
  const [usuario, setUsuario] = useState<Usuario | null>(null);
  const [nombre, setNombre] = useState("");
  const [correo, setCorreo] = useState("");
  const [rol, setRol] = useState<RolUsuario>("Usuario");
  const [estado, setEstado] = useState<EstadoUsuario>("Activo");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const cargarUsuario = async () => {
      const { data, error } = await supabase
        .from("usuarios")
        .select("*")
        .eq("id", route.params.usuarioId)
        .single();

      if (!error && data) {
        const u = data as Usuario;
        setUsuario(u);
        setNombre(u.nombre);
        setCorreo(u.correo);
        setRol(u.rol);
        setEstado(u.estado);
      }
      setLoading(false);
    };

    cargarUsuario();
  }, [route.params.usuarioId]);

  const guardarCambios = async () => {
    if (!usuario) return;

    if (!nombre.trim()) {
      Alert.alert("Campos incompletos", "El nombre no puede estar vacío.");
      return;
    }

    // Evitar que un administrador se quite el acceso a sí mismo
    const { data: sesion } = await supabase.auth.getSession();
    if (
      sesion.session?.user.id === usuario.id &&
      (rol !== "Administrador" || estado !== "Activo")
    ) {
      Alert.alert(
        "Acción no permitida",
        "No puedes quitarte tu propio rol de administrador ni desactivar tu cuenta.",
      );
      return;
    }

    // El correo no se actualiza: se administra desde Supabase Auth.
    const { data, error } = await supabase
      .from("usuarios")
      .update({
        nombre: nombre.trim(),
        rol,
        estado,
      })
      .eq("id", usuario.id)
      .select("id");

    if (error) {
      Alert.alert("Error", error.message);
      return;
    }

    // Si RLS bloquea el cambio, Supabase no devuelve error: devuelve 0 filas.
    if (!data?.length) {
      Alert.alert(
        "Sin permisos",
        "No se pudo guardar. Verifica que tengas rol de administrador.",
      );
      return;
    }

    Alert.alert(
      "Cambios guardados",
      "La información se actualizó correctamente.",
      [{ text: "Aceptar", onPress: () => navigation.goBack() }],
    );
  };

  // Opcional: enviar correo para que el usuario restablezca su contraseña.
  // El usuario recibirá un enlace por email; NO cambia la contraseña aquí directamente.
  const enviarResetPassword = async () => {
    if (!usuario) return;
    const { error } = await supabase.auth.resetPasswordForEmail(usuario.correo);
    if (error) {
      Alert.alert("Error", error.message);
    } else {
      Alert.alert(
        "Correo enviado",
        `Se envió un enlace a ${usuario.correo} para restablecer la contraseña.`,
      );
    }
  };

  if (loading) return null;
  if (!usuario) {
    return (
      <View style={styles.container}>
        <Text style={styles.title}>Usuario no encontrado</Text>
      </View>
    );
  }

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
      keyboardShouldPersistTaps="handled"
    >
      <TouchableOpacity onPress={() => navigation.goBack()}>
        <Text style={styles.back}>‹ Volver</Text>
      </TouchableOpacity>

      <Text style={styles.title}>Editar usuario</Text>
      <Text style={styles.subtitle}>Modifica la información de la cuenta.</Text>

      <View style={styles.form}>
        <Text style={styles.label}>Nombre completo</Text>
        <TextInput
          style={styles.input}
          value={nombre}
          onChangeText={setNombre}
        />

        {/* Correo: readonly para no desincronizar con auth.users */}
        <Text style={styles.label}>Correo electrónico</Text>
        <TextInput
          style={[styles.input, styles.inputReadonly]}
          value={correo}
          editable={false}
          selectTextOnFocus={false}
        />
        <Text style={styles.helper}>
          El correo no se puede cambiar desde aquí (se administra con Supabase
          Auth).
        </Text>

        {/* Botón opcional para restablecer contraseña vía email */}
        <TouchableOpacity
          style={styles.resetButton}
          onPress={enviarResetPassword}
        >
          <Text style={styles.resetText}>
            Enviar enlace de restablecimiento
          </Text>
        </TouchableOpacity>

        <Text style={styles.label}>Rol</Text>
        <View style={styles.options}>
          {(["Usuario", "Administrador"] as RolUsuario[]).map((opcion) => (
            <TouchableOpacity
              key={opcion}
              style={[styles.option, rol === opcion && styles.selected]}
              onPress={() => setRol(opcion)}
            >
              <Text
                style={[
                  styles.optionText,
                  rol === opcion && styles.selectedText,
                ]}
              >
                {opcion}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        <Text style={styles.label}>Estado de la cuenta</Text>
        <View style={styles.options}>
          {(["Activo", "Inactivo"] as EstadoUsuario[]).map((opcion) => (
            <TouchableOpacity
              key={opcion}
              style={[styles.option, estado === opcion && styles.selected]}
              onPress={() => setEstado(opcion)}
            >
              <Text
                style={[
                  styles.optionText,
                  estado === opcion && styles.selectedText,
                ]}
              >
                {opcion}
              </Text>
            </TouchableOpacity>
          ))}
        </View>

        <TouchableOpacity style={styles.saveButton} onPress={guardarCambios}>
          <Text style={styles.saveText}>Guardar cambios</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.cancelButton}
          onPress={() => navigation.goBack()}
        >
          <Text style={styles.cancelText}>Cancelar</Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F4F6FA",
  },
  content: {
    padding: 22,
    paddingTop: 45,
    paddingBottom: 35,
  },
  back: {
    color: "#2457A7",
    fontSize: 15,
    fontWeight: "600",
    marginBottom: 25,
  },
  title: {
    fontSize: 26,
    fontWeight: "bold",
    color: "#202A3A",
  },
  subtitle: {
    color: "#777",
    marginTop: 7,
    marginBottom: 25,
  },
  form: {
    backgroundColor: "#FFFFFF",
    padding: 20,
    borderRadius: 15,
  },
  label: {
    color: "#333",
    fontWeight: "bold",
    fontSize: 13,
    marginTop: 16,
    marginBottom: 9,
  },
  input: {
    backgroundColor: "#F4F6FA",
    padding: 14,
    borderRadius: 10,
    color: "#202A3A",
  },
  inputReadonly: {
    opacity: 0.65,
  },
  helper: {
    color: "#888",
    fontSize: 11,
    marginTop: 6,
  },
  resetButton: {
    marginTop: 14,
    paddingVertical: 12,
    borderRadius: 10,
    backgroundColor: "#EAF1FB",
    alignItems: "center",
  },
  resetText: {
    color: "#2457A7",
    fontWeight: "700",
    fontSize: 12,
  },
  options: {
    flexDirection: "row",
    gap: 10,
  },
  option: {
    flex: 1,
    backgroundColor: "#F4F6FA",
    padding: 13,
    borderRadius: 10,
    alignItems: "center",
  },
  selected: {
    backgroundColor: "#2457A7",
  },
  optionText: {
    color: "#555",
    fontSize: 12,
    fontWeight: "600",
  },
  selectedText: {
    color: "#FFFFFF",
  },
  saveButton: {
    backgroundColor: "#2457A7",
    padding: 16,
    borderRadius: 10,
    alignItems: "center",
    marginTop: 28,
  },
  saveText: {
    color: "#FFFFFF",
    fontWeight: "bold",
  },
  cancelButton: {
    padding: 15,
    alignItems: "center",
  },
  cancelText: {
    color: "#777",
    fontWeight: "600",
  },
});
