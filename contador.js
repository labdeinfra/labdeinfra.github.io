/* Contador de visitas (GoatCounter): sem cookies e sem carregar o script padrão (gc.zgo.at).
   Cada pedido leva: o caminho da página (sem nada depois do "?"), o domínio de origem, os códigos de campanha
   utm_source, utm_medium e utm_campaign SÓ quando o valor está na lista CAMPANHAS abaixo, uma marca de robô
   (b, 0 ou 153) e um valor aleatório que muda a cada pedido (rnd, evita cache). Valor fora da lista é descartado
   e a visita conta sem ele. Não envia título, largura da tela, outros parâmetros nem o endereço completo de origem.
   Não conta a visita se o navegador enviar Global Privacy Control ou Do Not Track.
   Clique em botão de compra: só quando o destino é EXATAMENTE https://pay.kiwify.com.br + um dos caminhos da lista
   CHECKOUTS (origem e caminho comparados por igualdade; parâmetros e fragmento são ignorados). Manda um evento com
   nome fixo por produto (clique-checkout/<produto>), a marca de robô e o valor aleatório. Nada mais: sem origem,
   sem campanha, sem o endereço do link. Link http, outro domínio, outra porta, subcaminho ou caminho fora da lista
   não gera evento. O envio é em segundo plano (sendBeacon) e não atrasa nem impede a ida
   ao checkout. As mesmas regras valem: sem cookies e nada com GPC ou Do Not Track.
   Inscrição na lista grátis (desde 30/11/2026): quando o form.js recebe sucesso do Brevo numa página com data-origem
   da lista INSCRICOES, manda um evento com nome fixo (inscricao-<origem>), a marca de robô e o valor aleatório.
   Clique no link do diagnóstico (desde 01/12/2026): só nas páginas da lista PONTES, para https://labdeinfra.github.io/diagnostico/;
   manda clique-diagnostico/<página>, a marca de robô e o valor aleatório.
   O endereço do contador e a lista de campanhas ficam SÓ aqui. Avaliação: docs/privacidade-contador-legitimo-interesse.md */
(function () {
  var ENDERECO = 'https://labdeinfra.goatcounter.com/count';
  /* LISTA FECHADA. Para página ou canal novo, acrescente o valor aqui E na tabela
     ~/OpenBot/Shared/lab-de-infra/briefs/2026-11-29-links-com-campanha.md. */
  var CAMPANHAS = {
    utm_source: ['instagram', 'vivaolinux', 'brevo', 'site', 'threads', 'youtube', 'tabnews'],
    utm_medium: ['bio', 'dm', 'comunidade', 'email', 'post', 'shorts', 'anuncio', 'faixa',
                 'raiz', 'labs', 'kits', 'checklist', 'inventario-ti', 'runbook', 'relatorio-incidente',
                 'laboratorio-active-directory', 'analista-de-infraestrutura', 'politica-de-backup', 'logs-linux',
                 'documentacao-de-rede', 'incidente-linux',
                 'porta-em-uso-linux', 'disco-cheio-arquivo-apagado', 'inodes-linux', 'load-average-linux',
                 'erros-boot-linux', 'timer-systemd-rodou', 'ip-route-get', 'dmesg-erros-linux',
                 'guias',
                 'vmstat-linux', 'dominio-dns-windows', 'memoria-free-linux', 'servico-nao-voltou-linux', 'hora-dominio-windows', 'permission-denied-script', 'quem-reiniciou-windows', 'qual-linux-servidor',
                 'como-escrever-relatorio-incidente', 'linha-do-tempo-incidente', 'causa-raiz-incidente', 'relatorio-gestor-1-minuto',
                 'crontab-nao-rodou-linux', 'ssh-recusado-ou-timeout-linux', 'certificado-ssl-expirado-linux', 'teste-restauracao-backup-ti'],  // incidente-linux: oferta P13, publicada em 29/11/2026
    utm_campaign: ['perfil', 'bio-direto', 'dm-lab', 'shorts-desc', 'isca-labs', 'isca-checklist', 'oferta-p13', 'kits', 'anuncio-bio',
                   'guia-inventario', 'guia-runbook', 'guia-relatorio', 'guia-laboratorio-ad', 'guia-analista-infra',
                   'guia-politica-backup', 'guia-logs-linux', 'guia-documentacao-rede',
                   'guia-porta-em-uso-linux', 'guia-disco-cheio-arquivo-apagado', 'guia-inodes-linux', 'guia-load-average-linux',
                   'guia-erros-boot-linux', 'guia-timer-systemd-rodou', 'guia-ip-route-get', 'guia-dmesg-erros-linux',
                   'guias',
                   'guia-vmstat-linux', 'guia-dominio-dns-windows', 'guia-memoria-free-linux', 'guia-servico-nao-voltou-linux', 'guia-hora-dominio-windows', 'guia-permission-denied-script', 'guia-quem-reiniciou-windows', 'guia-qual-linux-servidor',
                   'guia-como-escrever-relatorio-incidente', 'guia-linha-do-tempo-incidente', 'guia-causa-raiz-incidente', 'guia-relatorio-gestor-1-minuto',
                   'guia-crontab-nao-rodou-linux', 'guia-ssh-recusado-ou-timeout-linux', 'guia-certificado-ssl-expirado-linux', 'guia-teste-restauracao-backup-ti']
  };
  /* LISTA FECHADA dos botões de compra: caminho exato do checkout na Kiwify -> nome fixo do evento.
     Produto novo: acrescente aqui. O objeto não tem protótipo, para "/toString" e parecidos não passarem. */
  var ORIGEM_CHECKOUT = 'https://pay.kiwify.com.br';
  var CHECKOUTS = Object.create(null);
  CHECKOUTS['/QD2A2Ru'] = 'p13';
  CHECKOUTS['/SqroGPv'] = 'kit-completo';
  CHECKOUTS['/YENBxM9'] = 'kit-essencial';
  CHECKOUTS['/1CUsKJH'] = 'prompts';
  /* LISTA FECHADA das inscrições medidas (Diretor, 30/11/2026): origem do formulário da lista grátis -> evento
     "inscricao-<origem>". O form.js avisa (evento de página "lab:inscricao") só quando o Brevo responde sucesso.
     O evento leva só o nome, a marca de robô e o valor aleatório: nada do formulário. Origem fora da lista não conta. */
  var INSCRICOES = Object.create(null);
  [
     'busca-porta-em-uso',
     'busca-disco-cheio-arquivo-apagado',
     'busca-inodes',
     'busca-load-average',
     'busca-erros-boot',
     'busca-timer-systemd',
     'busca-ip-route-get',
     'busca-dmesg-erros',
     'busca-vmstat',
     'busca-dominio-dns',
     'busca-memoria-free',
     'busca-servico-nao-voltou',
     'busca-hora-dominio',
     'busca-permission-denied',
     'busca-quem-reiniciou',
     'busca-qual-linux',
     'busca-como-escrever-relatorio',
     'busca-linha-do-tempo',
     'busca-causa-raiz',
     'busca-relatorio-gestor',,
     'busca-crontab-nao-rodou',
     'busca-ssh-recusado-ou-timeout',
     'busca-certificado-ssl-expirado',
     'busca-teste-restauracao-backup',
     'guias',
     'labs'  // isca /labs/ (02/12/2026, pedido de Conteúdo e Produtos)
  ].forEach(function (o) { INSCRICOES[o] = 'inscricao-' + o; });
  function enviar(dados) {
    dados.b = navigator.webdriver ? 153 : 0;
    dados.rnd = Math.random().toString(36).slice(2, 7);
    var partes = [];
    for (var k in dados) if (dados[k] !== '') partes.push(k + '=' + encodeURIComponent(dados[k]));
    var url = ENDERECO + '?' + partes.join('&');
    if (!(navigator.sendBeacon && navigator.sendBeacon(url))) new Image().src = url;
  }
  /* LISTA FECHADA das páginas com o link para /diagnostico/ (Consultoria de TI, decisão do Diretor, 01/12/2026):
     caminho da página onde o clique aconteceu -> nome fixo. Clique em /diagnostico/ vindo de outra página não gera evento. */
  var PONTES = Object.create(null);
  PONTES['/inventario-ti/'] = 'inventario-ti';
  PONTES['/politica-de-backup/'] = 'politica-de-backup';
  function clique(ev) {
    try {
      if (ev.type === 'auxclick' && ev.button !== 1) return;  // só o botão do meio (abrir em outra aba)
      var a = ev.target && ev.target.closest ? ev.target.closest('a[href]') : null;
      if (!a) return;
      var destino = new URL(a.href, location.href);  // origem = protocolo + domínio + porta
      if (destino.origin === location.origin && destino.pathname === '/diagnostico/' && !destino.username && !destino.password) {
        var pagina = Object.prototype.hasOwnProperty.call(PONTES, location.pathname) ? PONTES[location.pathname] : null;
        if (typeof pagina === 'string') enviar({ p: 'clique-diagnostico/' + pagina, e: 'true' });
        return;
      }
      if (destino.origin !== ORIGEM_CHECKOUT || destino.username || destino.password) return;
      if (!Object.prototype.hasOwnProperty.call(CHECKOUTS, destino.pathname)) return;
      var produto = CHECKOUTS[destino.pathname];
      if (typeof produto === 'string') enviar({ p: 'clique-checkout/' + produto, e: 'true' });
    } catch (e) { /* o contador nunca pode atrapalhar o clique */ }
  }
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
    enviar({ p: location.pathname || '/', r: origem, q: q.length ? '?' + q.join('&') : '' });
    // Só escuta o clique; não chama preventDefault nem espera resposta.
    document.addEventListener('click', clique, true);
    document.addEventListener('auxclick', clique, true);
    document.addEventListener('lab:inscricao', function (ev) {
      try {
        var o = ev && ev.detail && ev.detail.origem;
        if (typeof o === 'string' && Object.prototype.hasOwnProperty.call(INSCRICOES, o)) enviar({ p: INSCRICOES[o], e: 'true' });
      } catch (e) { /* o contador nunca pode atrapalhar a inscrição */ }
    });
  } catch (e) { /* o contador nunca pode quebrar a página */ }
})();
