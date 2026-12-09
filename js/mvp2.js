// Espera a que el DOM esté completamente cargado antes de inicializar la v2
document.addEventListener('DOMContentLoaded', () => {
  // Referencias a elementos del editor, alertas, checklist, vistas y botones
  const codeInput = document.getElementById('code-input');
  const alertasCodigo = document.getElementById('alertas-codigo');
  const checklistReto = document.getElementById('checklist-reto');
  const estadoGuardado = document.getElementById('estado-guardado');
  const splitScreen = document.querySelector('.split-screen');
  const btnLimpiar = document.getElementById('btn-limpiar');
  const btnRetoTarjeta = document.getElementById('btn-reto-tarjeta');
  const btnRetoPerfil = document.getElementById('btn-reto-perfil');
  const btnDescargar = document.getElementById('btn-descargar');
  const botonesVista = document.querySelectorAll('[data-vista]');

  // Sale si no estamos en la vista del editor
  if (!codeInput || !alertasCodigo) return;

  // Clave en localStorage y etiquetas comunes a revisar
  const CLAVE_CODIGO = 'html_interactivo_editor_v2';
  const etiquetas = ['h1', 'h2', 'h3', 'p', 'div', 'span', 'strong', 'em', 'ul', 'ol', 'li', 'a', 'button'];

  // Plantilla 1: Tarjeta web sencilla
  const retoTarjeta = `<div style="font-family: Arial, sans-serif; padding: 16px; border: 1px solid #cbd5e1; border-radius: 8px; max-width: 340px;">
  <h1>Mi Tarjeta Web</h1>
  <p>Estoy practicando estructura HTML y vista previa en vivo.</p>
  <ul>
    <li>Título principal</li>
    <li>Párrafo descriptivo</li>
    <li>Lista de puntos</li>
  </ul>
</div>`;

  // Plantilla 2: Mini perfil con lista de aprendizajes
  const retoPerfil = `<section style="font-family: Arial, sans-serif; padding: 16px; background: #f8fafc; border-radius: 8px; max-width: 360px;">
  <h1>Hola, soy estudiante</h1>
  <p>Estoy construyendo mis primeras páginas en el navegador.</p>
  <ul>
    <li>HTML semántico</li>
    <li>Práctica constante</li>
  </ul>
</section>`;

  // Cuenta cuántas veces aparece un patrón en el código
  function contarCoincidencias(texto, patron) {
    const coincidencias = texto.match(patron);
    return coincidencias ? coincidencias.length : 0;
  }

  // Revisa si alguna etiqueta común quedó sin cerrar
  function revisarEtiquetas(codigo) {
    // Excluye bloques <style> y <script> para evitar falsos avisos
    const sinBloques = codigo
      .replace(/<style[\s\S]*?<\/style>/gi, '')
      .replace(/<script[\s\S]*?<\/script>/gi, '');

    const avisos = [];

    etiquetas.forEach((tag) => {
      // Cuenta aperturas y cierres de cada etiqueta
      const aperturas = contarCoincidencias(sinBloques, new RegExp(`<${tag}(\\s[^>]*)?>`, 'gi'));
      const cierres = contarCoincidencias(sinBloques, new RegExp(`</${tag}\\s*>`, 'gi'));

      // Avisa si hay más aperturas que cierres
      if (aperturas > cierres) {
        avisos.push(`Falta cerrar la etiqueta <${tag}> (abiertas: ${aperturas}, cerradas: ${cierres}).`);
      }
    });

    return avisos;
  }

  // Actualiza el mensaje de alertas en pantalla
  function actualizarAlertas() {
    const avisos = revisarEtiquetas(codeInput.value);

    if (avisos.length === 0) {
      // Mensaje cuando no faltan cierres
      alertasCodigo.innerHTML = `<p style="color: #166534; font-weight: 600; margin-top: 0.5rem;">✅ Todo en orden: no se detectan etiquetas comunes sin cerrar.</p>`;
      return;
    }

    // Lista de alertas amigables
    const items = avisos.map((msg) => `<li>${msg}</li>`).join('');
    alertasCodigo.innerHTML = `
      <div style="background: #fef3c7; border: 1px solid #f59e0b; color: #92400e; padding: 0.75rem; border-radius: 0.5rem; margin-top: 0.5rem;">
        <strong>⚠️ Revisa tu código:</strong>
        <ul style="margin-left: 1.25rem; margin-top: 0.35rem;">${items}</ul>
      </div>
    `;
  }

  // Evalúa un checklist básico de elementos HTML en el código actual
  function actualizarChecklist() {
    if (!checklistReto) return;

    const codigo = codeInput.value;
    // Verifica presencia de encabezado, párrafo y lista
    const tieneH1 = /<h1[\s>]/i.test(codigo);
    const tieneP = /<p[\s>]/i.test(codigo);
    const tieneLista = /<(ul|ol)[\s>]/i.test(codigo) && /<li[\s>]/i.test(codigo);

    checklistReto.innerHTML = `
      <p style="font-weight: 700; margin-bottom: 0.35rem;">🎯 Checklist de práctica:</p>
      <ul style="margin-left: 1.25rem;">
        <li>${tieneH1 ? '✅' : '⬜'} Incluye un título principal (<code>&lt;h1&gt;</code>)</li>
        <li>${tieneP ? '✅' : '⬜'} Incluye al menos un párrafo (<code>&lt;p&gt;</code>)</li>
        <li>${tieneLista ? '✅' : '⬜'} Incluye una lista con elementos (<code>&lt;ul&gt;</code> / <code>&lt;li&gt;</code>)</li>
      </ul>
    `;
  }

  // Guarda el código en localStorage y muestra confirmación breve
  function guardarCodigo() {
    localStorage.setItem(CLAVE_CODIGO, codeInput.value);
    if (estadoGuardado) {
      estadoGuardado.textContent = '💾 Guardado en localStorage';
    }
  }

  // Dispara 'input' para que funciones.js actualice el iframe
  function refrescarVistaPrevia() {
    codeInput.dispatchEvent(new Event('input'));
  }

  // Aplica el código seleccionado y sincroniza alertas, checklist y guardado
  function establecerCodigo(nuevoCodigo) {
    codeInput.value = nuevoCodigo;
    refrescarVistaPrevia();
    actualizarAlertas();
    actualizarChecklist();
    guardarCodigo();
  }

  // Cambia la distribución de columnas en .split-screen
  function cambiarVista(modo) {
    if (!splitScreen) return;

    if (modo === 'codigo') {
      // Muestra solo el panel del editor a ancho completo
      splitScreen.style.gridTemplateColumns = '1fr';
      splitScreen.children[0].style.display = 'flex';
      splitScreen.children[1].style.display = 'none';
    } else if (modo === 'vista') {
      // Muestra solo la vista previa a ancho completo
      splitScreen.style.gridTemplateColumns = '1fr';
      splitScreen.children[0].style.display = 'none';
      splitScreen.children[1].style.display = 'flex';
    } else {
      // Restaura la pantalla dividida clásica
      splitScreen.style.gridTemplateColumns = '';
      splitScreen.children[0].style.display = 'flex';
      splitScreen.children[1].style.display = 'flex';
    }
  }

  // Recupera el código guardado al abrir la página si existe
  const codigoGuardado = localStorage.getItem(CLAVE_CODIGO);
  if (codigoGuardado !== null) {
    codeInput.value = codigoGuardado;
    refrescarVistaPrevia();
    if (estadoGuardado) {
      estadoGuardado.textContent = '💾 Guardado en localStorage';
    }
  }

  // Inicializa alertas y checklist al cargar
  actualizarAlertas();
  actualizarChecklist();

  // Actualiza en tiempo real mientras el usuario escribe
  codeInput.addEventListener('input', () => {
    actualizarAlertas();
    actualizarChecklist();
    guardarCodigo();
  });

  // Eventos de los botones de retos y limpieza
  if (btnRetoTarjeta) {
    btnRetoTarjeta.addEventListener('click', () => establecerCodigo(retoTarjeta));
  }

  if (btnRetoPerfil) {
    btnRetoPerfil.addEventListener('click', () => establecerCodigo(retoPerfil));
  }

  if (btnLimpiar) {
    btnLimpiar.addEventListener('click', () => {
      establecerCodigo('');
      codeInput.focus();
    });
  }

  // Eventos de los botones de modo de vista
  botonesVista.forEach((boton) => {
    boton.addEventListener('click', () => cambiarVista(boton.dataset.vista));
  });

  // Descarga un archivo HTML listo para abrir en el navegador
  if (btnDescargar) {
    btnDescargar.addEventListener('click', () => {
      const documentoHtml = `<!DOCTYPE html>
<html lang="es">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Mi práctica - HTML Interactivo</title>
</head>
<body>
${codeInput.value}
</body>
</html>`;

      // Crea y dispara la descarga de mi-pagina.html
      const blob = new Blob([documentoHtml], { type: 'text/html;charset=utf-8' });
      const url = URL.createObjectURL(blob);
      const enlace = document.createElement('a');
      enlace.href = url;
      enlace.download = 'mi-pagina.html';
      enlace.click();
      URL.revokeObjectURL(url);
    });
  }
});