// Ayuda del juego: iconos, indicaciones de cada pestaña y ejemplos de lo que se puede escribir.
const I = {
  vida: '<path d="M4 11 12 4l8 7v8a1 1 0 0 1-1 1h-4v-6H9v6H5a1 1 0 0 1-1-1z"/>', mapa: '<path d="M12 21s-7-6.2-7-11.5a7 7 0 0 1 14 0C19 14.800 12 21 12 21z"/><circle cx="12" cy="9.500" r="2.500"/>', dinero: '<circle cx="12" cy="12" r="8.500"/><path d="M15 8.800a4 4 0 1 0 0 6.400M7.500 11h5M7.500 13.300h4.500"/>', cv: '<rect x="5" y="3.500" width="14" height="17" rx="2"/><circle cx="12" cy="9" r="2.200"/><path d="M8.500 16c.6-2 6.400-2 7 0"/>', gente: '<circle cx="9" cy="9" r="3.200"/><path d="M3.500 19c.4-5.600 10.600-5.600 11 0M15.500 6.200a3 3 0 0 1 0 5.600M17.500 14.600c2 .6 3 2.200 3.100 4.400"/>',
  salud: '<path d="M12 20S4 15 4 9.300A4.300 4.300 0 0 1 12 7a4.300 4.300 0 0 1 8 2.300C20 15 12 20 12 20z"/>', animo: '<circle cx="12" cy="12" r="8.500"/><path d="M8.300 14c1.600 2.600 5.800 2.600 7.400 0M9 9.500v.6M15 9.500v.6"/>', fama: '<path d="m12 3.800 2.500 5.200 5.700.8-4.100 4 1 5.700-5.100-2.700-5.100 2.700 1-5.700-4.100-4 5.700-.8z"/>', libre: '<circle cx="12" cy="12" r="8.500"/><path d="M12 7v5.200l3.300 2"/>',
  lapiz: '<path d="m5 19 1-4L16.500 4.500l3 3L9 18z"/>', hoja: '<rect x="4" y="5" width="16" height="15" rx="2"/><path d="M4 10h16M8.500 3v4M15.500 3v4"/>', carta: '<rect x="3.500" y="5.500" width="17" height="13" rx="2"/><path d="m4 7 8 6 8-6"/>', meta: '<circle cx="12" cy="12" r="8.500"/><circle cx="12" cy="12" r="4"/>', tienda: '<path d="M4.500 10v9.500h15V10M3 9.500 5 4.500h14l2 5c-1 2-3.500 2-4.500 0-1 2-3.500 2-4.500 0-1 2-3.500 2-4.500 0-1 2-3.500 2-4.500 0z"/>', camion: '<path d="M3 6.500h11v10H3zM14 10h4l3 3.500v3h-7z"/><circle cx="7.500" cy="17.500" r="1.800"/><circle cx="17" cy="17.500" r="1.800"/>', subir: '<path d="M4 18 10 12l3.500 3.500L20 8M15 8h5v5"/>', enviar: '<path d="M4 12 20 4.500 15 20l-3.500-6z"/>', trofeo: '<path d="M8 4h8v6a4 4 0 0 1-8 0zM8 5.500H4.500c0 3 1.500 4.500 3.500 4.500M16 5.500h3.500c0 3-1.500 4.500-3.500 4.500M12 14v3.500M8.500 20h7"/>', casa: '<path d="M4 11 12 4l8 7v9H4z"/>',
};
export const ico = n => `<svg class="ico" viewBox="0 0 24 24" aria-hidden="true">${I[n] || ''}</svg>`;

// [título, frase, lista de [icono, qué, explicación]]
export const GUIA = {
  vida: ['Esta es tu vida', 'Aquí decides qué haces y ves lo que te pasa.', [
    ['lapiz', 'Escribe lo que quieras hacer', 'En la caja de abajo, con tus palabras. Por ejemplo: «montar una pizzería» o «aprender inglés». Cada cosa gasta 1 jugada.'],
    ['meta', 'Elige un camino', 'Te salen tres opciones, con lo que cuestan, lo que tardan y la probabilidad de que salgan bien.'],
    ['hoja', 'Pasa el mes', 'Con el botón de arriba avanza tu vida: cobras, pagas y llegan los resultados. También avanza un mes cada hora real.'],
    ['carta', 'Contesta a lo que llegue', 'Mensajes, cartas y llamadas. Lo que respondas tiene consecuencias.']]],
  mapa: ['Este es tu mapa', 'Tu pueblo de verdad, con sus calles. Y el resto del mundo.', [
    ['mapa', 'Muévete y acércate', 'Arrastra con el dedo. Arriba cambias entre tu municipio, la provincia, España y el mundo.'],
    ['tienda', 'Toca un sitio', 'Verás cuánta gente vive allí y cuánto cuesta la vivienda. Puedes montar algo allí.'],
    ['camion', 'Múdate', 'A cualquier pueblo de España o ciudad del mundo. Cuesta dinero y 1 jugada.'],
    ['gente', 'Mira a tus amigos', 'Sus caras y sus negocios también salen en el mapa.']]],
  dinero: ['Aquí llevas tus cuentas', 'Tu tiempo y tu dinero, que casi siempre van juntos.', [
    ['libre', 'Reparte tu día', 'Tienes 24 horas. Con los botones + y − decides cuánto duermes y cuánto le dedicas a cada cosa.'],
    ['dinero', 'Mira qué entra y qué sale', 'Si cada mes te falta dinero, tendrás deudas. Baja gastos o gana más.'],
    ['subir', 'Invierte', 'Cripto, forex, un fondo u oro. Cada mes ves en el gráfico lo que has ganado o perdido.'],
    ['casa', 'Elige cómo vives', 'Cambia de casa y de nivel de vida. Vivir mejor sube el ánimo, pero cuesta.']]],
  cv: ['Este eres tú', 'Tu currículum se escribe solo con lo que vas haciendo.', [
    ['cv', 'Tu recorrido', 'Trabajos, estudios, la gente de tu vida y las metas que has cumplido.'],
    ['fama', 'Lo que se te da bien', 'Si practicas algo, sube la barra. Al llenarla puedes intentar dar el siguiente paso.'],
    ['animo', 'Tu avatar', 'En Ajustes lo cambias o lo haces con una foto tuya.']]],
  gente: ['Tus amigos juegan contigo', 'Cada uno vive su vida y tú puedes seguirla.', [
    ['gente', 'Invita', 'Envía tu enlace o tu código. Quien entre con él queda conectado contigo.'],
    ['cv', 'Cotillea', 'Toca a un amigo para ver su currículum, sus negocios y dónde vive.'],
    ['trofeo', 'Solo cabe uno', 'En cada cosa hay un único número 1. Si alguien te supera, pierdes el sitio.']]],
};
export const MEDIDAS = {
  Salud: ['salud', 'Tu salud', 'Baja si duermes poco o trabajas demasiadas horas. Con los años también cuesta más mantenerla.', ['Dormir 7 u 8 horas', 'No trabajar demasiadas horas', 'Un nivel de vida que no sea el más bajo']],
  Ánimo: ['animo', 'Tu ánimo', 'Cómo te encuentras. Baja con las deudas, las malas noticias y si no te da el día.', ['Tener horas libres', 'Vivir un poco mejor', 'Encontrar pareja', 'Cumplir metas']],
  Fama: ['fama', 'Tu fama', 'Cuánta gente te conoce. Te ayuda a dar el siguiente paso en lo que se te da bien. Si no haces nada, se va olvidando.', ['Subir de nivel en lo que se te da bien', 'Hacer cosas que vea mucha gente']],
  Libre: ['libre', 'Tus horas libres', 'Lo que te queda del día después de dormir, trabajar y desplazarte. Lo repartes en Dinero.', ['Contratar a un gerente para tu negocio', 'Vivir más cerca del trabajo', 'Dedicar menos horas a algo']],
};
export const ejemplos = V => { const p = V.pueblo.nombre, t = V.trabajo?.puesto?.toLowerCase(), n = V.neg[0]?.nombre; return [
  ['tienda', 'Trabajo y negocios', [t ? 'Pedir un aumento de sueldo' : 'Buscar trabajo', n ? `Sacar un producto nuevo en ${n}` : `Montar una panadería en ${p}`, 'Vender por internet lo que hago']],
  ['fama', 'Aprender y mejorar', ['Apuntarme a clases de inglés', 'Estudiar una carrera por las noches', 'Aprender a tocar la guitarra']],
  ['gente', 'Gente', ['Conocer a alguien', 'Llamar a un viejo amigo', 'Buscar un socio']],
  ['camion', 'Cambiar de vida', ['Mudarme a Londres', 'Dejarlo todo y viajar un año', 'Irme a vivir al campo']],
  ['subir', 'Arriesgar', ['Presentarme a un concurso de la tele', 'Comprar un local barato y reformarlo', 'Montar un grupo de música']]]; };
export const PISTAS = ['Montar una cafetería', 'Aprender un oficio', 'Buscar trabajo de cocinero', 'Mudarme a otra ciudad', 'Grabar una canción', 'Pedir un aumento', 'Hacer las paces con mi hermano', 'Correr una maratón', 'Escribir un libro'];
// Papelitos de colores cuando algo sale bien
const COLOR = ['#ff6b57', '#ffc533', '#22a06b', '#3b82f6', '#8b5cf6', '#ec4899'];
export function fiesta(n = 46) { if (matchMedia('(prefers-reduced-motion:reduce)').matches) return; const d = document.createElement('div'); d.className = 'fiesta'; d.innerHTML = Array.from({ length: n }, (_, i) => `<i style="left:${(Math.random() * 100).toFixed(1)}%;background:${COLOR[i % 6]};--x:${(Math.random() * 160 - 80).toFixed(0)}px;--g:${(Math.random() * 900 - 450).toFixed(0)}deg;animation-delay:${(Math.random() * .45).toFixed(2)}s;animation-duration:${(1.7 + Math.random() * 1.2).toFixed(2)}s"></i>`).join(''); document.body.append(d); setTimeout(() => d.remove(), 3600); }
