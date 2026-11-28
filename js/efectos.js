/* Efectos con GSAP y ScrollTrigger (copias locales en js/vendor).
   Solo se mueven transform y opacity. Si GSAP falta o se pide menos
   movimiento, la página queda quieta y con todo su contenido visible. */
(function () {
  'use strict';
  if (!window.gsap || !window.ScrollTrigger) return;
  var gsap = window.gsap;
  var ScrollTrigger = window.ScrollTrigger;
  gsap.registerPlugin(ScrollTrigger);

  function todos(selector, raiz) { return Array.prototype.slice.call((raiz || document).querySelectorAll(selector)); }
  function crear(etiqueta, clase, padre) {
    var el = document.createElement(etiqueta);
    el.className = clase;
    el.setAttribute('aria-hidden', 'true');
    padre.insertBefore(el, padre.firstChild);
    return el;
  }
  function formatear(valor, decimales) {
    if (decimales) return valor.toFixed(decimales).replace('.', ',');
    return String(Math.round(valor)).replace(/\B(?=(\d{3})+(?!\d))/g, '.');
  }

  var medios = gsap.matchMedia();

  medios.add({
    movimiento: '(prefers-reduced-motion: no-preference)',
    amplio: '(min-width: 900px)',
    puntero: '(hover: hover) and (pointer: fine)'
  }, function (contexto) {
    var c = contexto.conditions;
    if (!c.movimiento) return undefined;
    var deshacer = [];
    function alVer(disparador, inicio) { return { trigger: disparador, start: inicio || 'top 84%', once: true }; }

    /* Fondos vivos: luces que derivan con el scroll */
    ['.problema', '.solucion', '.funciones', '.tecnologias', '.equipo'].forEach(function (selector) {
      var seccion = document.querySelector(selector);
      var fondo = crear('div', 'ambiente', seccion);
      [1, 2].forEach(function (n) {
        var luz = crear('span', 'bruma bruma-' + n, fondo);
        gsap.fromTo(luz, { yPercent: n === 1 ? -25 : 30, xPercent: n === 1 ? -8 : 10, scale: 0.85 },
          { yPercent: n === 1 ? 35 : -30, xPercent: n === 1 ? 12 : -14, scale: 1.2, ease: 'none',
            scrollTrigger: { trigger: seccion, start: 'top bottom', end: 'bottom top', scrub: 1 } });
      });
      deshacer.push(function () { fondo.remove(); });
    });

    /* Títulos: cada palabra sube desde su propia línea */
    todos('#titulo-problema, #titulo-solucion, #titulo-funciones, #titulo-tecnologias, #titulo-equipo').forEach(function (titulo) {
      var texto = titulo.textContent;
      titulo.textContent = '';
      texto.split(' ').forEach(function (palabra, i) {
        if (i) titulo.appendChild(document.createTextNode(' '));
        var caja = titulo.appendChild(document.createElement('span'));
        caja.className = 'palabra';
        caja.appendChild(document.createElement('span')).textContent = palabra;
      });
      gsap.from(titulo.querySelectorAll('.palabra > span'), {
        yPercent: 115, rotation: 6, transformOrigin: '0 100%', duration: 0.9, ease: 'expo.out', stagger: 0.06,
        scrollTrigger: alVer(titulo, 'top 90%')
      });
      deshacer.push(function () { titulo.textContent = texto; });
    });

    /* Problema: tarjetas en 3D, cifras que suben y gráficas que crecen */
    gsap.from('.dato', { y: 70, opacity: 0, duration: 1, ease: 'expo.out', stagger: 0.13, clearProps: 'transform,opacity', scrollTrigger: alVer('.datos', 'top 82%') });
    todos('.num').forEach(function (num) {
      var meta = parseFloat(num.getAttribute('data-contar'));
      var decimales = Number(num.getAttribute('data-dec') || 0);
      var cuenta = { v: 0 };
      var final = num.textContent;
      num.textContent = formatear(0, decimales);
      gsap.to(cuenta, {
        v: meta, duration: 2, delay: 0.25, ease: 'power3.out', scrollTrigger: alVer(num.closest('.dato'), 'top 82%'),
        onUpdate: function () { num.textContent = formatear(cuenta.v, decimales); }
      });
      deshacer.push(function () { num.textContent = final; });
    });
    gsap.from('.barra-dato i', { scaleX: 0, duration: 1.6, delay: 0.45, ease: 'expo.out', stagger: 0.18, scrollTrigger: alVer('.dato-colombia', 'top 82%') });
    todos('.barra-dato').forEach(function (barraDato, i) {
      var destello = crear('b', 'barra-destello', barraDato);
      gsap.fromTo(destello, { xPercent: -120 }, { xPercent: 520, duration: 1.4, delay: 1.5 + i * 0.2, ease: 'power2.inOut', repeat: 1, repeatDelay: 1.2, scrollTrigger: alVer('.dato-colombia', 'top 82%') });
      deshacer.push(function () { destello.remove(); });
    });
    gsap.from('.tercio svg', { y: 36, scale: 0.4, opacity: 0, duration: 0.8, delay: 0.35, ease: 'back.out(2.2)', stagger: 0.12, scrollTrigger: alVer('.dato-tercio', 'top 82%') });
        gsap.from('.agrava h3, .agrava li', { x: -48, opacity: 0, duration: 0.8, ease: 'expo.out', stagger: 0.14, scrollTrigger: alVer('.agrava', 'top 90%') });
    gsap.from('.solucion-texto > p', { y: 28, opacity: 0, duration: 0.8, ease: 'expo.out', stagger: 0.1, scrollTrigger: alVer('.solucion-texto', 'top 78%') });

    /* Solución: las cuatro piezas vuelan en 3D hasta juntarse */
    var reunir = document.querySelector('.reunir');
    if (c.amplio) {
      var lado = function () { return Math.min(110, Math.max(14, (window.innerWidth - 900) * 0.17)); };
      var sueltas = [
        { x: -36, y: -150, rotationX: 48, rotationY: -55, rotation: -10 },
        { x: lado, y: -80, rotationX: 36, rotationY: 58, rotation: 9 },
        { x: -28, y: 110, rotationX: -42, rotationY: -48, rotation: 8 },
        { x: lado, y: 170, rotationX: -52, rotationY: 50, rotation: -9 }
      ];
      reunir.style.setProperty('--p', '0');
      var union = gsap.timeline({
        scrollTrigger: {
          trigger: reunir, start: 'top 88%', end: 'top 30%', scrub: 0.7, invalidateOnRefresh: true,
          onUpdate: function (s) { reunir.style.setProperty('--p', s.progress.toFixed(3)); }
        }
      });
      todos('.pieza').forEach(function (pieza, i) {
        union.from(pieza, Object.assign({ z: -300, transformPerspective: 1100, ease: 'power2.out' }, sueltas[i]), 0);
      });
      union.from('.reunir-marca img', { scale: 0, rotation: -140, ease: 'back.out(2)' }, 0.25);
      deshacer.push(function () { reunir.style.removeProperty('--p'); });
    } else {
      gsap.from('.pieza', { y: 60, rotationX: 30, opacity: 0, transformPerspective: 900, duration: 0.8, ease: 'expo.out', stagger: 0.1, scrollTrigger: alVer(reunir) });
    }
    gsap.from('.pieza img', { scale: 0, rotation: -60, duration: 0.7, ease: 'back.out(2.4)', stagger: 0.1, scrollTrigger: alVer(reunir, 'top 50%') });

    /* Funciones: los celulares se despliegan al llegar */
    gsap.fromTo('.roles .rol', { y: 24, opacity: 0 }, { y: 0, opacity: 1, duration: 0.6, ease: 'back.out(1.8)', stagger: 0.07, clearProps: 'transform,opacity', scrollTrigger: alVer('.vitrina', 'top 96%') });
    gsap.fromTo('.panel:not([hidden]) .funcion', { x: -70, opacity: 0 }, { x: 0, opacity: 1, duration: 0.9, ease: 'expo.out', stagger: 0.09, clearProps: 'transform,opacity', scrollTrigger: alVer('.vitrina', 'top 76%') });
    gsap.fromTo('.panel:not([hidden]) .funcion > .icono', { scale: 0 }, { scale: 1, duration: 0.7, delay: 0.25, ease: 'back.out(2.4)', stagger: 0.09, clearProps: 'transform', scrollTrigger: alVer('.vitrina', 'top 76%') });
    gsap.from('.lamina:not(.ajena) .celular', {
      y: 130, rotationX: 34, rotationZ: -6, scale: 0.78, duration: 1.2, ease: 'expo.out', stagger: 0.1,
      clearProps: 'transform', scrollTrigger: alVer('.vitrina', 'top 74%')
    });

    /* Tecnologías y equipo: tarjetas que giran hasta su lugar */
    /* Tecnologías: solo deslizamientos; el texto nunca se gira ni se estira */
    gsap.from('.tec li', { x: 90, opacity: 0, duration: 0.85, ease: 'expo.out', stagger: 0.13, clearProps: 'transform,opacity', scrollTrigger: alVer('.tec') });
    gsap.from('.tec-icono', { scale: 0, rotation: -90, duration: 0.7, delay: 0.2, ease: 'back.out(2.2)', stagger: 0.13, clearProps: 'transform', scrollTrigger: alVer('.tec') });
    gsap.from('.etiquetas span, .tec li > p:not(.etiquetas)', { y: 14, opacity: 0, duration: 0.5, delay: 0.35, ease: 'power3.out', stagger: 0.045, clearProps: 'transform,opacity', scrollTrigger: alVer('.tec') });
    /* Fotos: dos telones que suben y descubren el retrato; nunca giro ni escala */
    var alEquipo = function () { return alVer('.integrantes', 'top 82%'); };
    gsap.from('.integrantes li', { y: 90, opacity: 0, duration: 0.9, ease: 'expo.out', stagger: 0.18, clearProps: 'transform,opacity', scrollTrigger: alEquipo() });
    todos('.integrantes li').forEach(function (persona, i) {
      var retrato = persona.querySelector('.retrato');
      function capa(clase) {
        var el = retrato.appendChild(document.createElement('span'));
        el.className = clase;
        el.setAttribute('aria-hidden', 'true');
        deshacer.push(function () { el.remove(); });
        return el;
      }
      var segundo = capa('telon telon-aqua');
      var primero = capa('telon telon-azul');
      var marca = primero.appendChild(document.createElement('img'));
      marca.src = 'assets/logo-blanco.png';
      marca.alt = '';
      capa('barrido').style.animationDelay = (2.8 + i * 0.35) + 's';
      var turno = gsap.timeline({ delay: 0.35 + i * 0.18, scrollTrigger: alEquipo() });
      turno.from(marca, { scale: 0.4, opacity: 0, duration: 0.45, ease: 'back.out(2)' })
        .fromTo(primero, { yPercent: 0 }, { yPercent: -101, duration: 0.75, ease: 'power4.inOut' }, 0.5)
        .fromTo(segundo, { yPercent: 0 }, { yPercent: -101, duration: 0.75, ease: 'power4.inOut' }, 0.64)
        .from(retrato.querySelector('img'), { yPercent: 7, duration: 1, ease: 'expo.out', clearProps: 'transform' }, 0.8)
        .from(persona.querySelector('.nombre'), { y: 26, opacity: 0, duration: 0.7, ease: 'expo.out', clearProps: 'transform,opacity' }, 0.95);
    });
    gsap.from('.pie-rejilla > *, .pie-final', { y: 40, opacity: 0, duration: 0.8, ease: 'expo.out', stagger: 0.1, scrollTrigger: alVer('.pie', 'top 92%') });
    gsap.from('.ficha > p', { y: 30, opacity: 0, duration: 0.7, ease: 'expo.out', stagger: 0.1, scrollTrigger: alVer('.ficha', 'top 94%') });

    /* Un brillo sigue al puntero sobre las tarjetas, sin inclinarlas */
    if (c.puntero) {
      todos('.dato, .tec li').forEach(function (tarjeta) {
        var brillo = crear('i', 'brillo', tarjeta);
        var suave = { duration: 0.45, ease: 'power3.out' };
        var moverX = gsap.quickTo(brillo, 'x', suave);
        var moverY = gsap.quickTo(brillo, 'y', suave);
        function mover(e) {
          var caja = tarjeta.getBoundingClientRect();
          moverX(e.clientX - caja.left);
          moverY(e.clientY - caja.top);
          tarjeta.classList.add('con-brillo');
        }
        function soltar() { tarjeta.classList.remove('con-brillo'); }
        tarjeta.addEventListener('pointermove', mover);
        tarjeta.addEventListener('pointerleave', soltar);
        deshacer.push(function () {
          tarjeta.removeEventListener('pointermove', mover);
          tarjeta.removeEventListener('pointerleave', soltar);
          brillo.remove();
        });
      });
    }

    return function () { deshacer.forEach(function (f) { f(); }); };
  });

  /* Al cambiar de pestaña cambia la altura: se recalculan las posiciones */
  if ('ResizeObserver' in window) {
    var aviso = null;
    var alto = 0;
    new ResizeObserver(function (entradas) {
      var nuevo = Math.round(entradas[0].contentRect.height);
      if (nuevo === alto) return;
      alto = nuevo;
      window.clearTimeout(aviso);
      aviso = window.setTimeout(function () { ScrollTrigger.refresh(); }, 200);
    }).observe(document.querySelector('.vitrina'));
  }
})();
