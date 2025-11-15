export interface Mesa {
  id: number;
  salonId: number; // Para saber a qué salón pertenece
  nombre: string;
  estado: 'disponible' | 'ocupada' | 'mantenimiento';
  pedidosActivos?: number; // Opcional
  meseroAsignado?: string; // Opcional
}
