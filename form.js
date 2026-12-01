/* Formulários das iscas (Brevo): envio com a resposta lida e campo sempre visível com o teclado do celular aberto.
   Desde 30/11/2026 (Diretor): o "Quase lá!" só aparece quando o Brevo responde sucesso ({"success": true}); sem essa
   resposta (erro, recusa, rede ou 20 s sem resposta), aparece o aviso de erro e o botão volta. Navegador sem fetch usa o
   envio antigo pelo iframe. Nas páginas com data-origem, a inscrição com sucesso avisa o contador (evento de página
   "lab:inscricao"); quem decide se conta é o contador.js, pela lista fechada dele. Nenhum dado do formulário vai junto. */
(function () {
  var form = document.getElementById('form');
  if (!form) return;
  var botao = document.getElementById('botao');
  var frame = document.getElementById('envio');
  var ok = document.getElementById('ok');

  // ORIGEM (campo oculto do Brevo): "site-labs"/"site-checklist" por padrão; com UTM, utm_source-utm_medium.
  var origemCampo = form.querySelector('input[name="ORIGEM"]');
  if (origemCampo) {
    var q = new URLSearchParams(location.search);
    var fonte = q.get('utm_source');
    if (fonte) {
      var meio = q.get('utm_medium');
      origemCampo.value = (fonte + (meio ? '-' + meio : '')).toLowerCase().replace(/[^a-z0-9._-]/g, '').slice(0, 60);
    }
  }
  var texto = botao.textContent;
  var calmo = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var caixa = form.closest ? form.closest('[data-origem]') : null;
  var origem = caixa ? caixa.getAttribute('data-origem') : '';
  var erro = document.getElementById('erro');
  if (!erro) {
    erro = document.createElement('p');
    erro.className = 'erro';
    erro.id = 'erro';
    erro.setAttribute('role', 'alert');
    erro.textContent = 'Não deu certo agora. Confira o e-mail e tente de novo.';
    botao.parentNode.insertBefore(erro, botao.nextSibling);
  }
  erro.hidden = true;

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

  function sucesso(confirmado) {
    form.style.display = 'none';
    ok.style.display = 'block';
    ok.focus();
    ok.scrollIntoView({ block: 'center' });
    if (confirmado === true && origem) {   // só com {"success": true} do Brevo (parecer da Qualidade, 30/11/2026)
      try { document.dispatchEvent(new CustomEvent('lab:inscricao', { detail: { origem: origem } })); } catch (e) { /* nunca atrapalha */ }
    }
  }
  function falhou() {
    enviando = false;
    botao.disabled = false;
    botao.textContent = texto;
    erro.hidden = false;
  }

  var moderno = !!(window.fetch && window.FormData && window.URLSearchParams && window.AbortController);
  var enviando = false, antigo = false;
  form.addEventListener('submit', function (ev) {
    if (!moderno) {   // envio antigo: o iframe recebe a resposta, que não dá para ler
      antigo = true;
      botao.disabled = true;
      botao.textContent = 'Enviando…';
      return;
    }
    ev.preventDefault();
    if (enviando) return;
    enviando = true;
    erro.hidden = true;
    botao.disabled = true;
    botao.textContent = 'Enviando…';
    var dados = new URLSearchParams(new FormData(form));
    dados.append('isAjax', '1');
    var ctrl = new AbortController();
    var prazo = setTimeout(function () { ctrl.abort(); }, 20000);
    fetch(form.action, { method: 'POST', body: dados, mode: 'cors', credentials: 'omit', signal: ctrl.signal })
      .then(function (r) { return r.ok ? r.json() : null; })
      .then(function (j) { clearTimeout(prazo); if (j && j.success === true) sucesso(true); else falhou(); })
      .catch(function () { clearTimeout(prazo); falhou(); });
  });
  frame.addEventListener('load', function () {
    if (antigo) sucesso(false);   // envio antigo: mostra o "Quase lá!", mas não avisa o contador
  });
})();
