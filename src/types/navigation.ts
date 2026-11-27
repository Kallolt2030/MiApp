// src/types/navigation.ts
export type RolUsuario = "Administrador" | "Usuario";
export type EstadoUsuario = "Activo" | "Inactivo";

export type Usuario = {
  id: string;
  nombre: string;
  correo: string;
  rol: RolUsuario;
  estado: EstadoUsuario;
  created_at?: string;
};

export type RootStackParamList = {
  Login: undefined;
  Register: undefined;
  Home: undefined;
  Users: undefined;
  AddUser: undefined;
  UserDetails: { usuarioId: string };
  EditUser: { usuarioId: string };
};
