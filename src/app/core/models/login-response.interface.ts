export interface LoginResponse {
  // El PDF decía 'SUCCESS', pero la API devuelve '1'
  tipo: '1' | string;
  data: {
    user_id: string;
    user_name: string;
    user_rol: string; // El PDF decía "USUARIO_ADMIN", pero devuelve "1"

    // ¡CAMBIO CLAVE! El token es un string simple
    token: string;

    // ¡CAMBIO CLAVE! La API puede devolver null
    store_id: number | null;

    // (Omitimos los otros campos por ahora)
  };
  mensajes: string[];
}
