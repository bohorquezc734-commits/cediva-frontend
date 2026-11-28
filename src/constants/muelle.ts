import { VISTAS_APP } from './navegacion';

export const ESTADOS_MUELLE = {
  POR_ALISTAR: 'por_alistar',
  ALISTADA: 'alistada',
  AUDITADA_LISTA_DESPACHO: 'auditada_lista_despacho',
  DESPACHADA: 'despachada',
} as const;

export const TIPOS_EVENTO_TRAZABILIDAD_MUELLE = {
  POR_ALISTAR: 'por_alistar',
  ALISTADA: 'alistada',
  AUDITADA: 'auditada',
  DESPACHADA: 'despachada',
} as const;

export type EstadoFacturaMuelle =
  typeof ESTADOS_MUELLE[keyof typeof ESTADOS_MUELLE];

export const ETIQUETAS_ESTADO_MUELLE: Readonly<Record<EstadoFacturaMuelle, string>> = {
  [ESTADOS_MUELLE.POR_ALISTAR]: 'Por alistar',
  [ESTADOS_MUELLE.ALISTADA]: 'Alistada',
  [ESTADOS_MUELLE.AUDITADA_LISTA_DESPACHO]: 'Auditada',
  [ESTADOS_MUELLE.DESPACHADA]: 'Despachada',
};

export const CONFIGURACION_EVENTOS_TRAZABILIDAD_MUELLE: Readonly<
  Record<string, {
    readonly etiqueta: string;
    readonly color: string;
    readonly fondo: string;
    readonly icono: 'ClipboardList' | 'PackageCheck' | 'ClipboardCheck' | 'Truck';
  }>
> = {
  [TIPOS_EVENTO_TRAZABILIDAD_MUELLE.POR_ALISTAR]: {
    etiqueta: 'Por alistar / Creación',
    color: '#1d4ed8',
    fondo: '#dbeafe',
    icono: 'ClipboardList',
  },
  [TIPOS_EVENTO_TRAZABILIDAD_MUELLE.ALISTADA]: {
    etiqueta: 'Alistada (Picking)',
    color: '#0369a1',
    fondo: '#e0f2fe',
    icono: 'PackageCheck',
  },
  [TIPOS_EVENTO_TRAZABILIDAD_MUELLE.AUDITADA]: {
    etiqueta: 'Auditada en Muelle',
    color: '#a16207',
    fondo: '#fef3c7',
    icono: 'ClipboardCheck',
  },
  [TIPOS_EVENTO_TRAZABILIDAD_MUELLE.DESPACHADA]: {
    etiqueta: 'Despachada',
    color: '#15803d',
    fondo: '#dcfce7',
    icono: 'Truck',
  },
};

export const CONFIGURACION_EVENTO_TRAZABILIDAD_DESCONOCIDO = {
  color: '#475569',
  fondo: '#f1f5f9',
  icono: 'ClipboardList' as const,
};

export const ORDEN_ESTADOS_MUELLE = [
  ESTADOS_MUELLE.POR_ALISTAR,
  ESTADOS_MUELLE.ALISTADA,
  ESTADOS_MUELLE.AUDITADA_LISTA_DESPACHO,
  ESTADOS_MUELLE.DESPACHADA,
] as const satisfies readonly EstadoFacturaMuelle[];

export const CANTIDADES_MUELLE = {
  SIN_UNIDADES: 0,
} as const;

export const ESTADOS_LEGACY_MUELLE = {
  PENDIENTE: 'pendiente',
  AUDITADA: 'auditada',
} as const;

export const SECCIONES_MUELLE = {
  ALISTAMIENTO: 'alistamiento',
  VERIFICACION: VISTAS_APP.MUELLE,
} as const;

export type SeccionMuelle =
  typeof SECCIONES_MUELLE[keyof typeof SECCIONES_MUELLE];

export const FILTROS_TRAZABILIDAD_MUELLE = {
  TODAS: 'todas',
  ALISTADA: ESTADOS_MUELLE.ALISTADA,
  PENDIENTE_DESPACHO: 'pendiente_despacho',
  DESPACHADA: ESTADOS_MUELLE.DESPACHADA,
} as const;

export type FiltroTrazabilidadMuelle =
  typeof FILTROS_TRAZABILIDAD_MUELLE[keyof typeof FILTROS_TRAZABILIDAD_MUELLE];

export const MENSAJES_MUELLE = {
  ERROR_DESCONOCIDO: 'error desconocido',
  AUDITOR_PREDETERMINADO: 'Auditor',
  AUDITOR_BODEGA_PREDETERMINADO: 'Auditor Bodega',
  HORA_NO_DISPONIBLE: '--:--:--',
} as const;

