/* Formulários das iscas (Brevo): envio pelo iframe e campo sempre visível com o teclado do celular aberto. */
(function () {
  var form = document.getElementById('form');
  if (!form) return;
  var botao = document.getElementById('botao');
  var frame = document.getElementById('envio');
  var ok = document.getElementById('ok');
  var enviado = false;
  var calmo = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function mostrar(campo) {
    if (!campo || !form.contains(campo)) return;
    campo.scrollIntoView({ block: 'center', behavior: calmo ? 'auto' : 'smooth' });
  }

  // O teclado leva uns 300 ms para abrir; no navegador do Instagram a página não sobe sozinha.
  form.addEventListener('focusin', function (e) {
    if (e.target.tagName !== 'INPUT') return;
    setTimeout(function () { mostrar(e.target); }, 320);
  });
  if (window.visualViewport) {
    window.visualViewport.addEventListener('resize', function () { mostrar(document.activeElement); });
  }

  form.addEventListener('submit', function () {
    enviado = true;
    botao.disabled = true;
    botao.textContent = 'Enviando…';
  });
  frame.addEventListener('load', function () {
    if (!enviado) return;
    form.style.display = 'none';
    ok.style.display = 'block';
    ok.focus();
    ok.scrollIntoView({ block: 'center' });
  });
})();
