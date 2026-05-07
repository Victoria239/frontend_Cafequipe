export type Category = "Materia Prima" | "Insumo" | "Producto Terminado";
export type ABC = "A" | "B" | "C";
export type StockStatus = "ok" | "low" | "critical" | "expiring";

export interface Product {
  sku: string;
  name: string;
  category: Category;
  subcategory: string;
  warehouse: string;
  location: string;
  stock: number;
  unit: string;
  min: number;
  reorder: number;
  abc: ABC;
  lot: string;
  expiry: string; // ISO
  updated: string;
}

export const WAREHOUSES = [
  { id: "B12", name: "Bodega 12", purpose: "Producto terminado e insumos", responsible: "Jefe de Bodega", capacity: 82 },
  { id: "B4", name: "Bodega 4", purpose: "Materia prima", responsible: "Jefe de Producción", capacity: 64 },
  { id: "B3", name: "Bodega 3", purpose: "Insumos operativos", responsible: "Operarios", capacity: 47 },
];

export const PRODUCTS: Product[] = [
  { sku: "MP-LEC-001", name: "Leche entera fresca", category: "Materia Prima", subcategory: "Lácteo", warehouse: "B4", location: "R3-P2-N1", stock: 1820, unit: "L", min: 1500, reorder: 2000, abc: "A", lot: "L-2605-1", expiry: "2026-05-22", updated: "2026-05-07" },
  { sku: "MP-AZU-001", name: "Azúcar refinada", category: "Materia Prima", subcategory: "Endulzante", warehouse: "B4", location: "R1-P1-N2", stock: 640, unit: "Kg", min: 500, reorder: 800, abc: "A", lot: "L-2604-9", expiry: "2027-04-15", updated: "2026-05-06" },
  { sku: "MP-MAC-001", name: "Macadamia tostada", category: "Materia Prima", subcategory: "Fruto seco", warehouse: "B4", location: "R2-P1-N3", stock: 38, unit: "Kg", min: 50, reorder: 90, abc: "B", lot: "L-2603-2", expiry: "2026-09-10", updated: "2026-05-05" },
  { sku: "MP-COC-001", name: "Coco deshidratado", category: "Materia Prima", subcategory: "Fruto", warehouse: "B4", location: "R2-P2-N1", stock: 92, unit: "Kg", min: 60, reorder: 120, abc: "B", lot: "L-2604-3", expiry: "2026-08-01", updated: "2026-05-04" },
  { sku: "MP-CAF-001", name: "Café disuelto premium", category: "Materia Prima", subcategory: "Saborizante", warehouse: "B4", location: "R1-P3-N1", stock: 24, unit: "Kg", min: 30, reorder: 60, abc: "A", lot: "L-2604-7", expiry: "2026-11-20", updated: "2026-05-07" },
  { sku: "MP-GLU-001", name: "Glucosa", category: "Materia Prima", subcategory: "Endulzante", warehouse: "B4", location: "R1-P2-N1", stock: 410, unit: "Kg", min: 300, reorder: 500, abc: "A", lot: "L-2602-1", expiry: "2026-12-05", updated: "2026-05-03" },
  { sku: "MP-LAC-001", name: "Lactasa", category: "Materia Prima", subcategory: "Enzima", warehouse: "B4", location: "R3-P1-N2", stock: 12, unit: "Kg", min: 15, reorder: 30, abc: "B", lot: "L-2604-5", expiry: "2026-06-12", updated: "2026-05-02" },
  { sku: "IN-ENV-250", name: "Envase 250g vidrio", category: "Insumo", subcategory: "Envase", warehouse: "B3", location: "R4-P1-N1", stock: 5200, unit: "Und", min: 3000, reorder: 6000, abc: "A", lot: "L-2605-3", expiry: "2030-01-01", updated: "2026-05-07" },
  { sku: "IN-TAP-250", name: "Tapa metálica 250g", category: "Insumo", subcategory: "Tapa", warehouse: "B3", location: "R4-P2-N1", stock: 4800, unit: "Und", min: 3000, reorder: 6000, abc: "A", lot: "L-2604-8", expiry: "2030-01-01", updated: "2026-05-06" },
  { sku: "IN-DOY-170", name: "Bolsa Doy Pack 170g", category: "Insumo", subcategory: "Empaque", warehouse: "B3", location: "R5-P1-N2", stock: 1200, unit: "Und", min: 1500, reorder: 3000, abc: "B", lot: "L-2603-9", expiry: "2030-01-01", updated: "2026-05-05" },
  { sku: "IN-EST-125", name: "Estuche 125g impreso", category: "Insumo", subcategory: "Empaque", warehouse: "B3", location: "R5-P2-N1", stock: 920, unit: "Und", min: 1000, reorder: 2500, abc: "B", lot: "L-2604-2", expiry: "2030-01-01", updated: "2026-05-04" },
  { sku: "PT-ARQ-250", name: "Arequipe Tradicional 250g", category: "Producto Terminado", subcategory: "Arequipe", warehouse: "B12", location: "R1-P1-N1", stock: 1840, unit: "Und", min: 800, reorder: 1500, abc: "A", lot: "L-2605-A1", expiry: "2026-11-15", updated: "2026-05-07" },
  { sku: "PT-ARQ-125", name: "Arequipe Café 125g", category: "Producto Terminado", subcategory: "Arequipe", warehouse: "B12", location: "R1-P2-N1", stock: 720, unit: "Und", min: 500, reorder: 1000, abc: "A", lot: "L-2605-C1", expiry: "2026-10-30", updated: "2026-05-07" },
  { sku: "PT-ARQ-MAC", name: "Arequipe Macadamia 170g", category: "Producto Terminado", subcategory: "Arequipe", warehouse: "B12", location: "R1-P3-N2", stock: 240, unit: "Und", min: 300, reorder: 600, abc: "B", lot: "L-2604-M1", expiry: "2026-06-20", updated: "2026-05-06" },
  { sku: "PT-CUY-050", name: "Cuyabritos 50g", category: "Producto Terminado", subcategory: "Cuyabritos", warehouse: "B12", location: "R2-P1-N1", stock: 5200, unit: "Und", min: 2000, reorder: 4000, abc: "A", lot: "L-2605-Q1", expiry: "2026-09-01", updated: "2026-05-07" },
  { sku: "PT-ARQ-COC", name: "Arequipe Coco 250g", category: "Producto Terminado", subcategory: "Arequipe", warehouse: "B12", location: "R2-P2-N1", stock: 96, unit: "Und", min: 150, reorder: 400, abc: "C", lot: "L-2603-K1", expiry: "2026-05-28", updated: "2026-05-02" },
];

export function statusOf(p: Product): StockStatus {
  const days = (new Date(p.expiry).getTime() - Date.now()) / 86400000;
  if (days < 30) return "expiring";
  if (p.stock <= p.min * 0.6) return "critical";
  if (p.stock <= p.min) return "low";
  return "ok";
}

export const MOVEMENTS = [
  { id: "M-2058", date: "2026-05-07 09:14", type: "Entrada", product: "Leche entera fresca", warehouse: "B4", qty: 480, unit: "L", user: "Andrés Rojas" },
  { id: "M-2057", date: "2026-05-07 08:42", type: "Salida", product: "Arequipe Tradicional 250g", warehouse: "B12", qty: 120, unit: "Und", user: "Jorge Pérez" },
  { id: "M-2056", date: "2026-05-06 17:20", type: "Traslado", product: "Envase 250g vidrio", warehouse: "B3 → B12", qty: 600, unit: "Und", user: "Andrés Rojas" },
  { id: "M-2055", date: "2026-05-06 14:05", type: "Entrada", product: "Azúcar refinada", warehouse: "B4", qty: 200, unit: "Kg", user: "Luisa Méndez" },
  { id: "M-2054", date: "2026-05-06 11:30", type: "Ajuste", product: "Lactasa", warehouse: "B4", qty: -2, unit: "Kg", user: "Andrés Rojas" },
  { id: "M-2053", date: "2026-05-05 16:48", type: "Salida", product: "Cuyabritos 50g", warehouse: "B12", qty: 800, unit: "Und", user: "Jorge Pérez" },
];

export const REQUESTS = [
  { id: "SOL-118", date: "2026-05-07", product: "Envase 250g vidrio", qty: 800, unit: "Und", from: "B3", to: "Producción", requester: "Luisa Méndez", status: "Pendiente" },
  { id: "SOL-117", date: "2026-05-07", product: "Azúcar refinada", qty: 50, unit: "Kg", from: "B4", to: "Producción", requester: "Luisa Méndez", status: "Aprobado" },
  { id: "SOL-116", date: "2026-05-06", product: "Tapa metálica 250g", qty: 600, unit: "Und", from: "B3", to: "Producción", requester: "Jorge Pérez", status: "En proceso" },
  { id: "SOL-115", date: "2026-05-06", product: "Bolsa Doy Pack 170g", qty: 400, unit: "Und", from: "B3", to: "Producción", requester: "Jorge Pérez", status: "Entregado" },
  { id: "SOL-114", date: "2026-05-05", product: "Glucosa", qty: 80, unit: "Kg", from: "B4", to: "Producción", requester: "Luisa Méndez", status: "Rechazado" },
];

export const PRODUCTION_ORDERS = [
  { id: "OP-2410", product: "Arequipe Tradicional 250g", planned: 1500, done: 1200, status: "En proceso", date: "2026-05-07" },
  { id: "OP-2409", product: "Cuyabritos 50g", planned: 5000, done: 5000, status: "Completada", date: "2026-05-06" },
  { id: "OP-2408", product: "Arequipe Café 125g", planned: 800, done: 0, status: "Planificada", date: "2026-05-08" },
  { id: "OP-2407", product: "Arequipe Macadamia 170g", planned: 600, done: 540, status: "En proceso", date: "2026-05-07" },
];
