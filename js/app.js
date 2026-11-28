/* Sin módulos ni peticiones: funciona al abrir index.html con doble clic.
   Si este archivo falla, la página muestra todo su contenido. */
(function () {
  'use strict';

  var sinMovimiento = window.matchMedia('(prefers-reduced-motion: reduce)');
  var amplio = window.matchMedia('(min-width: 900px)');
  var puntero = window.matchMedia('(hover: hover) and (pointer: fine)');
  var hayObservador = 'IntersectionObserver' in window;
  function todos(selector, raiz) { return Array.prototype.slice.call((raiz || document).querySelectorAll(selector)); }

  /* Animación de entrada: se puede omitir con un clic o una tecla.
     Termina sola con CSS; aquí solo se limpia y se arranca la portada. */
  var raiz = document.documentElement;
  var intro = document.querySelector('.intro');
  if (intro && raiz.classList.contains('con-intro')) {
    var terminar = function () {
      if (!intro.parentNode) return;
      intro.parentNode.removeChild(intro);
      raiz.classList.remove('con-intro', 'intro-activa');
      document.removeEventListener('keydown', terminar);
    };
    raiz.classList.add('intro-activa');
    /* La portada empieza a moverse justo cuando se levanta el telón */
    window.setTimeout(function () { raiz.classList.remove('intro-activa'); }, 1700);
    window.setTimeout(terminar, 2300);
    intro.addEventListener('click', terminar);
    document.addEventListener('keydown', terminar);
  } else if (intro) {
    intro.parentNode.removeChild(intro);
  }

  /* Marco vacío cuando falta una captura */
  todos('.portada .pantalla img').forEach(function (img) {
    function falta() { img.parentElement.classList.add('falta'); }
    img.addEventListener('error', falta);
    if (img.complete && img.naturalWidth === 0) falta();
  });

  /* Grosor de los celulares */
  /* Las capas que dan grosor solo se usan en computador con Chrome, Edge o Firefox.
     En celulares y en Safari se pintan encima de la pantalla y la tapan. */
  var conGrosor = window.matchMedia('(hover: hover) and (pointer: fine)').matches && !/Apple/.test(navigator.vendor);
  function darGrosor(celular) {
    if (!conGrosor) { celular.classList.add('sin-canto'); return; }
    function pieza(clase, z, color) {
      var el = document.createElement('span');
      el.className = clase;
      el.setAttribute('aria-hidden', 'true');
      el.style.transform = 'translateZ(' + z + 'px)';
      if (color) el.style.background = color;
      celular.appendChild(el);
    }
    ['lateral lateral-1', 'lateral lateral-2', 'lateral lateral-3'].forEach(function (clase) { pieza(clase, -7); });
    /* Del filo claro a la espalda oscura */
    ['#8EA6DB', '#7089C2', '#4E66A0', '#38508A', '#2A3F70', '#1F3159', '#172646', '#101C36'].forEach(function (color, i) {
      pieza('canto', -1.8 * (i + 1), color);
    });
  }
  todos('.celular').forEach(darGrosor);

  /* Menú plegable en móvil */
  var barra = document.querySelector('.barra');
  var boton = document.querySelector('.barra-boton');
  function abrir(si) {
    barra.classList.toggle('abierta', si);
    boton.setAttribute('aria-expanded', String(si));
  }
  barra.classList.add('plegable');
  boton.addEventListener('click', function () { abrir(!barra.classList.contains('abierta')); });
  barra.addEventListener('click', function (e) { if (e.target.closest('a')) abrir(false); });
  barra.classList.toggle('arriba', window.scrollY < 40);
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && barra.classList.contains('abierta')) { abrir(false); boton.focus(); }
  });

  /* Portada en 3D: sigue el puntero y gira al bajar */
  var portada = document.querySelector('.portada');
  var escena = document.querySelector('.escena3d');
  var giro = document.querySelector('.giro');
  var luces = todos('[data-parallax]');
  function inclinar(zona, objeto, baseX, baseY, rango) {
    zona.addEventListener('pointermove', function (e) {
      if (sinMovimiento.matches || !puntero.matches || document.documentElement.classList.contains('en-pausa')) return;
      var caja = zona.getBoundingClientRect();
      var x = (e.clientX - caja.left) / caja.width - 0.5;
      var y = (e.clientY - caja.top) / caja.height - 0.5;
      objeto.style.setProperty('--ry', (baseY + x * rango).toFixed(2) + 'deg');
      objeto.style.setProperty('--rx', (baseX - y * rango * 0.6).toFixed(2) + 'deg');
    });
    zona.addEventListener('pointerleave', function () {
      objeto.style.removeProperty('--rx');
      objeto.style.removeProperty('--ry');
    });
  }
  inclinar(portada, giro, 0, 0, 14);

  /* Foco de luz que sigue al puntero */
  var foco = portada.querySelector('.foco');
  portada.addEventListener('pointermove', function (e) {
    if (sinMovimiento.matches || !puntero.matches || document.documentElement.classList.contains('en-pausa')) return;
    var caja = portada.getBoundingClientRect();
    foco.style.transform = 'translate3d(' + (e.clientX - caja.left).toFixed(0) + 'px,' + (e.clientY - caja.top).toFixed(0) + 'px,0)';
    portada.classList.add('con-foco');
  });
  portada.addEventListener('pointerleave', function () { portada.classList.remove('con-foco'); });

  /* Partículas del fondo (posiciones fijas, sin azar entre visitas) */
  var particulas = portada.querySelector('.particulas');
  for (var n = 0; n < 26; n++) {
    var punto = document.createElement('span');
    var lado = 3 + (n * 7) % 5;
    punto.style.cssText = 'left:' + ((n * 37 + 5) % 100) + '%;top:' + ((n * 53 + 11) % 88 + 6) + '%;width:' + lado + 'px;height:' + lado + 'px;' +
      'animation-duration:' + (7 + (n * 3) % 8) + 's;animation-delay:-' + ((n * 1.7) % 9).toFixed(1) + 's';
    particulas.appendChild(punto);
  }

  /* El mismo escenario de la portada en las demás secciones: partículas,
     suelo en perspectiva y olas que enlazan una sección con la siguiente */
  var contornoOla = portada.querySelector('.olas path').getAttribute('d');
  function olasArriba(seccion) {
    var olas = document.createElement('div');
    olas.className = 'olas olas-arriba';
    olas.setAttribute('aria-hidden', 'true');
    olas.innerHTML = ['a', 'b', 'c'].map(function (capa) {
      return '<svg class="ola-' + capa + '" viewBox="0 0 2880 120" preserveAspectRatio="none"><path d="' + contornoOla + '"/></svg>';
    }).join('');
    seccion.insertBefore(olas, seccion.firstChild);
  }
  function escenarioDe(seccion, conSuelo) {
    var fondo = document.createElement('div');
    fondo.className = 'fondo detras';
    fondo.setAttribute('aria-hidden', 'true');
    fondo.innerHTML = (conSuelo ? '<div class="suelo"><i></i></div>' : '') + '<div class="capa particulas"></div>';
    var nube = fondo.querySelector('.particulas');
    for (var k = 0; k < 18; k++) {
      var mota = portada.querySelector('.particulas').children[k].cloneNode();
      mota.style.top = ((k * 41 + 9) % 86 + 6) + '%';
      nube.appendChild(mota);
    }
    seccion.insertBefore(fondo, seccion.firstChild);
  }
  [['problema', true], ['solucion', false], ['funciones', true], ['tecnologias', true], ['equipo', true]].forEach(function (par) {
    var seccion = document.getElementById(par[0]);
    escenarioDe(seccion, par[1]);
    if (par[0] !== 'problema') olasArriba(seccion);
  });

  /* Las animaciones continuas descansan en las secciones que no se ven */
  if (hayObservador) {
    var vigia = new IntersectionObserver(function (entradas) {
      entradas.forEach(function (e) { e.target.classList.toggle('dormida', !e.isIntersecting); });
    });
    todos('main > section').forEach(function (s) { vigia.observe(s); });
  }

  /* Tecnologías: la capa se separa de la pila solo mientras se señala su tarjeta */
  var lista = document.querySelector('.tec');
  var tarjetas = todos('.tec li');
  function destacarCapa(n) {
    tarjetas.forEach(function (li, k) { li.classList.toggle('alta', k === n); });
    todos('.losa').forEach(function (losa) {
      var k = Number(losa.className.match(/losa-(\d)/)[1]) - 1;
      losa.classList.toggle('alta', k === n);
      losa.classList.toggle('encima', k < n);
    });
    document.querySelector('.pila').classList.toggle('con-seleccion', n >= 0);
  }
  /* Se escucha en la lista, que no se mueve, para que la tarjeta no parpadee en el borde */
  lista.addEventListener('pointerover', function (e) {
    var li = e.target.closest('li');
    if (li) destacarCapa(tarjetas.indexOf(li));
  });
  lista.addEventListener('pointerleave', function () { destacarCapa(-1); });
  lista.addEventListener('pointercancel', function () { destacarCapa(-1); });

  function actualizarPortada() {
    var activo = amplio.matches && !sinMovimiento.matches;
    var y = Math.min(window.scrollY, portada.offsetHeight);
    escena.style.setProperty('--s', activo ? Math.min(1, y / (portada.offsetHeight * 0.8)).toFixed(3) : '0');
    luces.forEach(function (luz) {
      luz.style.transform = activo ? 'translate3d(0,' + (y * parseFloat(luz.getAttribute('data-parallax'))).toFixed(1) + 'px,0)' : '';
    });
  }

  /* Menú: transparente arriba, barra de avance y sección actual */
  var progreso = barra.querySelector('.progreso');
  var enlaces = todos('.menu a');
  function actualizarMenu() {
    var recorrido = document.documentElement.scrollHeight - window.innerHeight;
    /* Se cuenta desde que pasa la ola superior de la sección */
    var sobreAzul = todos('.problema, .funciones, .equipo, .pie').some(function (s) {
      var caja = s.getBoundingClientRect();
      return caja.top <= -20 && caja.bottom >= 76;
    });
    barra.classList.toggle('sobre-azul', sobreAzul);
    barra.classList.toggle('arriba', window.scrollY < 40 || sobreAzul);
    progreso.style.transform = 'scaleX(' + (recorrido > 0 ? Math.min(1, window.scrollY / recorrido) : 0).toFixed(4) + ')';
    var actual = null;
    enlaces.forEach(function (a) {
      if (document.querySelector(a.hash).getBoundingClientRect().top <= window.innerHeight * 0.4) actual = a;
    });
    if (recorrido > 0 && window.scrollY >= recorrido - 2) actual = enlaces[enlaces.length - 1];
    enlaces.forEach(function (a) {
      if (a === actual) a.setAttribute('aria-current', 'true');
      else a.removeAttribute('aria-current');
    });
  }

  /* Pausa de las animaciones continuas */
  var pausaGlobal = document.querySelector('.pausa-global');
  pausaGlobal.addEventListener('click', function () {
    var pausado = document.documentElement.classList.toggle('en-pausa');
    pausaGlobal.setAttribute('aria-pressed', String(pausado));
    var nombre = pausado ? 'Reanudar animaciones' : 'Pausar animaciones';
    pausaGlobal.setAttribute('aria-label', nombre);
    pausaGlobal.title = nombre;
    reproducir(!pausado);
  });

  /* Vitrina de funciones: pestañas por rol y carrusel 3D de celulares */
  var vitrina = document.querySelector('.vitrina');
  var barraRoles = document.querySelector('.roles');
  var visor = vitrina.querySelector('.visor');
  var escenario = visor.querySelector('.visor-escena');
  var carrusel = visor.querySelector('.carrusel');
  var pie = visor.querySelector('.visor-pie');
  var cuenta = visor.querySelector('.cuenta');
  var avance = visor.querySelector('.avance');
  var botonReproducir = visor.querySelector('.reproducir');
  var rolActual = -1;
  var pantallaActual = 0;
  var andando = false;
  var enVista = !hayObservador;

  function crearLamina(img) {
    var lamina = document.createElement('div');
    var celular = document.createElement('div');
    var pantalla = document.createElement('div');
    var copia = img.cloneNode();
    lamina.className = 'lamina ajena';
    celular.className = 'celular';
    pantalla.className = 'pantalla';
    pantalla.setAttribute('data-falta', 'Captura no disponible');
    copia.removeAttribute('loading');
    copia.alt = '';
    copia.draggable = false;
    copia.addEventListener('error', function () { pantalla.classList.add('falta'); });
    pantalla.appendChild(copia);
    celular.appendChild(pantalla);
    darGrosor(celular);
    lamina.appendChild(celular);
    carrusel.appendChild(lamina);
    return lamina;
  }

  var roles = todos('.panel', vitrina).map(function (panel, r) {
    var titulo = panel.querySelector('.panel-titulo');
    var pestana = document.createElement('button');
    pestana.type = 'button';
    pestana.className = 'rol';
    pestana.id = panel.id + '-pestana';
    pestana.textContent = titulo.textContent;
    pestana.setAttribute('role', 'tab');
    pestana.setAttribute('aria-controls', panel.id);
    barraRoles.appendChild(pestana);
    panel.setAttribute('role', 'tabpanel');
    panel.setAttribute('aria-labelledby', pestana.id);

    var pantallas = [];
    todos('.funcion', panel).forEach(function (funcion) {
      var encabezado = funcion.querySelector('h4');
      var accion = document.createElement('button');
      accion.type = 'button';
      accion.textContent = encabezado.textContent;
      encabezado.textContent = '';
      encabezado.appendChild(accion);
      var primera = pantallas.length;
      funcion.addEventListener('click', function () { mostrar(r, primera); });
      todos('.tomas img', funcion).forEach(function (img) {
        pantallas.push({ lamina: crearLamina(img), funcion: funcion, pie: img.getAttribute('data-pie') });
      });
    });

    pestana.addEventListener('click', function () { mostrar(r, 0); });
    return { panel: panel, pestana: pestana, pantallas: pantallas };
  });

  barraRoles.setAttribute('role', 'tablist');
  barraRoles.addEventListener('keydown', function (e) {
    var paso = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0;
    var destino = e.key === 'Home' ? 0 : e.key === 'End' ? roles.length - 1 : (rolActual + paso + roles.length) % roles.length;
    if (!paso && e.key !== 'Home' && e.key !== 'End') return;
    e.preventDefault();
    mostrar(destino, 0);
    roles[destino].pestana.focus();
  });

  function mostrar(r, i) {
    var rol = roles[r];
    var total = rol.pantallas.length;
    var indice = (i + total) % total;
    var datos = rol.pantallas[indice];
    var cambiaRol = r !== rolActual;
    var cambiaPantalla = cambiaRol || indice !== pantallaActual;
    var primeraVez = rolActual < 0;
    rolActual = r;
    pantallaActual = indice;

    roles.forEach(function (otro, n) {
      otro.panel.hidden = n !== r;
      otro.pestana.setAttribute('aria-selected', String(n === r));
      otro.pestana.tabIndex = n === r ? 0 : -1;
      otro.pantallas.forEach(function (p, k) {
        p.lamina.classList.toggle('ajena', n !== r);
        if (n !== r) return;
        /* Puesto relativo a la pantalla del frente, por el camino más corto */
        var puesto = ((k - indice) % total + total) % total;
        if (puesto > total / 2) puesto -= total;
        p.lamina.setAttribute('data-pos', String(Math.max(-3, Math.min(3, puesto))));
      });
    });
    todos('.funcion', rol.panel).forEach(function (funcion) {
      var elegida = funcion === datos.funcion;
      funcion.classList.toggle('elegida', elegida);
      funcion.querySelector('button').setAttribute('aria-pressed', String(elegida));
    });
    cuenta.textContent = (indice + 1) + ' de ' + total;
    if (!cambiaPantalla) return;

    pie.textContent = datos.pie;
    if (cambiaRol) {
      avance.textContent = '';
      rol.pantallas.forEach(function () { avance.appendChild(document.createElement('span')).appendChild(document.createElement('i')); });
    }
    todos('span', avance).forEach(function (tramo, k) { tramo.className = ''; if (k === indice) { void tramo.offsetWidth; tramo.className = 'activo'; } });
    if (!primeraVez) {
      pie.classList.remove('cambia');
      void pie.offsetWidth;
      pie.classList.add('cambia');
      if (cambiaRol) {
        carrusel.classList.remove('surge');
        void carrusel.offsetWidth;
        carrusel.classList.add('surge');
      }
    }
  }

  /* El pase avanza cuando se llena el tramo; solo lo detiene el botón de pausa */
  function revisarPase() {
    vitrina.classList.toggle('corriendo', andando && enVista && !document.hidden);
  }
  function reproducir(si) {
    andando = si && !sinMovimiento.matches;
    vitrina.classList.toggle('andando', andando);
    botonReproducir.classList.toggle('detenido', !andando);
    botonReproducir.setAttribute('aria-label', andando ? 'Pausar' : 'Reproducir');
    revisarPase();
  }
  avance.addEventListener('animationend', function (e) {
    if (e.animationName === 'llena') mostrar(rolActual, pantallaActual + 1);
  });
  visor.querySelector('.anterior').addEventListener('click', function () { mostrar(rolActual, pantallaActual - 1); });
  visor.querySelector('.siguiente').addEventListener('click', function () { mostrar(rolActual, pantallaActual + 1); });
  botonReproducir.addEventListener('click', function () { reproducir(!andando); });
  document.addEventListener('visibilitychange', revisarPase);
  if (hayObservador) {
    new IntersectionObserver(function (e) { enVista = e[0].isIntersecting; revisarPase(); }, { threshold: 0.25 }).observe(vitrina);
  }

  /* Deslizar con el dedo, o tocar un celular lateral para traerlo al frente */
  var inicioX = null;
  escenario.addEventListener('pointerdown', function (e) { inicioX = e.clientX; });
  escenario.addEventListener('pointercancel', function () { inicioX = null; });
  escenario.addEventListener('pointerup', function (e) {
    if (inicioX === null) return;
    var recorrido = e.clientX - inicioX;
    inicioX = null;
    var paso = 0;
    if (Math.abs(recorrido) > 40) {
      paso = recorrido < 0 ? 1 : -1;
    } else {
      var lamina = e.target.closest('.lamina');
      if (lamina) paso = Number(lamina.getAttribute('data-pos'));
    }
    if (paso) mostrar(rolActual, pantallaActual + paso);
  });

  vitrina.classList.add('activa');
  mostrar(0, 0);
  inclinar(escenario, carrusel, 0, 0, 10);
  /* Los roles de la portada abren su pestaña */
  todos('.chip').forEach(function (chip, r) {
    chip.addEventListener('click', function () { mostrar(r, 0); });
  });

  /* Problema: tres capítulos que se turnan; las cifras suben al mostrarse */
  (function () {
    var caja = document.querySelector('.pb');
    var barraTabs = caja.querySelector('.pb-tabs');
    var paneles = todos('.pb-panel', caja);
    var actual = 0;
    var cuadros = [];

    /* Cien cuadros por cada porcentaje */
    todos('.gofre', caja).forEach(function (gofre) {
      var valor = parseFloat(gofre.getAttribute('data-valor'));
      for (var i = 0; i < 100; i++) {
        var celda = gofre.appendChild(document.createElement('span'));
        var parte = Math.max(0, Math.min(1, valor - i));
        if (!parte) continue;
        var relleno = celda.appendChild(document.createElement('i'));
        relleno.style.setProperty('--f', parte.toFixed(2));
        relleno.style.setProperty('--i', i);
      }
    });

    function formatear(valor, decimales) {
      if (decimales) return valor.toFixed(decimales).replace('.', ',');
      return String(Math.round(valor)).replace(/\B(?=(\d{3})+(?!\d))/g, '.');
    }
    function contar(panel) {
      cuadros.forEach(window.cancelAnimationFrame);
      cuadros = [];
      todos('.num', caja).forEach(function (num) {
        var meta = parseFloat(num.getAttribute('data-contar'));
        var decimales = Number(num.getAttribute('data-dec') || 0);
        var quieto = sinMovimiento.matches || raiz.classList.contains('en-pausa') || !panel.contains(num);
        if (quieto) { num.textContent = formatear(meta, decimales); return; }
        var comienzo = null;
        var turno = cuadros.length;
        function paso(ahora) {
          if (comienzo === null) comienzo = ahora;
          var t = Math.min(1, (ahora - comienzo) / 1600);
          num.textContent = formatear(meta * (1 - Math.pow(1 - t, 3)), decimales);
          if (t < 1) cuadros[turno] = window.requestAnimationFrame(paso);
        }
        num.textContent = formatear(0, decimales);
        cuadros.push(window.requestAnimationFrame(paso));
      });
    }

    var pestanas = paneles.map(function (panel, k) {
      var tab = barraTabs.appendChild(document.createElement('button'));
      tab.type = 'button';
      tab.className = 'pb-tab';
      tab.id = panel.id + '-tab';
      tab.textContent = panel.querySelector('.pb-titulo').textContent;
      tab.setAttribute('role', 'tab');
      tab.setAttribute('aria-controls', panel.id);
      tab.appendChild(document.createElement('i')).appendChild(document.createElement('b')).setAttribute('aria-hidden', 'true');
      panel.setAttribute('role', 'tabpanel');
      panel.setAttribute('aria-labelledby', tab.id);
      tab.addEventListener('click', function () { mostrar(k); });
      return tab;
    });
    barraTabs.setAttribute('role', 'tablist');
    barraTabs.addEventListener('keydown', function (e) {
      var destino = e.key === 'ArrowRight' ? actual + 1 : e.key === 'ArrowLeft' ? actual - 1 : e.key === 'Home' ? 0 : e.key === 'End' ? paneles.length - 1 : null;
      if (destino === null) return;
      e.preventDefault();
      mostrar((destino + paneles.length) % paneles.length);
      pestanas[actual].focus();
    });
    barraTabs.addEventListener('animationend', function (e) {
      if (e.animationName === 'llena') mostrar((actual + 1) % paneles.length);
    });

    function mostrar(k) {
      actual = k;
      paneles.forEach(function (panel, n) {
        panel.classList.toggle('activo', n === k);
        pestanas[n].setAttribute('aria-selected', String(n === k));
        pestanas[n].tabIndex = n === k ? 0 : -1;
      });
      if (caja.classList.contains('vista')) contar(paneles[k]);
    }

    caja.classList.add('viva');
    mostrar(0);
    if (hayObservador) {
      var alVerlo = new IntersectionObserver(function (e) {
        if (!e[0].isIntersecting) return;
        alVerlo.disconnect();
        caja.classList.add('vista');
        contar(paneles[actual]);
      }, { threshold: 0.2 });
      alVerlo.observe(caja);
    }
  })();

  var pendiente = false;
  function alMover() {
    if (pendiente) return;
    pendiente = true;
    window.requestAnimationFrame(function () {
      pendiente = false;
      actualizarMenu();
      actualizarPortada();
    });
  }

  function aplicarPreferencia() {
    var quieto = sinMovimiento.matches;
    pausaGlobal.hidden = quieto;
    botonReproducir.hidden = quieto;
    reproducir(!quieto && !document.documentElement.classList.contains('en-pausa'));
    actualizarMenu();
    actualizarPortada();
  }

  aplicarPreferencia();
  window.addEventListener('scroll', alMover, { passive: true });
  window.addEventListener('resize', alMover);
  if (sinMovimiento.addEventListener) {
    sinMovimiento.addEventListener('change', aplicarPreferencia);
    amplio.addEventListener('change', aplicarPreferencia);
  }
})();
