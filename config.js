// Configuración de la Liga IBF.
// 1) Pega aquí el bloque firebaseConfig que te da Firebase (Configuración del proyecto > Tus apps).
//    Mientras esté vacío, la página funciona en "modo vista previa" con datos de ejemplo.
// 2) LIDERES: huella (SHA-256) del correo del líder, para no publicar el correo. Solo esos correos ven el panel de Líder.
//    Quién puede dar puntos de verdad lo deciden las reglas de Firestore (firestore.rules).
export const firebaseConfig = {
  apiKey: "AIzaSyC2JpvL_GNKsTQ0fAMXLooyDEGM2NDoOkE",
  authDomain: "liga-de-jovenes.firebaseapp.com",
  projectId: "liga-de-jovenes",
  storageBucket: "liga-de-jovenes.firebasestorage.app",
  messagingSenderId: "585948281258",
  appId: "1:585948281258:web:6132936fc5118e9dce53d3"
};
/* Ejemplo:
export const firebaseConfig = {
  apiKey: "...",
  authDomain: "liga-jovenes.firebaseapp.com",
  projectId: "liga-jovenes",
  storageBucket: "liga-jovenes.firebasestorage.app",
  messagingSenderId: "...",
  appId: "..."
};
*/
export const LIDERES = ["52649752edd1350b42cb834ccc0c925c1c6be23e75f476f949df43ea144a494a"];
