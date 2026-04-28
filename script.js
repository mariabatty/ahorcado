// ============================
//  AHORCADO — script.js
// ============================

// ---- Palabras en español (mix general) ----
const palabras = [
  // Naturaleza
  'mariposa', 'montaña', 'cascada', 'horizonte', 'tormenta',
  // Tecnología
  'algoritmo', 'teclado', 'pantalla', 'software', 'proyecto',
  // Cotidiano
  'biblioteca', 'espejo', 'ventana', 'alfombra', 'calendario',
  // Arte / Cultura
  'melodia', 'acuarela', 'escultura', 'fotografia', 'galeria',
  // Animales
  'elefante', 'delfin', 'camaleón', 'flamenco', 'murciélago',
  // Comida
  'chocolate', 'aguacate', 'frambuesa', 'canela', 'mermelada',
];

// ---- Referencias al DOM ----
const wordEl        = document.getElementById('word');
const wrongLettersEl= document.getElementById('wrong-letters');
const errorNumEl    = document.getElementById('error-num');
const keyboardEl    = document.getElementById('keyboard');
const popupOverlay  = document.getElementById('popup-overlay');
const finalMessage  = document.getElementById('final-message');
const finalWord     = document.getElementById('final-word');
const playAgainBtn  = document.getElementById('play-again-btn');
const toast         = document.getElementById('toast');
const figureImg     = document.getElementById('figure-img');
const figureSvg     = document.getElementById('figure-svg');

// Partes SVG de respaldo (orden: cabeza → cuerpo → brazo-izq → brazo-der → pierna-izq → pierna-der)
const svgParts = [
  document.getElementById('svg-head'),
  document.getElementById('svg-body'),
  document.getElementById('svg-arm-l'),
  document.getElementById('svg-arm-r'),
  document.getElementById('svg-leg-l'),
  document.getElementById('svg-leg-r'),
];

// ---- Estado del juego ----
let palabraActual   = '';
let letrasCorrectas = [];
let letrasErroneas  = [];
let jugando         = true;
let usandoImagenes  = false; // se actualiza cuando la primera imagen carga bien

// ---- Letras del abecedario español ----
const abecedario = 'abcdefghijklmnñopqrstuvwxyz'.split('');

// ============================
//  INICIALIZAR JUEGO
// ============================
function iniciarJuego() {
  palabraActual   = palabras[Math.floor(Math.random() * palabras.length)];
  letrasCorrectas = [];
  letrasErroneas  = [];
  jugando         = true;

  popupOverlay.classList.remove('show');
  errorNumEl.textContent = '0';

  renderPalabra();
  renderLetrasErroneas();
  renderTeclado();
  actualizarPersonaje();
}

// ============================
//  RENDERIZAR PALABRA
// ============================
function renderPalabra() {
  wordEl.innerHTML = palabraActual
    .split('')
    .map(letra => {
      const revelada = letrasCorrectas.includes(letra);
      return `
        <div class="letter-box">
          <span class="letter-char ${revelada ? 'revealed' : ''}">
            ${revelada ? letra.toUpperCase() : '&nbsp;'}
          </span>
          <div class="letter-line"></div>
        </div>
      `;
    })
    .join('');

  // ¿Ganó?
  const todasReveladas = palabraActual
    .split('')
    .every(l => letrasCorrectas.includes(l));

  if (todasReveladas) mostrarPopup(true);
}

// ============================
//  RENDERIZAR LETRAS ERRÓNEAS
// ============================
function renderLetrasErroneas() {
  wrongLettersEl.innerHTML = letrasErroneas
    .map(l => `<span class="wrong-letter">${l.toUpperCase()}</span>`)
    .join('');
}

// ============================
//  RENDERIZAR TECLADO
// ============================
function renderTeclado() {
  keyboardEl.innerHTML = '';
  abecedario.forEach(letra => {
    const btn = document.createElement('button');
    btn.textContent = letra.toUpperCase();
    btn.className   = 'key';
    btn.dataset.letra = letra;

    if (letrasCorrectas.includes(letra)) {
      btn.classList.add('correct');
      btn.disabled = true;
    } else if (letrasErroneas.includes(letra)) {
      btn.classList.add('wrong');
      btn.disabled = true;
    }

    btn.addEventListener('click', () => ingresarLetra(letra));
    keyboardEl.appendChild(btn);
  });
}

// ============================
//  INGRESAR LETRA
// ============================
function ingresarLetra(letra) {
  if (!jugando) return;
  if (letrasCorrectas.includes(letra) || letrasErroneas.includes(letra)) {
    mostrarToast();
    return;
  }

  if (palabraActual.includes(letra)) {
    letrasCorrectas.push(letra);
    renderPalabra();
  } else {
    letrasErroneas.push(letra);
    renderLetrasErroneas();
    actualizarPersonaje();

    // Animar contador de errores
    errorNumEl.classList.remove('bump');
    void errorNumEl.offsetWidth;
    errorNumEl.classList.add('bump');
    errorNumEl.textContent = letrasErroneas.length;

    if (letrasErroneas.length >= 6) {
      mostrarPopup(false);
    }
  }

  // Actualizar tecla en el teclado
  const tecla = keyboardEl.querySelector(`[data-letra="${letra}"]`);
  if (tecla) {
    tecla.disabled = true;
    tecla.classList.add(palabraActual.includes(letra) ? 'correct' : 'wrong');
  }
}

// ============================
//  ACTUALIZAR PERSONAJE
// ============================
function actualizarPersonaje() {
  const errores = letrasErroneas.length;

  // -- Modo imágenes --
  // Si la imagen de estado0 cargó bien, alternamos src
  if (usandoImagenes) {
    figureImg.src = `estado${errores}.png`;
    return;
  }

  // -- Modo SVG de respaldo --
  svgParts.forEach((part, i) => {
    if (!part) return;
    if (i < errores) {
      part.style.display = 'block';
    } else {
      part.style.display = 'none';
    }
  });
}

// Detectar si las imágenes existen (cuando la primera carga con éxito)
figureImg.addEventListener('load', () => {
  usandoImagenes  = true;
  figureImg.style.display = 'block';
  figureSvg.style.display = 'none';
});

// ============================
//  POPUP FINAL
// ============================
function mostrarPopup(gano) {
  jugando = false;
  setTimeout(() => {
    finalMessage.textContent = gano
      ? '¡Lo lograste!'
      : 'Perdiste esta vez';
    finalWord.textContent  = gano
      ? `La palabra era: ${palabraActual.toUpperCase()}`
      : `Era: ${palabraActual.toUpperCase()}`;
    popupOverlay.classList.add('show');
  }, 400);
}

// ============================
//  TOAST (letra repetida)
// ============================
function mostrarToast() {
  toast.classList.add('show');
  setTimeout(() => toast.classList.remove('show'), 2000);
}

// ============================
//  TECLADO FÍSICO
// ============================
window.addEventListener('keydown', e => {
  if (!jugando) return;
  const letra = e.key.toLowerCase();
  if (/^[a-záéíóúüñ]$/.test(letra)) {
    ingresarLetra(letra);
  }
});

// ============================
//  BOTÓN JUGAR DE NUEVO
// ============================
playAgainBtn.addEventListener('click', iniciarJuego);


iniciarJuego();
