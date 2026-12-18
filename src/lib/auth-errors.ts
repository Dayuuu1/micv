/**
 * Mensajes para el formulario de acceso cuando se envía sin JavaScript:
 * la API redirige con ?error=<código> y la página muestra el texto.
 * Solo se muestran códigos conocidos, nunca texto arbitrario de la URL.
 */
const MESSAGES: Record<string, string> = {
  credenciales: "Correo o contraseña incorrectos",
  faltan: "Escribe un correo válido y tu contraseña.",
  datos: "Revisa los datos: tu nombre, un correo válido y una contraseña de al menos 8 caracteres.",
  existe: "Ya existe una cuenta con ese correo",
  intentos: "Demasiados intentos. Espera unos minutos e inténtalo de nuevo.",
  origen: "No se pudo verificar el origen de la petición. Recarga la página e inténtalo de nuevo.",
};

export type AuthErrorCode = keyof typeof MESSAGES;

export function authErrorMessage(code: unknown): string | null {
  return typeof code === "string" && Object.hasOwn(MESSAGES, code) ? MESSAGES[code] : null;
}
