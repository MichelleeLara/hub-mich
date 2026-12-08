// Keystatic: panel para que el dueño de un negocio edite su sitio sin tocar código.
// Hoy solo cubre la demo "Clínica Vecina" (/demo-veterinaria-cms/) y guarda en modo local:
// el panel vive en /keystatic y solo existe con `npm run dev` (ver astro.config.mjs).
// Cada sección es un singleton que se guarda como YAML en src/data/demo-veterinaria/.
import { config, fields, singleton } from '@keystatic/core';
import { createElement as h } from 'react';

const CARPETA = 'src/data/demo-veterinaria';
const IMG = { directory: 'public/demo-veterinaria-cms/img', publicPath: '/demo-veterinaria-cms/img/' };

const hora = (label: string, defaultValue: string) =>
  fields.text({
    label,
    defaultValue,
    description: 'Formato 24 h. La hora de cierre debe ser después de la de apertura (no se aceptan turnos que pasen la medianoche).',
    validation: { isRequired: true, pattern: { regex: /^([01]?\d|2[0-3]):[0-5]\d$/, message: 'Escribe la hora en formato 24 h, por ejemplo 9:00 o 20:30' } },
  });

const dia = (label: string, abre: string, cierra: string) =>
  fields.object(
    {
      abierto: fields.checkbox({ label: 'Abrimos este día', defaultValue: true }),
      abre: hora('Abre', abre),
      cierra: hora('Cierra', cierra),
    },
    { label, layout: [4, 4, 4] },
  );

// Logo de la clínica (mismo dibujo que .logo-marca en la página): cuadro azul con una puerta blanca.
const Logo = () =>
  h('svg', { width: 24, height: 24, viewBox: '0 0 28 28', 'aria-hidden': true },
    h('path', { fill: '#3f4fe0', d: 'M9 0H19A9 9 0 0 1 28 9V19A9 9 0 0 1 19 28H3A3 3 0 0 1 0 25V9A9 9 0 0 1 9 0Z' }),
    h('path', { fill: '#fff', d: 'M7 16A7 7 0 0 1 21 16V20A2 2 0 0 1 19 22H9A2 2 0 0 1 7 20Z' }),
  );

// Botón "Preview" de cada sección: abre la página justo en la parte que se está editando.
const PAGINA = '/demo-veterinaria-cms/';

const precio = (label = 'Precio desde (MXN)') => fields.integer({ label, validation: { isRequired: true, min: 0 } });

export default config({
  storage: { kind: 'local' },
  locale: 'es-ES',
  ui: {
    brand: { name: 'Clínica Vecina', mark: Logo },
    navigation: {
      'Lo que más cambia': ['aviso', 'horario', 'servicios'],
      'Tu negocio': ['negocio', 'equipo'],
      'Confianza': ['preguntas', 'resenas'],
    },
  },
  singletons: {
    aviso: singleton({
      label: 'Aviso en la portada',
      path: `${CARPETA}/aviso`,
      previewUrl: `${PAGINA}`,
      format: { data: 'yaml' },
      schema: {
        mostrar: fields.checkbox({ label: 'Mostrar el aviso', description: 'Una franja arriba de todo el sitio. Apágala cuando ya no aplique.', defaultValue: false }),
        texto: fields.text({ label: 'Texto del aviso', description: 'Corto y claro. Ej.: "El 25 de diciembre solo atendemos urgencias."', validation: { length: { max: 140 } } }),
      },
    }),

    horario: singleton({
      label: 'Horario',
      path: `${CARPETA}/horario`,
      previewUrl: `${PAGINA}#horarios`,
      format: { data: 'yaml' },
      schema: {
        lunes: dia('Lunes', '9:00', '20:00'),
        martes: dia('Martes', '9:00', '20:00'),
        miercoles: dia('Miércoles', '9:00', '20:00'),
        jueves: dia('Jueves', '9:00', '20:00'),
        viernes: dia('Viernes', '9:00', '20:00'),
        sabado: dia('Sábado', '9:00', '20:00'),
        domingo: dia('Domingo', '10:00', '14:00'),
        urgenciasHasta: hora('Urgencias hasta', '22:00'),
      },
    }),

    servicios: singleton({
      label: 'Servicios y precios',
      path: `${CARPETA}/servicios`,
      previewUrl: `${PAGINA}#servicios`,
      format: { data: 'yaml' },
      schema: {
        lista: fields.array(
          fields.object({
            nombre: fields.text({ label: 'Nombre', validation: { isRequired: true } }),
            nombreCorto: fields.text({ label: 'Nombre corto (opcional)', description: 'Solo para el primer servicio: es el que sale en la portada. Ej.: "Consulta".' }),
            descripcion: fields.text({ label: 'Descripción', multiline: true, validation: { length: { max: 120 } } }),
            precio: precio(),
            etiqueta: fields.text({ label: 'Etiqueta (opcional)', description: 'Ej.: "Más pedido". Déjala vacía si no aplica.' }),
            icono: fields.select({
              label: 'Ícono',
              defaultValue: 'huella',
              options: [
                { label: 'Estetoscopio (consulta)', value: 'consulta' },
                { label: 'Jeringa (vacunas)', value: 'vacunas' },
                { label: 'Alerta (urgencias)', value: 'urgencias' },
                { label: 'Gota con cruz (cirugía)', value: 'cirugia' },
                { label: 'Diente (dental)', value: 'dental' },
                { label: 'Tijeras (estética)', value: 'estetica' },
                { label: 'Huella (otro)', value: 'huella' },
              ],
            }),
            urgente: fields.checkbox({ label: 'Resaltar como urgencia', description: 'Pinta la tarjeta en azul oscuro.' }),
          }, { layout: [6, 6, 12, 4, 4, 4, 12] }),
          {
            label: 'Servicios',
            description: 'Arrastra para cambiar el orden. El primero aparece también en la portada.',
            itemLabel: (p) => [p.fields.nombre.value || 'Servicio nuevo', `$${p.fields.precio.value ?? '—'}`, p.fields.etiqueta.value].filter(Boolean).join(' · '),
            validation: { length: { min: 1 } },
          },
        ),
        nota: fields.text({ label: 'Nota bajo los precios', description: 'Aclara qué incluye el precio o cuándo puede cambiar.', multiline: true }),
        cinta: fields.array(fields.text({ label: 'Frase' }), {
          label: 'Frases de la cinta en movimiento',
          description: 'Frases muy cortas: lo que te distingue.',
          itemLabel: (p) => p.value || 'Frase nueva',
        }),
      },
    }),

    negocio: singleton({
      label: 'Contacto y ubicación',
      path: `${CARPETA}/negocio`,
      previewUrl: `${PAGINA}#contacto`,
      format: { data: 'yaml' },
      schema: {
        nombre: fields.text({ label: 'Nombre del negocio', description: 'Sale en el encabezado, el pie de página y la pestaña del navegador.', validation: { isRequired: true } }),
        telefono: fields.text({ label: 'Teléfono (10 dígitos)', validation: { isRequired: true, pattern: { regex: /^\d{10}$/, message: 'Solo los 10 dígitos, sin espacios' } } }),
        whatsapp: fields.text({ label: 'WhatsApp (10 dígitos)', description: 'Si lo dejas vacío, el botón abre WhatsApp sin un número elegido.', validation: { pattern: { regex: /^(\d{10})?$/, message: 'Solo los 10 dígitos, sin espacios' } } }),
        mensajeWhatsapp: fields.text({ label: 'Mensaje que se escribe solo en WhatsApp', description: 'El cliente lo ve ya escrito al abrir el chat; solo pulsa enviar.', defaultValue: 'Hola, quiero agendar una consulta' }),
        calle: fields.text({ label: 'Calle y número', validation: { isRequired: true } }),
        colonia: fields.text({ label: 'Colonia', validation: { isRequired: true } }),
        alcaldia: fields.text({ label: 'Alcaldía y ciudad', validation: { isRequired: true } }),
        comoLlegar: fields.text({ label: 'Cómo llegar (una frase)', description: 'Una referencia fácil. Ej.: "A media cuadra del metro, frente al parque".', multiline: true }),
      },
    }),

    equipo: singleton({
      label: 'Equipo',
      path: `${CARPETA}/equipo`,
      previewUrl: `${PAGINA}#equipo`,
      format: { data: 'yaml' },
      schema: {
        anios: fields.integer({ label: 'Años en la colonia', description: 'Las tres cifras salen juntas en la sección del equipo.', validation: { min: 0 } }),
        mascotas: fields.integer({ label: 'Mascotas atendidas', validation: { min: 0 } }),
        vuelven: fields.integer({ label: 'Porcentaje que vuelve', validation: { min: 0, max: 100 } }),
        personas: fields.array(
          fields.object({
            nombre: fields.text({ label: 'Nombre completo', validation: { isRequired: true } }),
            nombreCorto: fields.text({ label: 'Nombre corto', description: 'Como te dicen los clientes. Sale en la portada: "Te atienden Ana y Pablo".' }),
            especialidad: fields.text({ label: 'Especialidad' }),
            anios: fields.integer({ label: 'Años de experiencia', validation: { min: 0 } }),
            frase: fields.text({ label: 'Frase', multiline: true, validation: { length: { max: 140 } } }),
            foto: fields.image({ label: 'Foto vertical', ...IMG }),
            cara: fields.image({ label: 'Foto de la cara (cuadrada, para la portada)', ...IMG }),
            alt: fields.text({ label: 'Describe la foto', description: 'Para personas que usan lector de pantalla. Ej.: "La Dra. Ana revisa a un perro".' }),
          }, { layout: [6, 6, 8, 4, 12, 6, 6, 12] }),
          {
            label: 'Personas',
            itemLabel: (p) => [p.fields.nombre.value || 'Persona nueva', p.fields.especialidad.value].filter(Boolean).join(' · '),
          },
        ),
        residente: fields.object(
          {
            mostrar: fields.checkbox({ label: 'Mostrar la mascota de la clínica', defaultValue: true }),
            nombre: fields.text({ label: 'Nombre' }),
            texto: fields.text({ label: 'Texto', multiline: true }),
            foto: fields.image({ label: 'Foto', ...IMG }),
            alt: fields.text({ label: 'Describe la foto' }),
          },
          { label: 'Mascota residente', description: 'La mascota que vive en la clínica: a los clientes les encanta.', layout: [12, 12, 12, 6, 6] },
        ),
      },
    }),

    preguntas: singleton({
      label: 'Preguntas frecuentes',
      path: `${CARPETA}/preguntas`,
      previewUrl: `${PAGINA}#preguntas`,
      format: { data: 'yaml' },
      schema: {
        lista: fields.array(
          fields.object({
            pregunta: fields.text({ label: 'Pregunta', validation: { isRequired: true } }),
            respuesta: fields.text({ label: 'Respuesta', multiline: true, validation: { isRequired: true } }),
          }),
          { label: 'Preguntas', itemLabel: (p) => p.fields.pregunta.value || 'Pregunta nueva' },
        ),
      },
    }),

    resenas: singleton({
      label: 'Reseñas',
      path: `${CARPETA}/resenas`,
      previewUrl: `${PAGINA}#resenas`,
      format: { data: 'yaml' },
      schema: {
        calificacion: fields.number({ label: 'Calificación en Google', description: 'Cópiala tal cual de tu ficha de Google, por ejemplo 4.8.', step: 0.1, validation: { min: 1, max: 5 } }),
        total: fields.integer({ label: 'Número de reseñas en Google', validation: { min: 0 } }),
        lista: fields.array(
          fields.object({
            nombre: fields.text({ label: 'Nombre', description: 'Nombre y la inicial del apellido. Ej.: "Laura M."', validation: { isRequired: true } }),
            mascota: fields.text({ label: 'Quién es', description: 'Ej.: "Dueña de Canela"' }),
            texto: fields.text({ label: 'Reseña', multiline: true, validation: { isRequired: true, length: { max: 220 } } }),
          }, { layout: [6, 6, 12] }),
          { label: 'Reseñas destacadas', description: 'Copia reseñas reales de Google, con permiso de quien las escribió.', itemLabel: (p) => [p.fields.nombre.value || 'Reseña nueva', p.fields.mascota.value].filter(Boolean).join(' · ') },
        ),
      },
    }),
  },
});
