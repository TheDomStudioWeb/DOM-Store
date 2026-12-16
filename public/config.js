// Datos de la app web de Firebase (Consola → Configuración del proyecto → Tus apps → Web).
// Mientras esté vacío, la tienda funciona con el catálogo de apps.json y sin cuentas ni calificaciones.
export const firebaseConfig = {
  apiKey: "",
  authDomain: "dom-store-45b4d.firebaseapp.com",
  projectId: "dom-store-45b4d",
  appId: ""
};
// Cuentas que pueden entrar al panel (tienen que coincidir con firestore.rules).
export const ADMINS = ["thedomstudioweb@gmail.com", "solocorel5@gmail.com"];
export const CUPO_REGISTRO = 50;
