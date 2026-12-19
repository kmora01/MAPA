// Configuración pública del proyecto Firebase "MAPA Decoded".
// Estas claves web de Firebase son públicas por diseño: la seguridad la dan las reglas de Firestore (firestore.rules).
export const firebaseConfig = {
  apiKey: 'AIzaSyC_pX3w-MHDaRmaH0bx22oXVeP6ySNt6Ko',
  authDomain: 'mapa-decoded.firebaseapp.com',
  projectId: 'mapa-decoded',
  databaseURL: 'https://mapa-decoded-default-rtdb.firebaseio.com',
  storageBucket: 'mapa-decoded.firebasestorage.app',
  messagingSenderId: '866156301787',
  appId: '1:866156301787:web:6943daab521934daf96bfe'
};

// Usuario maestro (presentador). Solo esta cuenta puede mover diapositivas y abrir votaciones.
export const ADMIN_USER = 'kevinmb01';
export const USER_DOMAIN = 'mapa-decoded.app'; // usuario → usuario@mapa-decoded.app (correo interno, no se envía nada)
