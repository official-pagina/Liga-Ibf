// Configuración de la Liga IBF.
// 1) Pega aquí el bloque firebaseConfig que te da Firebase (Configuración del proyecto > Tus apps).
//    Mientras esté vacío, la página funciona en "modo vista previa" con datos de ejemplo.
// 2) LIDERES: huella (SHA-256) del correo del administrador, para no publicar el correo. Va el mismo correo en esAdmin() de firestore.rules.
//    A los demás líderes los pone y los quita él desde la app (se guardan en Firestore, colección lideres).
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
// CON_MODO: huella del correo que puede activar el "modo líder" en su cuenta normal. Va el mismo correo en conModo() de firestore.rules.
export const CON_MODO = ["52649752edd1350b42cb834ccc0c925c1c6be23e75f476f949df43ea144a494a"];
export const LIDERES = ["b6b5133bc8bdc0192950b17b848da804fab39ad87b78824790574ce86ead88ec"];
