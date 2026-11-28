import { useEffect, useState } from 'react';
import {
  ClipboardCheck,
  ClipboardList,
  PackageCheck,
  Truck,
  X,
} from 'lucide-react';
import {
  CONFIGURACION_EVENTOS_TRAZABILIDAD_MUELLE,
  CONFIGURACION_EVENTO_TRAZABILIDAD_DESCONOCIDO,
  ETIQUETAS_ESTADO_MUELLE,
} from '../../constants/muelle';
import { ETIQUETAS_ROL_USUARIO, ROLES_USUARIO } from '../../constants/roles';
import { api, extraerMensajeError } from '../../services/api';
import type { EventoTrazabilidadDto, OrdenFacturaMuelle } from '../../types/cediva';

interface ModalTrazabilidadOrdenProps {
  readonly factura: OrdenFacturaMuelle;
  readonly onCerrar: () => void;
}

const ICONOS_EVENTO = {
  ClipboardList,
  PackageCheck,
  ClipboardCheck,
  Truck,
} as const;

const FORMATEADOR_FECHA = new Intl.DateTimeFormat('es-CO', {
  timeZone: 'America/Bogota',
  day: '2-digit',
  month: '2-digit',
  year: 'numeric',
  hour: 'numeric',
  minute: '2-digit',
});

const ETIQUETAS_ROL_POR_CODIGO: Readonly<Record<string, string>> = {
  [ROLES_USUARIO.AUXILIAR_LOGISTICO.toLowerCase()]:
    ETIQUETAS_ROL_USUARIO[ROLES_USUARIO.AUXILIAR_LOGISTICO],
  [ROLES_USUARIO.AUDITOR_BODEGA.toLowerCase()]:
    ETIQUETAS_ROL_USUARIO[ROLES_USUARIO.AUDITOR_BODEGA],
  [ROLES_USUARIO.SUPERVISOR.toLowerCase()]:
    ETIQUETAS_ROL_USUARIO[ROLES_USUARIO.SUPERVISOR],
  [ROLES_USUARIO.ADMINISTRADOR.toLowerCase()]:
    ETIQUETAS_ROL_USUARIO[ROLES_USUARIO.ADMINISTRADOR],
};

function agregarZonaUtcSiAusente(fechaHora: string): string {
  return /(?:[zZ]|[+-]\d{2}:\d{2})$/.test(fechaHora)
    ? fechaHora
    : `${fechaHora}Z`;
}

function formatearFecha(fechaHora: string): string {
  const fecha = new Date(agregarZonaUtcSiAusente(fechaHora));
  return Number.isNaN(fecha.getTime())
    ? 'Fecha no disponible'
    : `${FORMATEADOR_FECHA.format(fecha)} (hora Colombia)`;
}

function formatearRol(rol: string | null | undefined): string {
  if (!rol?.trim()) return 'Rol no disponible';

  const codigoRol = rol.trim().replace(/[\s_-]/g, '').toLowerCase();
  const etiqueta = ETIQUETAS_ROL_POR_CODIGO[codigoRol];
  if (etiqueta) return etiqueta;

  return rol
    .trim()
    .replace(/[_-]+/g, ' ')
    .toLowerCase()
    .replace(/\b\p{L}/gu, (letra) => letra.toUpperCase());
}

function etiquetaEvento(tipoEvento: string): string {
  return CONFIGURACION_EVENTOS_TRAZABILIDAD_MUELLE[tipoEvento]?.etiqueta
    ?? tipoEvento.replace(/[_-]+/g, ' ');
}

export function ModalTrazabilidadOrden({
  factura,
  onCerrar,
}: ModalTrazabilidadOrdenProps) {
  const [eventos, setEventos] = useState<readonly EventoTrazabilidadDto[]>([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const controller = new AbortController();

    const cargarEventos = async () => {
      setCargando(true);
      setError(null);
      try {
        const respuesta = await api.get<EventoTrazabilidadDto[]>(
          `/MuelleControlador/${factura.id}/trazabilidad`,
          { signal: controller.signal }
        );
        if (!controller.signal.aborted) setEventos(respuesta.data);
      } catch (err) {
        if (!controller.signal.aborted) {
          setEventos([]);
          setError(extraerMensajeError(err, 'No se pudo cargar la bitácora.'));
        }
      } finally {
        if (!controller.signal.aborted) setCargando(false);
      }
    };

    void cargarEventos();
    return () => controller.abort();
  }, [factura.id]);

  useEffect(() => {
    const cerrarConEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onCerrar();
    };
    window.addEventListener('keydown', cerrarConEscape);
    return () => window.removeEventListener('keydown', cerrarConEscape);
  }, [onCerrar]);

  return (
    <div
      className="modal-overlay"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onCerrar();
      }}
    >
      <section
        className="modal-content modal-trazabilidad"
        role="dialog"
        aria-modal="true"
        aria-labelledby="modal-trazabilidad-titulo"
      >
        <header className="modal-trazabilidad-header">
          <div>
            <p className="modal-trazabilidad-eyebrow">Bitácora inmutable</p>
            <h2 id="modal-trazabilidad-titulo">
              Factura {factura.numeroFactura}
            </h2>
            <p className="modal-trazabilidad-subtitle">
              Cliente: <strong>{factura.clienteNombre}</strong>
            </p>
            <span className="modal-trazabilidad-estado">
              {ETIQUETAS_ESTADO_MUELLE[factura.estado]}
            </span>
          </div>
          <button
            type="button"
            className="modal-trazabilidad-cerrar"
            aria-label="Cerrar bitácora"
            onClick={onCerrar}
          >
            <X size={20} />
          </button>
        </header>

        <div className="modal-trazabilidad-contenido" aria-live="polite">
          {cargando ? (
            <p className="modal-trazabilidad-mensaje">Cargando bitácora...</p>
          ) : error ? (
            <p className="modal-trazabilidad-mensaje modal-trazabilidad-error" role="alert">
              {error}
            </p>
          ) : eventos.length === 0 ? (
            <p className="modal-trazabilidad-mensaje">
              No hay eventos registrados para esta factura.
            </p>
          ) : (
            <ol className="timeline-eventos">
              {eventos.map((evento) => {
                const configuracion =
                  CONFIGURACION_EVENTOS_TRAZABILIDAD_MUELLE[evento.tipoEvento];
                const apariencia =
                  configuracion ?? CONFIGURACION_EVENTO_TRAZABILIDAD_DESCONOCIDO;
                const Icono = ICONOS_EVENTO[apariencia.icono];

                return (
                  <li className="timeline-evento" key={evento.id}>
                    <span
                      className="timeline-evento-icono"
                      style={{
                        color: apariencia.color,
                        backgroundColor: apariencia.fondo,
                      }}
                    >
                      <Icono size={17} />
                    </span>
                    <div className="timeline-evento-contenido">
                      <div className="timeline-evento-titulo">
                        <span
                          className="timeline-evento-badge"
                          style={{
                            color: apariencia.color,
                            backgroundColor: apariencia.fondo,
                          }}
                        >
                          {configuracion?.etiqueta ?? etiquetaEvento(evento.tipoEvento)}
                        </span>
                      </div>
                      <p className="timeline-evento-usuario">
                        {evento.usuarioNombre || 'Usuario no disponible'}
                        <span> · {formatearRol(evento.usuarioRol)}</span>
                      </p>
                      <time
                        className="timeline-evento-fecha"
                        dateTime={agregarZonaUtcSiAusente(evento.fechaHora)}
                      >
                        {formatearFecha(evento.fechaHora)}
                      </time>
                      {evento.detalle && (
                        <p className="timeline-evento-detalle">
                          {evento.detalle.replace(/\.{2,}(\s*)$/, '.$1')}
                        </p>
                      )}
                    </div>
                  </li>
                );
              })}
            </ol>
          )}
        </div>

        <footer className="modal-trazabilidad-footer">
          <button type="button" className="btn-primary" onClick={onCerrar}>
            Cerrar
          </button>
        </footer>
      </section>
    </div>
  );
}
