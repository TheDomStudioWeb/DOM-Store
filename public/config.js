// Datos de la app web de Firebase (Consola → Configuración del proyecto → Tus apps → Web).
// Mientras esté vacío, la tienda funciona con el catálogo de apps.json y sin cuentas ni calificaciones.
export const firebaseConfig = {
  apiKey: "AIzaSyA5kPdx7Dk4d6VkE6SmmKv1itxzlWzdDVg",
  authDomain: "dom-store-45b4d.firebaseapp.com",
  projectId: "dom-store-45b4d",
  storageBucket: "dom-store-45b4d.firebasestorage.app",
  messagingSenderId: "622203184864",
  appId: "1:622203184864:web:afb01d085d25b6a6e49285"
};
// Cuentas que pueden entrar al panel (tienen que coincidir con firestore.rules).
export const ADMINS = ["solocorel5@gmail.com"];
export const CUPO_REGISTRO = 50;
// Dirección de la ciudad (web oficial): cada ficha enlaza a su edificio con #<id>. Vacía, no se muestra «Ver su edificio».
export const CIUDAD = 'https://thedomstudioweb.github.io/';
