// Todo el contenido del juego: negocios, combos, cartas, planetas, habilidades, mejoras y logros.
export const NEG = [
  { id: 'croqueta', n: 'Puesto de croquetas', d: 'La receta es de la abuela. No preguntes.', c: 10, r: 0.32, col: '#ff8a3c' },
  { id: 'chiringuito', n: 'Chiringuito', d: 'Abierto todo el año, aunque nieve.', c: 200, r: 2.4, col: '#19b5a5' },
  { id: 'canina', n: 'Peluquería canina', d: 'Mechas, rizos y manicura de patas.', c: 4000, r: 13, col: '#ff7fb0' },
  { id: 'disco', n: 'Disco de abuelos', d: 'Cierra a las nueve. De la noche.', c: 100000, r: 60, col: '#8b5cf6' },
  { id: 'tele', n: 'TeleSiesta', d: 'Documentales para dormir, 24 horas.', c: 4e06, r: 320, col: '#2f9bff' },
  { id: 'likes', n: 'Granja de likes', d: 'Me gusta frescos, de corral.', c: 2.5e08, r: 1900, col: '#ef3e4e' },
  { id: 'estadio', n: 'Estadio del barrio', d: 'Nunca ganan, pero siempre se llena.', c: 2.5e10, r: 13000, col: '#4cae3a' },
  { id: 'queso', n: 'Mina de queso', d: 'Los agujeros los hacemos nosotros.', c: 6.3e12, r: 150000, col: '#ffc52e' },
  { id: 'nubes', n: 'Fábrica de nubes', d: 'Esponjosas, de tormenta o de algodón.', c: 4e15, r: 3.2e06, col: '#7fc7ea' },
  { id: 'dino', n: 'Hotel para dinosaurios', d: 'Camas extra largas y desayuno enorme.', c: 1e19, r: 1.9e08, col: '#58b368' },
  { id: 'spa', n: 'Spa volcánico', d: 'El jacuzzi está un pelín caliente.', c: 1e23, r: 3.2e10, col: '#ff5a36' },
  { id: 'cohete', n: 'Aeropuerto espacial', d: 'El equipaje va aparte. Muy aparte.', c: 4e27, r: 1.5e13, col: '#e9eef5' },
  { id: 'suenos', n: 'Banco de sueños', d: 'Ingresa pesadillas, saca siestas.', c: 1e33, r: 3.2e16, col: '#6f7bf7' },
  { id: 'tiempo', n: 'Relojería del tiempo', d: 'Te lo arreglamos para ayer.', c: 1e39, r: 1.9e20, col: '#c98b3a' },
  { id: 'agujero', n: 'Agujero negro de bolsillo', d: 'Lo traga todo menos los impuestos.', c: 1e46, r: 7.9e24, col: '#4b2a86' },
  { id: 'imprenta', n: 'Imprenta de universos', d: 'Tamaño póster, mate o brillo.', c: 1e54, r: 2.4e30, col: '#ff4fd0' },
];
export const NN = NEG.length;

// Vecinos que se llevan bien: si están pegados en el planeta, los dos ganan más
export const COMBOS = [
  [0, 1, 2, 'Tapeo en la playa', 'Algo frito con vistas al mar'],
  [0, 6, 2, 'Bocata del descanso', 'En el minuto 45 entra el hambre'],
  [0, 7, 2, 'Croqueta de queso', 'La croqueta pide relleno nuevo'],
  [1, 10, 2, 'Barbacoa volcánica', 'En la playa hace falta una buena brasa'],
  [2, 5, 2, 'Perritos virales', 'Un perro guapo da muchos likes'],
  [2, 9, 2, 'Corte jurásico', 'Alguien con mucha cabeza necesita un peinado'],
  [3, 5, 2, 'Abuelos virales', 'Hay bailes que merecen un vídeo'],
  [3, 12, 3, 'Fiesta de pijamas', 'Bailar está bien, pero en zapatillas'],
  [3, 13, 3, 'Los 80, otra vez', 'Los abuelos quieren volver a su época'],
  [4, 6, 3, 'Derechos del partido', 'Una cámara y un balón'],
  [4, 12, 3, 'La siesta perfecta', 'Pon el documental y cierra los ojos'],
  [7, 11, 3, 'La luna era de queso', 'Hay que ir a comprobarlo en cohete'],
  [8, 12, 3, 'En las nubes', 'Un colchón muy esponjoso'],
  [8, 11, 2, 'Vuelo con retraso', 'Mal tiempo en la pista de despegue'],
  [9, 10, 3, 'Vacaciones jurásicas', 'Los reptiles adoran el calor'],
  [9, 13, 3, 'Han vuelto', 'El hotel necesita clientes de hace 66 millones de años'],
  [11, 14, 4, 'Atajo galáctico', 'El camino más corto da un poco de miedo'],
  [13, 15, 4, 'Edición infinita', 'Imprimir ayer lo de mañana'],
  [14, 15, 4, 'La fábrica del todo', 'Uno lo traga y el otro lo imprime'],
].map(([a, b, x, n, h]) => ({ a, b, x, n, h, id: a + '-' + b }));

export const RAREZA = [
  { n: 'Bronce', x: 2, p: 60, col: '#c77b45' },
  { n: 'Plata', x: 3, p: 27, col: '#9fb3c8' },
  { n: 'Neón', x: 8, p: 11, col: '#ff4fa3' },
  { n: 'Oro', x: 50, p: 2, col: '#ffc52e' },
];
export const NCARTAS = NN * 4;

// Cada mundo nuevo tiene su carácter. Terminar uno por primera vez deja un sello permanente de +25 %
export const TIPOS = [
  { id: 'prado', n: 'Prado', t: 'Todo gana ×1,5', mar: '#2fa8d8', t1: '#6cc551', t2: '#3f9b4a', roca: '#c9a56c', hoja: '#2f8f4e', aire: '#a9ecff', f: { todo: 1.5 } },
  { id: 'helado', n: 'Glaciar', t: 'Fuera del juego ganas ×3', mar: '#3d8fd6', t1: '#f4fbff', t2: '#c5e5f6', roca: '#8fb8d6', hoja: '#6fb7c9', aire: '#d9f6ff', f: { fuera: 3 } },
  { id: 'caramelo', n: 'Caramelo', t: 'Cada toque vale ×6', mar: '#ff9ccb', t1: '#fff0c9', t2: '#ffb8d9', roca: '#a0603a', hoja: '#ff5c9a', aire: '#ffd9ef', f: { toque: 6 } },
  { id: 'lava', n: 'Volcán', t: 'La fiebre multiplica el doble', mar: '#ff6a1f', t1: '#5b4350', t2: '#3e2e3c', roca: '#2b1f2b', hoja: '#8a3b3b', aire: '#ffb27a', f: { fiebre: 2 } },
  { id: 'selva', n: 'Selva', t: 'Los combos de vecinos dan ×1,8', mar: '#17b8a6', t1: '#3fae3c', t2: '#1f7d3b', roca: '#7b5a34', hoja: '#0f6b3a', aire: '#b8ffd9', f: { combo: 1.8 } },
  { id: 'desierto', n: 'Desierto', t: 'Comprar cuesta un 40 % menos', mar: '#27b3b0', t1: '#f2c879', t2: '#e0a552', roca: '#b9713d', hoja: '#5f9e4a', aire: '#ffe7b8', f: { precio: .6 } },
  { id: 'champi', n: 'Seta mágica', t: 'Las habilidades vuelven un 40 % antes', mar: '#5b6ee8', t1: '#b98be0', t2: '#8d5fc4', roca: '#5e4a7a', hoja: '#ff5d5d', aire: '#e6d0ff', f: { recarga: .6 } },
  { id: 'arrecife', n: 'Arrecife', t: 'El doble de cometas', mar: '#1277c9', t1: '#ffd79a', t2: '#ff9d7a', roca: '#e8607a', hoja: '#ff7a59', aire: '#a8e6ff', f: { cometas: 2 } },
  { id: 'oro', n: 'Mundo de oro', t: 'Todo gana ×4. Muy raro', mar: '#e79a16', t1: '#ffd84d', t2: '#ffbe2e', roca: '#c98a12', hoja: '#fff0a0', aire: '#fff3b0', f: { todo: 4 } },
];

export const HAB = [
  { id: 'viento', n: 'Viento loco', d: 'Giro al máximo durante 30 s', dur: 30, cd: 300, niv: 4, col: '#19b5a5' },
  { id: 'billetes', n: 'Lluvia de billetes', d: 'Tus toques valen ×10 durante 20 s', dur: 20, cd: 480, niv: 9, col: '#4cae3a' },
  { id: 'sol', n: 'Sol de medianoche', d: 'Todo gana ×5 durante 45 s', dur: 45, cd: 900, niv: 15, col: '#ff9a1f' },
  { id: 'cometas', n: 'Lluvia de cometas', d: 'Pasan 6 cometas seguidos', dur: 0, cd: 5400, niv: 22, col: '#2f9bff' },
  { id: 'siesta', n: 'Siesta exprés', d: 'Cobras 30 minutos de golpe', dur: 0, cd: 14400, niv: 30, col: '#8b5cf6' },
];

export const ARBOL = [
  { id: 'motor', n: 'Motor del mundo', d: 'Todo gana +30 % (se acumula)', c: 8, g: 1.45, max: 200 },
  { id: 'manos', n: 'Manos grandes', d: 'Cada toque vale +25 % (del inicial)', c: 5, g: 1.5, max: 30 },
  { id: 'giro', n: 'Eje engrasado', d: 'Giro máximo +0,5', c: 12, g: 1.9, max: 10 },
  { id: 'inercia', n: 'Inercia', d: 'El planeta tarda más en frenar', c: 8, g: 1.8, max: 8 },
  { id: 'piloto', n: 'Piloto automático', d: 'Giro mínimo +8 % sin tocar', c: 25, g: 2.2, max: 6 },
  { id: 'sueno', n: 'Sueño ligero', d: 'Fuera del juego ganas +10 %', c: 10, g: 1.8, max: 5 },
  { id: 'hucha', n: 'Hucha enorme', d: 'La hucha aguanta 2 horas más', c: 10, g: 1.6, max: 8 },
  { id: 'rebajas', n: 'Rebajas', d: 'Comprar cuesta un 6 % menos', c: 15, g: 1.7, max: 12 },
  { id: 'reloj', n: 'Reloj rápido', d: 'Habilidades un 6 % antes', c: 14, g: 1.7, max: 8 },
  { id: 'iman', n: 'Imán de cometas', d: 'Cometas un 15 % más seguidos', c: 12, g: 1.7, max: 8 },
  { id: 'vecindad', n: 'Buenos vecinos', d: 'Los combos dan +20 %', c: 18, g: 1.7, max: 12 },
  { id: 'suerte', n: 'Trébol', d: 'Más cartas buenas en los sobres', c: 40, g: 2.4, max: 6 },
  { id: 'sobres', n: 'Sobres gorditos', d: 'Una carta más en cada sobre', c: 120, g: 6, max: 3 },
];

export const TITULOS = [[0, 'Becario del cosmos'], [8, 'Croquetero mayor'], [18, 'Rey del chiringuito'], [30, 'Empresario de barrio'], [45, 'Magnate del queso'], [60, 'Señor de las nubes'], [80, 'Domador de volcanes'], [100, 'Dueño del cielo'], [125, 'Banquero de sueños'], [150, 'Relojero del tiempo'], [180, 'Coleccionista de mundos'], [215, 'Editor de universos'], [260, 'Leyenda del Mundillo'], [320, 'El que mueve el mundo']];

export const GORROS = [
  { id: 'chistera', n: 'Chistera', niv: 0 }, { id: 'gorra', n: 'Gorra', niv: 10 }, { id: 'chef', n: 'Gorro de chef', niv: 20 },
  { id: 'vaquero', n: 'Vaquero', niv: 32 }, { id: 'pirata', n: 'Pirata', niv: 45 }, { id: 'fiesta', n: 'Cumpleaños', niv: 60 },
  { id: 'vikingo', n: 'Vikingo', niv: 80 }, { id: 'mago', n: 'Mago', niv: 105 }, { id: 'astro', n: 'Astronauta', niv: 135 }, { id: 'corona', n: 'Corona', niv: 175 },
];

const L = (k, n, f, lista) => lista.map((v, i) => ({ id: k + i, k, v, n: n[i] || n[0], f }));
export const LOGROS = [
  ...L('toques', ['Dedito', 'Dedo rápido', 'Dedo de acero', 'Dedo legendario', 'Dedo cósmico'], v => `Da ${v} toques`, [100, 2500, 15000, 60000, 200000]),
  ...L('niveles', ['Primeras compras', 'De compras', 'Comprador compulsivo', 'No cabe nada más', 'Inflación'], v => `Ten ${v} niveles a la vez`, [50, 400, 1200, 2500, 5000]),
  ...L('negocios', ['Pequeño imperio', 'Medio planeta', 'Planeta lleno'], v => `Abre ${v} negocios en un mundo`, [4, 9, 16]),
  ...L('bang', ['¡Bum!', 'Cinco mundos', 'Diez mundos', 'Veinte mundos', 'Cuarenta mundos'], v => `Haz ${v} Big Bang`, [1, 5, 10, 20, 40]),
  ...L('cometas', ['Cazador de estrellas', 'Red de cometas', 'Astrónomo', 'El cielo es tuyo'], v => `Atrapa ${v} cometas`, [5, 60, 250, 800]),
  ...L('cartas', ['Primer álbum', 'Repes, repes', 'Coleccionista', 'Álbum completo'], v => `Consigue ${v} cartas distintas`, [5, 20, 40, 64]),
  ...L('combos', ['Buen vecino', 'Vecindario', 'Urbanista', 'Alcalde del universo'], v => `Descubre ${v} combos`, [1, 5, 11, 19]),
  ...L('fiebres', ['Qué calor', 'Fiebre alta', 'Termómetro roto'], v => `Entra ${v} veces en fiebre`, [5, 100, 600]),
  ...L('inspector', ['Aquí no hay nadie', 'Papeles en regla'], v => `Echa ${v} veces al inspector`, [1, 25]),
  ...L('racha', ['Una semana', 'Dos semanas', 'Un mes entero'], v => `Entra ${v} días seguidos`, [7, 14, 30]),
  ...L('sellos', ['Turista', 'Trotamundos', 'Pasaporte lleno'], v => `Termina ${v} tipos de mundo`, [3, 6, 9]),
];

export const MISIONES = [
  { k: 'toques', n: v => `Da ${v} toques al planeta`, v: [600, 1000, 1500] },
  { k: 'compras', n: v => `Compra ${v} niveles`, v: [60, 120, 200] },
  { k: 'cometas', n: v => `Atrapa ${v} cometas`, v: [4, 6, 8] },
  { k: 'fiebres', n: v => `Entra ${v} veces en fiebre`, v: [4, 6, 9] },
  { k: 'hab', n: v => `Usa ${v} habilidades`, v: [4, 6, 8] },
  { k: 'mejoras', n: v => `Compra ${v} mejoras`, v: [3, 5, 8] },
];
