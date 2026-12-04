/* =====================================================================
 * imagem.js — INSPEÇÃO EM IMAGEM ÚNICA (para o grupo do WhatsApp)
 * ---------------------------------------------------------------------
 * Mesmo padrão do app RF: identidade do PDF (faixa EDP, identificação,
 * dados), resumo do checklist por item, não conformidades com evidência
 * e tratativa, registro fotográfico e localização, desenhados num canvas
 * como UMA página contínua em alta resolução (até 2x). Sai em JPEG,
 * pronto para enviar no WhatsApp ou salvar na galeria. O checklist
 * completo, pergunta a pergunta, continua no PDF.
 *
 *   IMAGEM.gerar(id)        -> { blob, nome, largura, altura }
 *   IMAGEM.paraPng(blob)    -> Blob PNG (copiar e colar no WhatsApp Web)
 *   IMAGEM.paraPdf(b, w, h) -> PDF de 1 página (envio como documento, sem perda)
 * ===================================================================== */

const IMAGEM = (function () {

  const W = 1240;                 // largura base (px); sai até 2x = 2480 px
  const M = 48;                   // margem lateral
  const LARG = W - M * 2;
  const FONTE = 'Arial, "Helvetica Neue", Helvetica, sans-serif';
  const C = () => CONFIG.cores;
  const VERMELHO = '#C62828', VERDE = '#2E7D32', CINZA = '#8A97A3';

  function f(ctx, tam, peso) { ctx.font = (peso || 'normal') + ' ' + tam + 'px ' + FONTE; }

  function dataBR(iso) {
    if (!iso) return '-';
    const p = String(iso).slice(0, 10).split('-');
    return p.length === 3 ? p[2] + '/' + p[1] + '/' + p[0] : String(iso);
  }

  /** Quebra o texto em linhas que cabem na largura (respeita \n). */
  function quebrar(ctx, texto, largura, maxLinhas) {
    const linhas = [];
    String(texto == null ? '' : texto).split(/\r?\n/).forEach(par => {
      const palavras = par.split(/\s+/).filter(Boolean);
      if (!palavras.length) { linhas.push(''); return; }
      let atual = '';
      palavras.forEach(p => {
        const teste = atual ? atual + ' ' + p : p;
        if (ctx.measureText(teste).width <= largura) { atual = teste; return; }
        if (atual) linhas.push(atual);
        while (ctx.measureText(p).width > largura && p.length > 1) {
          let k = p.length;
          while (k > 1 && ctx.measureText(p.slice(0, k)).width > largura) k--;
          linhas.push(p.slice(0, k)); p = p.slice(k);
        }
        atual = p;
      });
      if (atual) linhas.push(atual);
    });
    if (maxLinhas && linhas.length > maxLinhas) {
      const l = linhas.slice(0, maxLinhas);
      let u = l[maxLinhas - 1];
      while (u.length > 1 && ctx.measureText(u + '…').width > largura) u = u.slice(0, -1);
      l[maxLinhas - 1] = u + '…';
      return l;
    }
    return linhas;
  }

  function carregarImagem(src) {
    return new Promise((ok, erro) => {
      const img = new Image();
      img.onload = () => ok(img);
      img.onerror = () => erro(new Error('imagem'));
      img.src = src;
    });
  }

  // Imagens já decodificadas (o desenho roda duas vezes: medir e desenhar em alta)
  let CACHE = new Map();
  async function imagemDaFoto(foto) {
    if (!foto || foto.indisponivel || !foto.blob) return null;
    if (CACHE.has(foto)) return CACHE.get(foto);
    const url = URL.createObjectURL(foto.blob);
    let img = null;
    try { img = await carregarImagem(url); } catch (e) { img = null; } finally { setTimeout(() => URL.revokeObjectURL(url), 5000); }
    CACHE.set(foto, img);
    return img;
  }

  async function logoEDP() {
    if (CACHE.has('logo')) return CACHE.get('logo');
    let img = null;
    try {
      if (typeof LOGO_EDP_BASE64 === 'string' && LOGO_EDP_BASE64.length > 100) {
        img = await carregarImagem(LOGO_EDP_BASE64.indexOf('data:') === 0 ? LOGO_EDP_BASE64 : 'data:image/png;base64,' + LOGO_EDP_BASE64);
      } else {
        img = await carregarImagem('assets/edp-logo-neg.png');
      }
    } catch (e) { img = null; }
    CACHE.set('logo', img);
    return img;
  }

  /** Foto centralizada na moldura, sem distorcer (igual ao PDF). */
  function desenharContida(ctx, img, x, y, w, h) {
    ctx.fillStyle = '#F5F7F9'; ctx.fillRect(x, y, w, h);
    if (!img) {
      ctx.strokeStyle = '#C9D2DA'; ctx.setLineDash([8, 6]); ctx.lineWidth = 2; ctx.strokeRect(x + 1, y + 1, w - 2, h - 2); ctx.setLineDash([]);
      f(ctx, 22, 'bold'); ctx.fillStyle = '#4A5763'; ctx.textAlign = 'center';
      ctx.fillText('Foto indisponível', x + w / 2, y + h / 2 + 8); ctx.textAlign = 'left';
      return;
    }
    const e = Math.min(w / img.naturalWidth, h / img.naturalHeight);
    const iw = img.naturalWidth * e, ih = img.naturalHeight * e;
    ctx.drawImage(img, x + (w - iw) / 2, y + (h - ih) / 2, iw, ih);
  }

  function secao(ctx, y, titulo, corHex) {
    ctx.fillStyle = corHex || C().cabecalho; ctx.fillRect(M, y, 8, 34);
    f(ctx, 28, 'bold'); ctx.fillStyle = corHex || C().cabecalho;
    ctx.fillText(titulo, M + 22, y + 27);
    return y + 52;
  }

  /** Linha rótulo | valor (mesma tabela do PDF). */
  function linha(ctx, y, rotulo, valor, opc) {
    opc = opc || {};
    const lr = 300, lv = LARG - lr;
    f(ctx, 23, opc.negrito ? 'bold' : 'normal');
    const linhas = quebrar(ctx, valor === '' || valor == null ? '-' : valor, lv - 32, opc.max || 6);
    const alt = Math.max(54, linhas.length * 31 + 22);
    ctx.fillStyle = '#EEF2F5'; ctx.fillRect(M, y, lr, alt);
    ctx.fillStyle = opc.fundo || '#FFFFFF'; ctx.fillRect(M + lr, y, lv, alt);
    ctx.strokeStyle = C().borda; ctx.lineWidth = 1.5; ctx.strokeRect(M, y, lr, alt); ctx.strokeRect(M + lr, y, lv, alt);
    f(ctx, 22, 'bold'); ctx.fillStyle = C().azulMarinho;
    quebrar(ctx, rotulo, lr - 30, 2).forEach((l, i) => ctx.fillText(l, M + 16, y + 35 + i * 28));
    f(ctx, 23, opc.negrito ? 'bold' : 'normal'); ctx.fillStyle = opc.cor || '#14181F';
    linhas.forEach((l, i) => ctx.fillText(l, M + lr + 16, y + 35 + i * 31));
    return y + alt;
  }

  /** Grade de fotos, 3 por linha, com legenda. */
  async function grade(ctx, y, fotos, rotulo, corBorda) {
    const gap = 18, cw = (LARG - gap * 2) / 3, ch = cw * 0.75;
    for (let i = 0; i < fotos.length; i += 3) {
      for (let j = 0; j < 3 && i + j < fotos.length; j++) {
        const x = M + j * (cw + gap);
        desenharContida(ctx, await imagemDaFoto(fotos[i + j]), x, y, cw, ch);
        ctx.strokeStyle = corBorda; ctx.lineWidth = 2; ctx.strokeRect(x, y, cw, ch);
        f(ctx, 19, 'bold'); ctx.fillStyle = corBorda === C().borda ? C().textoApoio : corBorda;
        const leg = rotulo(i + j) + (fotos[i + j].legenda ? ' - ' + fotos[i + j].legenda : '');
        ctx.fillText(quebrar(ctx, leg, cw, 1)[0], x, y + ch + 28);
      }
      y += ch + 46;
    }
    return y;
  }

  /**
   * Desenha a inspeção. 1ª passada (escala 1) só mede a altura; a 2ª
   * desenha em ALTA RESOLUÇÃO (até 2x), respeitando o limite de memória
   * de canvas do iPhone (~16 milhões de pixels).
   */
  async function desenhar(reg, fotos, trats, escala, altura) {
    escala = escala || 1;
    const canvas = document.createElement('canvas');
    canvas.width = Math.round(W * escala); canvas.height = Math.ceil((altura || 12000) * escala);
    const ctx = canvas.getContext('2d');
    ctx.scale(escala, escala);
    ctx.imageSmoothingEnabled = true; ctx.imageSmoothingQuality = 'high';
    ctx.textBaseline = 'alphabetic';
    ctx.fillStyle = '#FFFFFF'; ctx.fillRect(0, 0, W, canvas.height);

    const ck = reg.checklist || {};
    const ncs = [];
    Object.keys(ck).forEach(item => (ck[item] || []).forEach(q => { if (CONFIG.ehNC(q)) ncs.push({ item: item, q: q }); }));
    const nc = reg.naoConformidade === 'Sim' || ncs.length > 0;

    // ---- Faixa superior (identidade EDP) --------------------------
    ctx.fillStyle = C().azulMarinho; ctx.fillRect(0, 0, W, 150);
    const lg = await logoEDP();
    if (lg) { const h = 58, w = h * lg.naturalWidth / lg.naturalHeight; ctx.drawImage(lg, M, (150 - h) / 2, w, h); }
    ctx.textAlign = 'right';
    f(ctx, 34, 'bold'); ctx.fillStyle = '#FFFFFF';
    ctx.fillText('Relatório de Inspeção de Campo', W - M, 70);
    f(ctx, 20, 'bold'); ctx.fillStyle = '#9FB2BC';
    ctx.fillText('EDP TRANSMISSÃO CONSTRUÇÃO', W - M, 108);
    ctx.textAlign = 'left';
    let y = 186;

    // ---- Selo + data/responsável ----------------------------------
    const selo = nc ? 'COM NÃO CONFORMIDADE' + (ncs.length ? ' (' + ncs.length + ')' : '') : 'SEM NÃO CONFORMIDADE';
    f(ctx, 22, 'bold');
    const ls = ctx.measureText(selo).width + 40;
    ctx.fillStyle = nc ? '#FDECEC' : '#EAF4EB'; ctx.fillRect(M, y, ls, 46);
    ctx.strokeStyle = nc ? '#F0BDBD' : '#B9D9BB'; ctx.lineWidth = 2; ctx.strokeRect(M, y, ls, 46);
    ctx.fillStyle = nc ? VERMELHO : VERDE; ctx.fillText(selo, M + 20, y + 31);
    ctx.textAlign = 'right'; f(ctx, 21); ctx.fillStyle = C().textoApoio;
    ctx.fillText('Inspeção de ' + dataBR(reg.dataInspecao), W - M, y + 18);
    ctx.fillText(quebrar(ctx, reg.responsavel || '-', LARG - ls - 40, 1)[0], W - M, y + 44);
    ctx.textAlign = 'left';
    y += 76;

    // ---- Identificação: LOTE | CANTEIRO | EMPRESA -----------------
    const cols = [
      { r: 'LOTE', v: CONFIG.rotuloLote(reg.lote), l: LARG * 0.14 },
      { r: 'CANTEIRO', v: DB.nomeCanteiro(reg), l: LARG * 0.52 },
      { r: 'EMPRESA', v: DB.nomeEmpresa(reg), l: LARG * 0.34 }
    ];
    f(ctx, 26, 'bold');
    const quebras = cols.map(c => quebrar(ctx, c.v || '-', c.l - 32, 2));
    const altId = quebras.some(q => q.length > 1) ? 112 : 86;
    ctx.fillStyle = '#E9F6F4'; ctx.fillRect(M, y, LARG, altId);
    ctx.strokeStyle = C().verdeAgua; ctx.lineWidth = 2.5; ctx.strokeRect(M, y, LARG, altId);
    let x = M;
    cols.forEach((c, i) => {
      f(ctx, 18); ctx.fillStyle = C().textoApoio; ctx.fillText(c.r, x + 16, y + 28);
      f(ctx, 26, 'bold'); ctx.fillStyle = C().azulMarinho;
      quebras[i].forEach((l, k) => ctx.fillText(l, x + 16, y + 62 + k * 30));
      if (i > 0) { ctx.strokeStyle = '#BFE3DC'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(x, y + 10); ctx.lineTo(x, y + altId - 10); ctx.stroke(); }
      x += c.l;
    });
    y += altId + 30;

    // ---- Dados da inspeção ------------------------------------------
    y = secao(ctx, y, 'Dados da inspeção');
    y = linha(ctx, y, 'Responsável', (reg.responsavel || '-') + (reg.funcaoResponsavel ? '  (' + reg.funcaoResponsavel + ')' : ''), { negrito: true });
    y = linha(ctx, y, 'O que foi inspecionado', DB.itensInspecionados(reg).join('; '));
    if (reg.observacoes) y = linha(ctx, y, 'Observações', reg.observacoes, { max: 12 });
    y += 26;

    // ---- Resumo do checklist (por item) -----------------------------
    const itens = Object.keys(ck).filter(i => (ck[i] || []).length);
    if (itens.length) {
      y = secao(ctx, y, 'Checklist');
      itens.forEach(item => {
        const lista = ck[item];
        const nNC = lista.filter(q => CONFIG.ehNC(q)).length;
        const nNA = lista.filter(q => q.resposta === 'NA').length;
        const nOK = lista.filter(q => CONFIG.ehConforme(q)).length;
        const base = nOK + nNC;
        const pct = base ? Math.round(nOK * 100 / base) : 100;
        const alt = 96;
        ctx.fillStyle = '#FFFFFF'; ctx.fillRect(M, y, LARG, alt);
        ctx.strokeStyle = C().borda; ctx.lineWidth = 1.5; ctx.strokeRect(M, y, LARG, alt);
        ctx.fillStyle = nNC ? VERMELHO : VERDE; ctx.fillRect(M, y, 8, alt);
        f(ctx, 25, 'bold'); ctx.fillStyle = C().azulMarinho; ctx.fillText(item, M + 26, y + 38);
        f(ctx, 21); ctx.fillStyle = C().textoApoio;
        ctx.fillText(lista.length + ' perguntas  -  ' + nOK + ' conforme(s)  -  ' + nNC + ' NC' + (nNA ? '  -  ' + nNA + ' NA' : ''), M + 26, y + 72);
        ctx.textAlign = 'right'; f(ctx, 34, 'bold'); ctx.fillStyle = nNC ? VERMELHO : VERDE;
        ctx.fillText(pct + '%', W - M - 24, y + 46);
        f(ctx, 16, 'bold'); ctx.fillStyle = C().textoApoio; ctx.fillText('CONFORMIDADE', W - M - 24, y + 72);
        ctx.textAlign = 'left';
        // barra empilhada conforme | NC | NA
        const bx = M + 640, bw = LARG - 640 - 190, by = y + 36, bh = 22;
        const tot = Math.max(1, lista.length);
        let xx = bx;
        [[nOK, VERDE], [nNC, VERMELHO], [nNA, '#C9D2DA']].forEach(([n, cor]) => {
          const w = bw * n / tot; if (!w) return;
          ctx.fillStyle = cor; ctx.fillRect(xx, by, w, bh); xx += w;
        });
        ctx.strokeStyle = C().borda; ctx.strokeRect(bx, by, bw, bh);
        y += alt + 10;
      });
      f(ctx, 19, 'italic'); ctx.fillStyle = '#7A8894';
      ctx.fillText('Checklist completo, pergunta a pergunta, no PDF da inspeção.', M, y + 18);
      y += 48;
    }

    // ---- Não conformidades -----------------------------------------
    if (ncs.length) {
      y = secao(ctx, y, 'Não conformidades identificadas (' + ncs.length + ')', VERMELHO);
      for (let k = 0; k < ncs.length; k++) {
        const n = ncs[k];
        f(ctx, 23);
        const lp = quebrar(ctx, n.q.pergunta, LARG - 190, 6);
        f(ctx, 21, 'italic');
        const lo = n.q.obs ? quebrar(ctx, 'Descrição: ' + n.q.obs, LARG - 56, 4) : [];
        const alt = 60 + lp.length * 31 + (lo.length ? lo.length * 28 + 8 : 0);
        ctx.fillStyle = '#FDECEC'; ctx.fillRect(M, y, LARG, alt);
        ctx.strokeStyle = '#F0BDBD'; ctx.lineWidth = 2; ctx.strokeRect(M, y, LARG, alt);
        ctx.fillStyle = VERMELHO; ctx.fillRect(M, y, 8, alt);
        f(ctx, 22, 'bold'); ctx.fillText('NC ' + (k + 1), M + 28, y + 36);
        f(ctx, 19, 'bold'); ctx.fillStyle = '#5A6672'; ctx.fillText(n.item.toUpperCase(), M + 110, y + 36);
        ctx.textAlign = 'right'; f(ctx, 23, 'bold'); ctx.fillStyle = VERMELHO;
        ctx.fillText('Resposta: ' + n.q.resposta, W - M - 22, y + 36); ctx.textAlign = 'left';
        f(ctx, 23); ctx.fillStyle = '#14181F';
        lp.forEach((l, i) => ctx.fillText(l, M + 28, y + 72 + i * 31));
        f(ctx, 21, 'italic'); ctx.fillStyle = '#3C4650';
        lo.forEach((l, i) => ctx.fillText(l, M + 28, y + 72 + lp.length * 31 + 6 + i * 28));
        y += alt + 14;
        const fsNC = fotos.filter(ft => ft.vinculo && ft.vinculo.item === n.item && ft.vinculo.pergunta === n.q.pergunta);
        if (fsNC.length) y = await grade(ctx, y, fsNC, i => 'Evidência NC ' + (k + 1) + '.' + (i + 1), '#E08A8A');
        // Tratativa (quando registrada)
        const tr = window.TRAT ? trats[TRAT.idNC(reg.id, n.item, n.q.pergunta)] : null;
        const t = tr ? tr.trat : null;
        const sit = t ? t.situacao : 'aberta';
        const pz = window.TRAT ? TRAT.prazo({ situacao: sit, trat: t }, TRAT.hojeISO()) : null;
        const corSit = sit === 'concluida' ? VERDE : sit === 'andamento' ? '#B07000' : VERMELHO;
        f(ctx, 21);
        const lt = [];
        if (t && t.acao) lt.push(['Ação', t.acao + (t.responsavelAcao ? ' - ' + t.responsavelAcao : '')]);
        if (t && t.retorno) lt.push(['Retorno', t.retorno]);
        const lq = lt.map(l => quebrar(ctx, l[1], LARG - 190, 3));
        const altT = 52 + lq.reduce((a, l) => a + l.length * 28 + 4, 0);
        ctx.fillStyle = '#F6F8FA'; ctx.fillRect(M + 20, y, LARG - 20, altT);
        ctx.strokeStyle = '#DDE3E8'; ctx.lineWidth = 1.5; ctx.strokeRect(M + 20, y, LARG - 20, altT);
        ctx.fillStyle = corSit; ctx.fillRect(M + 20, y, 6, altT);
        f(ctx, 19, 'bold'); ctx.fillStyle = '#5A6672'; ctx.fillText('TRATATIVA', M + 42, y + 34);
        ctx.fillStyle = corSit; ctx.fillText(window.TRAT ? TRAT.rotuloSituacao(sit).toUpperCase() : 'ABERTA', M + 160, y + 34);
        if (pz) { ctx.textAlign = 'right'; f(ctx, 19); ctx.fillStyle = (pz.cls === 'vencida' || pz.cls === 'atraso') ? VERMELHO : '#5A6672';
          ctx.fillText(pz.txt.replace(/ · /g, ' - '), W - M - 18, y + 34); ctx.textAlign = 'left'; }
        let yy = y + 66;
        lt.forEach((l, i) => {
          f(ctx, 19, 'bold'); ctx.fillStyle = C().azulMarinho; ctx.fillText(l[0], M + 42, yy);
          f(ctx, 21); ctx.fillStyle = '#14181F';
          lq[i].forEach((s, j) => ctx.fillText(s, M + 150, yy + j * 28));
          yy += lq[i].length * 28 + 4;
        });
        y += altT + 12;
        if (tr && tr.fotos && tr.fotos.length) y = await grade(ctx, y, tr.fotos, i => 'Retorno NC ' + (k + 1) + '.' + (i + 1), '#7FB685');
        y += 14;
      }
      y += 10;
    } else if (reg.naoConformidade === 'Sim' && reg.quais) {
      y = secao(ctx, y, 'Não conformidade', VERMELHO);
      y = linha(ctx, y, 'Quais?', reg.quais, { max: 10, cor: VERMELHO, fundo: '#FDECEC' });
      y += 26;
    }

    // ---- Registro fotográfico geral -----------------------------------
    const gerais = fotos.filter(ft => !ft.vinculo);
    if (gerais.length) {
      y = secao(ctx, y, 'Registro fotográfico (' + gerais.length + (gerais.length === 1 ? ' foto)' : ' fotos)'));
      y = await grade(ctx, y, gerais, i => 'Foto ' + (i + 1), C().borda);
      y += 10;
    }

    // ---- Localização ----------------------------------------------------
    const temCoord = reg.latitude !== null && reg.latitude !== undefined && reg.longitude !== null && reg.longitude !== undefined;
    y = secao(ctx, y, 'Localização');
    y = linha(ctx, y, 'Coordenadas (GPS)', temCoord
      ? (reg.latitude + ', ' + reg.longitude + (reg.precisaoGps ? '  (±' + reg.precisaoGps + ' m)' : ''))
      : (reg.obsGeo || 'Não capturada'));
    if (temCoord && window.MAPA && MAPA.imagemEstatica) {
      let im = CACHE.get('mapa');
      if (im === undefined) {
        let mapa = null;
        try { mapa = await MAPA.imagemEstatica(reg.latitude, reg.longitude, { zoom: 16, largura: 1144, altura: 300, nc: nc }); } catch (e) { mapa = null; }
        im = null;
        if (mapa) { try { im = await carregarImagem(mapa); } catch (e) { im = null; } }
        CACHE.set('mapa', im);
      }
      if (im) {
        y += 14;
        ctx.drawImage(im, M, y, LARG, LARG * 300 / 1144);
        ctx.strokeStyle = C().borda; ctx.lineWidth = 2; ctx.strokeRect(M, y, LARG, LARG * 300 / 1144);
        y += LARG * 300 / 1144;
      }
      f(ctx, 19); ctx.fillStyle = '#0B7F70';
      const txt = 'Google Maps: ' + MAPA.linkGoogle(reg.latitude, reg.longitude).replace('https://', '');
      ctx.fillText(txt, M, y + 32);
      LINK = { x: M, y: y + 12, w: ctx.measureText(txt).width, h: 28, url: MAPA.linkGoogle(reg.latitude, reg.longitude) };
      y += 44;
    }
    y += 24;

    // ---- Faixa inferior -----------------------------------------------
    const altRod = 96;
    ctx.fillStyle = C().azulMarinho; ctx.fillRect(0, y, W, altRod);
    f(ctx, 20); ctx.fillStyle = '#FFFFFF';
    ctx.fillText(quebrar(ctx, 'Inspeção de ' + dataBR(reg.dataInspecao) + '  |  ' + reg.lote + '  |  ' + DB.nomeCanteiro(reg), LARG - 260, 1)[0], M, y + 40);
    ctx.fillStyle = '#9FB2BC';
    ctx.fillText('Emitido em ' + new Date().toLocaleString('pt-BR', { dateStyle: 'short', timeStyle: 'short' }), M, y + 72);
    ctx.textAlign = 'right'; f(ctx, 20, 'bold'); ctx.fillStyle = '#FFFFFF';
    ctx.fillText('Página única', W - M, y + 56);
    ctx.textAlign = 'left';
    y += altRod;

    if (altura) return canvas;                 // 2ª passada: já no tamanho exato
    return { altura: Math.ceil(y) };           // 1ª passada: só a medida
  }

  const MAX_PIXELS = 16000000;                 // limite seguro de canvas no iPhone
  const ESCALA_MAX = 2;
  const ALTURA_MAX = 16000;                    // limite de lado do canvas (px, já na escala)

  function paraBlob(canvas, tipo, qualidade) {
    return new Promise((ok, erro) => {
      const via = () => {
        try {
          const s = canvas.toDataURL(tipo, qualidade), b = atob(s.split(',')[1]);
          const arr = new Uint8Array(b.length); for (let i = 0; i < b.length; i++) arr[i] = b.charCodeAt(i);
          ok(new Blob([arr], { type: tipo }));
        } catch (e) { erro(e); }
      };
      if (canvas.toBlob) canvas.toBlob(bl => (bl && bl.size ? ok(bl) : via()), tipo, qualidade); else via();
    });
  }

  function limpar(t) {
    return String(t || '').normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^A-Za-z0-9]+/g, '-').replace(/^-+|-+$/g, '') || 'SEM';
  }

  let LINK = null;                             // área do link do Google Maps (px, escala 1)

  async function gerar(id) {
    LINK = null;
    const reg = await DB.obterInspecao(id);
    if (!reg) throw new Error('Inspeção não encontrada.');
    const fotos = await DB.listarFotos(id);
    const trats = (window.TRAT && !reg.excluido) ? await TRAT.daInspecao(id).catch(() => ({})) : {};
    CACHE = new Map();
    let canvas, blob;
    try {
      const medida = await desenhar(reg, fotos, trats, 1, 0);
      const escala = Math.max(0.5, Math.min(ESCALA_MAX,
        Math.sqrt(MAX_PIXELS / (W * medida.altura)), ALTURA_MAX / medida.altura));
      canvas = await desenhar(reg, fotos, trats, escala, medida.altura);
      blob = await paraBlob(canvas, 'image/jpeg', 0.92);   // texto nítido mesmo após o envio
    } finally { CACHE = new Map(); }
    const nome = 'Inspecao_' + limpar(reg.lote) + '_' + limpar(DB.nomeCanteiro(reg)) + '_' + reg.dataInspecao + '.jpg';
    return { blob: blob, nome: nome, largura: canvas.width, altura: canvas.height, larguraBase: W, link: LINK };
  }

  async function paraPng(blob) {
    const url = URL.createObjectURL(blob);
    try {
      const img = await carregarImagem(url);
      const c = document.createElement('canvas'); c.width = img.naturalWidth; c.height = img.naturalHeight;
      c.getContext('2d').drawImage(img, 0, 0);
      return await paraBlob(c, 'image/png');
    } finally { URL.revokeObjectURL(url); }
  }

  /**
   * PDF de UMA página com a imagem original (o JPEG entra sem recompressão).
   * No WhatsApp vai como DOCUMENTO: chega exatamente com a mesma qualidade.
   */
  async function paraPdf(blob, largura, altura, link) {
    const dados = new Uint8Array(await blob.arrayBuffer());
    const larguraPt = 595.28;                         // mesma largura de uma folha A4
    const alturaPt = larguraPt * altura / largura;
    const doc = new jspdf.jsPDF({ unit: 'pt', format: [larguraPt, alturaPt], orientation: alturaPt >= larguraPt ? 'p' : 'l', compress: true });
    doc.addImage(dados, 'JPEG', 0, 0, larguraPt, alturaPt, undefined, 'NONE');
    if (link) {
      const k = larguraPt / W;
      doc.link(link.x * k, link.y * k, link.w * k, link.h * k, { url: link.url });
    }
    return doc.output('blob');
  }

  return { gerar: gerar, paraPng: paraPng, paraPdf: paraPdf };
})();

window.IMAGEM = IMAGEM;
