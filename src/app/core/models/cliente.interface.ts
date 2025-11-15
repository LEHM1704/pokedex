export interface Cliente {
  id: number;
  nombres: string;
  apellidos: string;
  documento: string; // DNI o RUC
  telefono: string;
  email: string;
  activo: boolean;
}
