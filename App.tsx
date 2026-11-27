// App.tsx
import { NavigationContainer } from "@react-navigation/native";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { useEffect, useState } from "react";
import { ActivityIndicator, Alert, View } from "react-native";

import AddUserScreen from "./src/screens/AddUserScreen";
import EditUserScreen from "./src/screens/EditUserScreen";
import HomeScreen from "./src/screens/HomeScreen";
import LoginScreen from "./src/screens/LoginScreen";
import RegisterScreen from "./src/screens/RegisterScreen";
import UserDetailsScreen from "./src/screens/UserDetailsScreen";
import UsersScreen from "./src/screens/UsersScreen";

import { supabase } from "./src/lib/supabaseClient";
import { RootStackParamList, Usuario } from "./src/types/navigation";

const Stack = createNativeStackNavigator<RootStackParamList>();

export default function App() {
  const [usuarioActivo, setUsuarioActivo] = useState<Usuario | null>(null);
  const [loading, setLoading] = useState(true);

  // Carga el perfil y valida que la cuenta esté activa.
  // Si no lo está, se cierra la sesión antes de mostrar la app.
  const cargarPerfil = async (userId: string) => {
    const { data, error } = await supabase
      .from("usuarios")
      .select("*")
      .eq("id", userId)
      .single();

    if (error || !data) {
      // PGRST116 = no existe la fila del perfil
      if (error?.code === "PGRST116") {
        await supabase.auth.signOut();
        Alert.alert("Error", "No se encontró el perfil de esta cuenta.");
      } else {
        Alert.alert("Error", error?.message ?? "No se pudo cargar tu perfil.");
      }
      setUsuarioActivo(null);
      return;
    }

    if (data.estado !== "Activo") {
      await supabase.auth.signOut();
      setUsuarioActivo(null);
      Alert.alert(
        "Cuenta desactivada",
        "Tu cuenta se encuentra inactiva. Contacta al administrador.",
      );
      return;
    }

    setUsuarioActivo(data as Usuario);
  };

  useEffect(() => {
    let montado = true;

    // Sesión guardada al abrir la app
    supabase.auth.getSession().then(async ({ data: { session } }) => {
      if (session) await cargarPerfil(session.user.id);
      if (montado) setLoading(false);
    });

    // Cambios posteriores (login / logout).
    // IMPORTANTE: no hacer await de llamadas a supabase directamente dentro
    // de este callback (puede causar un deadlock); por eso el setTimeout.
    const { data: authListener } = supabase.auth.onAuthStateChange(
      (event, session) => {
        if (event === "SIGNED_IN" && session) {
          setTimeout(() => {
            cargarPerfil(session.user.id);
          }, 0);
        } else if (event === "SIGNED_OUT") {
          setUsuarioActivo(null);
        }
      },
    );

    return () => {
      montado = false;
      authListener.subscription.unsubscribe();
    };
  }, []);

  if (loading) {
    return (
      <View
        style={{
          flex: 1,
          justifyContent: "center",
          alignItems: "center",
          backgroundColor: "#F4F6FA",
        }}
      >
        <ActivityIndicator size="large" color="#2457A7" />
      </View>
    );
  }

  return (
    <NavigationContainer>
      <Stack.Navigator screenOptions={{ headerShown: false }}>
        {!usuarioActivo ? (
          <>
            <Stack.Screen name="Login" component={LoginScreen} />
            <Stack.Screen name="Register" component={RegisterScreen} />
          </>
        ) : (
          <>
            <Stack.Screen name="Home">
              {(props) => (
                <HomeScreen
                  {...props}
                  usuario={usuarioActivo}
                  cerrarSesion={async () => {
                    await supabase.auth.signOut();
                    setUsuarioActivo(null);
                  }}
                />
              )}
            </Stack.Screen>

            <Stack.Screen name="Users">
              {(props) => (
                <UsersScreen {...props} usuarioActivo={usuarioActivo} />
              )}
            </Stack.Screen>
            <Stack.Screen name="AddUser" component={AddUserScreen} />
            <Stack.Screen name="UserDetails" component={UserDetailsScreen} />
            <Stack.Screen name="EditUser" component={EditUserScreen} />
          </>
        )}
      </Stack.Navigator>
    </NavigationContainer>
  );
}
