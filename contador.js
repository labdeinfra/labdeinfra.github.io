/* Contador de visitas (GoatCounter): sem cookies e sem carregar o script padrão (gc.zgo.at).
   Cada pedido leva: o caminho da página (sem nada depois do "?"), o domínio de origem, os códigos de campanha
   utm_source, utm_medium e utm_campaign SÓ quando o valor está na lista CAMPANHAS abaixo, uma marca de robô
   (b, 0 ou 153) e um valor aleatório que muda a cada pedido (rnd, evita cache). Valor fora da lista é descartado
   e a visita conta sem ele. Não envia título, largura da tela, outros parâmetros nem o endereço completo de origem.
   Não conta a visita se o navegador enviar Global Privacy Control ou Do Not Track.
   O endereço do contador e a lista de campanhas ficam SÓ aqui. Avaliação: docs/privacidade-contador-legitimo-interesse.md */
(function () {
  var ENDERECO = 'https://labdeinfra.goatcounter.com/count';
  /* LISTA FECHADA. Para página ou canal novo, acrescente o valor aqui E na tabela
     ~/OpenBot/Shared/lab-de-infra/briefs/2026-11-29-links-com-campanha.md. */
  var CAMPANHAS = {
    utm_source: ['instagram', 'vivaolinux', 'brevo', 'site'],
    utm_medium: ['bio', 'dm', 'comunidade', 'email',
                 'raiz', 'labs', 'kits', 'checklist', 'inventario-ti', 'runbook', 'relatorio-incidente',
                 'laboratorio-active-directory', 'analista-de-infraestrutura', 'politica-de-backup', 'logs-linux',
                 'documentacao-de-rede'],
                 /* a página da oferta entra aqui no mesmo commit em que ela for publicada (publicar.sh --oferta) */
    utm_campaign: ['perfil', 'isca-labs', 'isca-checklist', 'oferta-p13', 'kits',
                   'guia-inventario', 'guia-runbook', 'guia-relatorio', 'guia-laboratorio-ad', 'guia-analista-infra',
                   'guia-politica-backup', 'guia-logs-linux', 'guia-documentacao-rede']
  };
  try {
    if (location.protocol !== 'https:' || location.hostname !== 'labdeinfra.github.io') return;
    if (document.visibilityState === 'prerender' || window.top !== window.self) return;
    if (navigator.globalPrivacyControl === true || navigator.doNotTrack === '1') return;  // pediu para não ser contado
    var busca = new URLSearchParams(location.search), q = [];
    for (var campo in CAMPANHAS) {
      var v = busca.get(campo);
      if (v && CAMPANHAS[campo].indexOf(v) > -1) q.push(campo + '=' + v);
    }
    var origem = '';
    if (document.referrer) {
      var r = new URL(document.referrer);
      if (r.protocol === 'https:' || r.protocol === 'http:') origem = r.origin;
    }
    var dados = { p: location.pathname || '/', r: origem, q: q.length ? '?' + q.join('&') : '',
                  b: navigator.webdriver ? 153 : 0, rnd: Math.random().toString(36).slice(2, 7) };
    var partes = [];
    for (var k in dados) if (dados[k] !== '') partes.push(k + '=' + encodeURIComponent(dados[k]));
    var url = ENDERECO + '?' + partes.join('&');
    if (!(navigator.sendBeacon && navigator.sendBeacon(url))) new Image().src = url;
  } catch (e) { /* o contador nunca pode quebrar a página */ }
})();
