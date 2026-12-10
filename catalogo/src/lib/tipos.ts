/** Imagen de un producto. Solo se aceptan URLs https (ver lib/productos.ts). */
export interface ImagenPublica {
  url: string;
}

export interface VariantePublica {
  id_variante: number;
  id_producto: number;
  talle: string;
  color: string;
  color_hex: string;
  stock: number;
}

/** Producto tal como lo ve el público: sin costos ni campos internos. */
export interface ProductoPublico {
  id_producto: number;
  nombre: string;
  categoria: string;
  descripcion: string;
  material: string;
  genero: string;
  precio_venta: number;
  precio_oferta: number | null;
  imagenes: ImagenPublica[];
}

/** Lo único que se guarda en el navegador: qué variante y cuántas unidades. */
export interface ItemGuardado {
  id_variante: number;
  cantidad: number;
}

/** Línea del carrito con datos reales (precio, stock, nombre) tomados de la base de datos. */
export interface ItemCarrito extends ItemGuardado {
  id_producto: number;
  nombre: string;
  talle: string;
  color: string;
  precio: number;
  imagen: string | null;
  stock: number;
}
