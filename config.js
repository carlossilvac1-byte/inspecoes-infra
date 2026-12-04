/* =====================================================================
 * config.js — ARQUIVO ÚNICO DE PARAMETRIZAÇÃO
 * ---------------------------------------------------------------------
 * Inspeções - Infra | EDP TRANSMISSÃO CONSTRUÇÃO
 *
 * É o único arquivo que precisa ser alterado no dia a dia:
 *   1) Tabela de domínio Lote -> Canteiro -> Empresa (Construtora)
 *   2) Funções/cargos e itens inspecionáveis
 *   3) Limites operacionais (fotos, compressão)
 *
 * NÃO é necessário mexer em app.js, auth.js, db.js, painel.js ou pdf.js
 * para incluir um canteiro, uma empresa ou um lote.
 *
 * Esta versão trabalha SEM servidor: cada inspetor guarda as próprias
 * inspeções no aparelho, emite os PDFs do dossiê e envia a planilha
 * mensal. O código do backend antigo ficou em legado/, caso um dia a
 * obra volte a querer base central.
 * ===================================================================== */

const CONFIG = {

  /* -------------------------------------------------------------------
   * 1. IDENTIFICAÇÃO DA APLICAÇÃO
   * ----------------------------------------------------------------- */
  app: {
    nome: 'Inspeções - Infra | EDP TRANSMISSÃO CONSTRUÇÃO',
    nomeCurto: 'Inspeções Infra',
    obra: 'EDP TRANSMISSÃO CONSTRUÇÃO',
    empresa: 'EDP TRANSMISSÃO CONSTRUÇÃO',
    versao: '4.7.0',
    // Logo oficial da EDP fixa em assets/ (edp-logo-neg.png, edp-simbolo.png
    // e logo-edp-base64.js para o PDF).
    logoOficialNoPacote: true
  },

  /* -------------------------------------------------------------------
   * 1.1 BASE CENTRAL (Supabase)
   * -------------------------------------------------------------------
   * Preencha "url" e "anonKey" com os dados do seu projeto
   * (Supabase > Project Settings > API). A chave "anon" é pública por
   * natureza: quem protege os dados são as regras do banco
   * (banco/supabase.sql). Enquanto estiver com os textos de exemplo,
   * o app funciona no modo local, sem base central.
   * ----------------------------------------------------------------- */
  supabase: {
    url: 'https://tmmwankyqnrapamronuv.supabase.co',
    anonKey: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6InRtbXdhbmt5cW5yYXBhbXJvbnV2Iiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTA5NzU0ODMsImV4cCI6MjEwNjU1MTQ4M30.4tZ_R0ARSGEEL53UuKOCXPqSzymWE__jL_nv2FrjOZ4',
    tabelaUsuarios: 'usuarios',
    tabelaInspecoes: 'inspecoes',
    bucketFotos: 'fotos-inspecao'
  },

  sync: {
    intervaloSegundos: 30,     // envio e recebimento automáticos com o app aberto
    maxTentativas: 5
  },

  /* -------------------------------------------------------------------
   * 2. ACESSO
   * ----------------------------------------------------------------- */
  auth: {
    diasSessaoOffline: 30,     // dias sem internet em que o login continua valendo
    minimoSenha: 8,            // com ao menos uma letra e um número
    funcoes: ['Consultor', 'Analista', 'Especialista', 'Gestor', 'Diretor', 'Outro']
  },

  /* -------------------------------------------------------------------
   * 3. TABELA DE DOMÍNIO — Lote -> Canteiro -> Empresa
   * -------------------------------------------------------------------
   * Estrutura:
   *   'TN02': {
   *      descricao: 'apenas informativo — não aparece nas telas',
   *      canteiros: { 'Nome do Canteiro': ['EMPRESA'] }
   *   }
   *
   * Regras já embutidas no app:
   *   - Canteiros filtrados pelo Lote; Empresas filtradas pelo Canteiro.
   *   - Canteiro com uma única empresa vem pré-selecionado.
   *   - A opção "Outro" é acrescentada automaticamente.
   *   - Lote com "canteiros: {}" fica parametrizável (caso do TN07).
   *   - O usuário só enxerga os lotes aos quais está vinculado.
   *
   * ATENÇÃO: o código do segundo lote é TM05 (com M), conforme a
   * planilha oficial da obra. Não é erro de digitação.
   * ----------------------------------------------------------------- */
  dominios: {
    'TN02': {
      descricao: 'Infraestrutura',
      canteiros: {
        'Canteiro COX - São João do Piauí':        ['Cox'],
        'Canteiro COX - São Francisco':            ['Cox'],
        'Canteiro COX - Paulistana':               ['Cox'],
        'Canteiro POWERCHINA - Canto do Buriti':   ['Power China'],
        'Canteiro POWERCHINA - Gurgueia':          ['Power China'],
        'Canteiro POWERCHINA - Flores':            ['Power China'],
        'Canteiro POWERCHINA - Ribeiro Gonçalves': ['Power China'],
        'Canteiro FERNANDES - Curral Novo':        ['SFernandes']
      }
    },
    'TM05': {
      descricao: 'Infraestrutura',
      canteiros: {
        'Canteiro COX - Rubiataba':                ['Cox'],
        'Canteiro COX - Faina':                    ['Cox'],
        'Canteiro COX - Itapirapuã':               ['Cox'],
        'Canteiro COX - Buriti de Goiás':          ['Cox'],
        'Canteiro COX - São Luís de Montes Belos': ['Cox'],
        'Canteiro CEL ENGENHARIA - Matrinchã':     ['CEL Engenharia']
      }
    },
    'TN07': {
      descricao: 'Infraestrutura',
      canteiros: {}
    },
    'TN13': {
      descricao: 'Infraestrutura',
      canteiros: {
        'Canteiro COX - Ribeiro Gonçalves': ['Cox'],
        'Canteiro COX - Balsas':            ['Cox'],
        'Canteiro COX - Carolina':          ['Cox'],
        'Canteiro COX - Goiatins':          ['Cox'],
        'Canteiro COX - Colinas':           ['Cox'],
        'Canteiro FERNANDES - Colinas':     ['SFernandes']
      }
    }
  },

  /* -------------------------------------------------------------------
   * 4. EMPRESAS (CONSTRUTORAS)
   * -------------------------------------------------------------------
   * Lista mestra, oferecida quando o canteiro escolhido é "Outro".
   * ----------------------------------------------------------------- */
  empresas: [
    'Cox',
    'Power China',
    'SFernandes',
    'CEL Engenharia'
  ],

  /* -------------------------------------------------------------------
   * 5. ITENS INSPECIONÁVEIS (seleção múltipla do formulário)
   * ----------------------------------------------------------------- */
  itensInspecao: [
    'Canteiro',
    'Alojamento',
    'Cozinha/Refeitório',
    'Área de vivência',
    'Outros'
  ],

  // Item que libera o campo de texto livre. Se você renomear a opção na
  // lista acima, troque aqui também.
  itemOutro: 'Outros',

  /* -------------------------------------------------------------------
   * 5.1 CHECKLIST SIM / NÃO / NA POR ITEM INSPECIONADO
   * -------------------------------------------------------------------
   * Ao marcar o item no formulário, abre a lista de verificação abaixo
   * dele. Todas as perguntas do item marcado são de resposta obrigatória.
   *
   * - A chave precisa ser IGUAL ao nome do item em "itensInspecao".
   * - Item sem entrada aqui (Área de vivência, Outros) não abre lista.
   * - Para incluir/alterar/remover pergunta basta editar a lista.
   * - Resposta NÃO marca a inspeção como "Não conformidade = Sim" e
   *   acrescenta a pergunta no campo "Quais?".
   * - Inspeção já salva mantém as perguntas da época em que foi feita;
   *   a lista nova vale para as inspeções novas.
   * - Regra geral: SIM = conforme e NÃO = não conformidade (abre NC).
   * - Perguntas escritas na forma negativa (ex.: "Foi identificado
   *   assédio?") entram em "perguntasInvertidas": nelas é o SIM que abre
   *   a NC. O app inverte as cores e a evidência sozinho.
   * ----------------------------------------------------------------- */
  checklists: {
    'Canteiro': [
      'Existem extintores de acordo com os riscos? Estão devidamente distribuídos?',
      'Possui Controle de Pragas e Vetores?',
      'Possui Kit de mitigação Ambiental?',
      'Possui sistema de CFTV?',
      'Possui Cercamento/Muro?',
      // --- Checklist EDP - Canteiro de Obra e Frente de Serviço (inspeção mensal) ---
      'Existem contentores de apoio administrativo, separados, para prestadores de serviços e para a fiscalização, equipados com aparelhos de ar condicionado a funcionar corretamente, e em bom estado de arrumação e limpeza?',
      'As estruturas metálicas e contentores, das instalações sociais ou de apoio, estão ligadas à terra?',
      'Existem instalações para vestiários com cacifos para arrumação de roupa, de dimensão e quantidade adequados ao nº de utilizadores, e equipados com aparelhos de ar condicionado a funcionar corretamente?',
      'Existem espaços para refeições e repouso no estaleiro, equipados com aparelhos de ar condicionado a funcionar corretamente?',
      'No estaleiro, existe água potável para beber à disposição dos trabalhadores, incluindo todas as frentes de trabalho?',
      'Existem instalações sanitárias no estaleiro de apoio e nas frentes de obra, em quantidade suficiente para o nº de trabalhadores, devidamente mantidas e em bom estado de conservação e limpeza?',
      'No estaleiro de apoio existem lavatórios/tanques para a higiene pessoal dos trabalhadores ou sistema alternativo?',
      'Existe energia elétrica no estaleiro de apoio ou gerador elétrico?',
      'O gerador elétrico possui quadro com proteção diferencial adequada e está ligado à terra?',
      'A instalação elétrica do estaleiro está em bom estado, possui quadro elétrico com proteção diferencial e ligação à terra?',
      'Os quadros elétricos e armários de distribuição são estanques, têm os circuitos devidamente identificados e colocados em local protegido de choques?',
      'Os quadros elétricos e armários de distribuição têm ligação à terra, e estão equipados com dispositivos de corte geral e de proteção diferencial?',
      'Os condutores aéreos e subterrâneos encontram-se devidamente protegidos?',
      'As extensões elétricas e de gambiarras têm isolamento em bom estado de conservação?',
      'A documentação, de afixação obrigatória, está afixada no estaleiro (Comunicação Prévia à ACT, Planta de Emergência do estaleiro, nomeação dos coordenadores de segurança, lista do pessoal em obra, etc.)?',
      'O Plano de Segurança e Saúde, aprovado para a obra, está acessível a todos os trabalhadores no estaleiro?',
      'O estaleiro de apoio encontra-se devidamente vedado, organizado e limpo?',
      'Existe plano de emergência do estaleiro e é do conhecimento geral?',
      'Existem equipamentos para prestação de 1º socorros, no estaleiro e nas frentes de obra?',
      'Os materiais estão corretamente arrumados nos locais identificados para o efeito, separados dos resíduos?',
      'Os produtos/substâncias perigosas estão armazenados em locais adequados e arejados, devidamente organizados e identificados?',
      'Existem medidas de contenção de derrames de produtos químicos ou substâncias perigosas, em quantidade suficiente?',
      'Os acessos ao estaleiro e às diversas frentes de obra estão em condições de circulação e devidamente sinalizados (sinalização de trânsito, máquinas em movimento, etc.)?',
      'Nas diversas frentes de obra, existe sinalização adequada aos perigos existentes e está colocada em local visível (ex.: risco de queda, outros perigos, uso obrigatório de EPIs, etc.)?',
      'Existe uma ambulância, completamente equipada (tripulantes e equipamento), de acordo com a legislação e regulamentação nacional ou com as especificações H&S da EDPR, sendo que prevalece a mais restritiva?',
      'Existe um ambulatório, completamente equipado (pessoal e equipamento), de acordo com a legislação e regulamentação nacional ou com as especificações H&S da EDPR, sendo que prevalece a mais restritiva?',
      'Estão a ser realizadas formações de indução para novos trabalhadores pelo Responsável H&S local do Empreiteiro / Coordenador de H&S? Os registos estão disponíveis?',
      'As conversações sobre segurança estão a ser realizadas periodicamente pelo Responsável H&S local do Empreiteiro / Coordenador H&S a todos os funcionários da obra?',
      'Foi identificada na frente de trabalho qualquer tipo de abuso, assédio ou discriminação?',
      'É respeitado o período máximo de jornada de trabalho de 10h?',
      'É respeitado o período mínimo de descanso para almoço de 1h?',
      'É respeitado o intervalo mínimo entre jornadas de 11h?'
    ],
    'Alojamento': [
      'Existe Política de Convivência?',
      'A Política de Convivência está devidamente exposta e é de conhecimento de todos?',
      'Possui Controle de Pragas e Vetores?',
      'Possui controle nominal de alojados por quarto?',
      'Possui sistema de CFTV?',
      'Possui Cercamento/Muro?',
      'Possui vigia?',
      // --- Checklist EDP - Alojamento (NR 24, inspeção mensal) ---
      '24.7.2 Os dormitórios dos alojamentos devem: a) ser mantidos em condições de conservação, higiene e limpeza;',
      '24.7.2 Os dormitórios dos alojamentos devem: b) ser dotados de quartos;',
      '24.7.2 Os dormitórios dos alojamentos devem: c) dispor de instalações sanitárias, respeitada a proporção de 01 (uma) instalação sanitária com chuveiro para cada 10 (dez) trabalhadores hospedados ou fração;',
      '24.7.2 Os dormitórios dos alojamentos devem: d) ser separados por sexo.',
      '24.7.2.1 Caso as instalações sanitárias não sejam parte integrante dos dormitórios, devem estar localizadas a uma distância máxima de 50 m (cinquenta metros) dos mesmos, interligadas por passagens com piso lavável e cobertura.',
      '24.7.3 Os quartos dos dormitórios devem possuir camas e armários.',
      '24.7.3 Os quartos dos dormitórios devem: a) possuir camas correspondentes ao número de trabalhadores alojados no quarto, vedado o uso de 3 (três) ou mais camas na mesma vertical, e ter espaçamentos vertical e horizontal que permitam ao trabalhador movimentação com segurança;',
      '24.7.3 Os quartos dos dormitórios devem: b) possuir colchões certificados pelo INMETRO e os mesmos devem estar na validade, conforme orientação do fabricante, bem como sem deformações aparentes;',
      '24.7.3 Os quartos dos dormitórios devem: c) possuir colchões nas camas, lençóis, fronhas, cobertores e travesseiros limpos e higienizados, adequados às condições climáticas; deve possuir controle de higienização dos mesmos, por meio de planilhas de controle.',
      '24.7.3 Os quartos dos dormitórios devem: d) possuir ventilação natural, devendo esta ser utilizada conjuntamente com a ventilação artificial, levando em consideração as condições climáticas locais;',
      '24.7.3 Os quartos dos dormitórios devem: e) possuir capacidade máxima para 8 (oito) trabalhadores, mesmo que o quarto possua espaço físico.',
      '24.7.3 Os quartos dos dormitórios devem: f) possuir armários e/ou guarda-roupas de modo que todos os colaboradores possam manter suas coisas guardadas e organizadas.',
      '24.7.3 Os quartos dos dormitórios devem: h) possuir conforto acústico conforme NR 17. *Possuir laje ou forro para isolamento entre os cômodos da residência.',
      '24.7.3 Os quartos dos dormitórios devem: g) ter, no mínimo, a relação de 3,00 m² (três metros quadrados) por cama simples ou 4,50 m² (quatro metros e cinquenta centímetros quadrados) por beliche, em ambos os casos incluídas a área de circulação e armário;',
      '24.7.3.1 As camas superiores dos beliches devem ter proteção lateral e escada fixas à estrutura.',
      '24.7.3.2 Os armários dos quartos devem ser dotados de sistema de trancamento e com dimensões compatíveis para a guarda de roupas e pertences pessoais do trabalhador, e enxoval de cama.',
      '24.7.4 Os trabalhadores alojados no mesmo quarto devem pertencer, preferencialmente, ao mesmo turno de trabalho.',
      '24.7.5 Os locais para refeições devem ser compatíveis com os requisitos do item 24.5 desta NR, podendo ser parte integrante do alojamento ou estar localizados em ambientes externos.',
      '24.5.3 Os locais destinados às refeições devem: g) possuir assentos e mesas com superfícies ou coberturas laváveis ou descartáveis, em número correspondente aos usuários atendidos;',
      '24.5.3 Os locais destinados às refeições devem: h) ter água potável disponível;',
      '24.5.3 Os locais destinados às refeições devem: k) possuir recipientes com tampa para descarte de restos alimentares e descartáveis.',
      '24.7.5.1 Quando os locais para refeições não fizerem parte do alojamento, deverá ser garantido o transporte dos trabalhadores.',
      '24.7.5.2 É vedado o preparo de qualquer tipo de alimento dentro dos quartos (apenas na cozinha; caso tenha, está autorizado o preparo de alimentos).',
      '24.7.6 Os alojamentos devem dispor de locais e infraestrutura para lavagem e secagem de roupas pessoais dos alojados ou ser fornecido serviço de lavanderia (tanque e/ou máquina de lavar / tanquinho e varal para estender as roupas).',
      '24.7.7 Os pisos dos alojamentos devem ser impermeáveis e laváveis.',
      '24.7.8 Deve ser garantida coleta de lixo diária, lavagem de roupa de cama, manutenção das instalações e renovação de vestuário de camas e colchões, comprovada através de planilha de controle.',
      '24.7.9 Nos alojamentos deverão ser obedecidas as seguintes instruções gerais de uso: a) os sanitários deverão ser higienizados diariamente; possui planilha de controle para comprovar.',
      '24.7.9 Nos alojamentos deverão ser obedecidas as seguintes instruções gerais de uso: b) é vedada, nos quartos, a instalação e utilização de fogão, fogareiro ou similares;',
      '24.7.10 Os trabalhadores alojados com suspeita de doença infectocontagiosa devem ser submetidos à avaliação médica que decidirá pelo afastamento ou permanência no alojamento. Caso seja afastado, a empresa deverá prover um local seguindo as orientações da NR 24 para alojamento deste colaborador.',
      'NR 10 - Há cabos aparentes ou fiação com emendas ou ligações adaptadas?'
    ],
    'Cozinha/Refeitório': [
      'Existe Manual de operação/procedimento de armazenamento, manipulação e envasamento de alimentos? É de conhecimento de todos?',
      'Os colaboradores que trabalham no Refeitório/Cozinha são treinados nos manuais e procedimentos? Possui lista de presença?',
      'Existe Nutricionista responsável pelo Refeitório/Cozinha?',
      'O cardápio semanal é elaborado pela Nutricionista?',
      // --- Checklist EDP - Refeitório e Cozinha (inspeção mensal) ---
      'A cozinha possui registro e licença do órgão sanitário competente?',
      'A instalação é projetada de forma a possibilitar um fluxo ordenado e sem cruzamentos em todas as etapas de preparação de alimentos?',
      'As portas da área de preparação e armazenamento de alimentos são de fechamento automático?',
      'As aberturas externas das áreas de preparação e armazenamento de alimentos são providas de telas removíveis para impedir o acesso de vetores e pragas?',
      'Os ralos são sifonados e as grelhas possuem dispositivo que permite seu fechamento?',
      'A área de preparação dos alimentos possui iluminação adequada, segundo a ABNT NBR 5413, para que as atividades sejam realizadas sem comprometer a higiene e as características sensoriais dos alimentos?',
      'As luminárias são protegidas contra queda acidental?',
      'Foi elaborado o plano de limpeza e manutenção dos aparelhos de ar condicionado?',
      'A manutenção programada e periódica dos equipamentos do sistema de climatização é registrada e realizada conforme legislação específica?',
      'O acesso à instalação é controlado e independente, não comum a outros usos?',
      'As instalações sanitárias e os vestiários não se comunicam com a área de preparação e armazenamento de alimentos ou refeitórios?',
      'As instalações sanitárias e os vestiários são de uso exclusivo dos manipuladores de alimentos, refeições e utensílios?',
      'As instalações sanitárias possuem lavatórios, papel higiênico, sabonete líquido inodoro antisséptico e toalhas de papel para secagem das mãos?',
      'Os coletores de papel das instalações sanitárias são dotados de tampa e acionados sem contato manual?',
      'A cozinha possui pé-direito mínimo de 2,80 m ou é respeitado o Código de Obras do município?',
      'A cozinha possui revestimento em piso, parede e teto laváveis, impermeáveis e lisos?',
      'O piso, parede e teto são íntegros, conservados, livres de rachaduras, trincas, goteiras, vazamentos, infiltrações, bolores, descascamentos, dentre outros?',
      'A cozinha possui piso antiderrapante?',
      'A cozinha possui cobertura de material resistente ao fogo?',
      'A cozinha possui pia para lavar os alimentos e utensílios?',
      'A cozinha possui lavatório exclusivo para lavagem das mãos, com sabonete líquido inodoro antisséptico, papel toalha e coletor de papel sem contato manual?',
      'A cozinha possui equipamento de refrigeração para preservação dos alimentos?',
      'A cozinha possui instalações elétricas adequadamente protegidas ou embutidas em eletrodutos?',
      'A cozinha fica adjacente ao local para refeições?',
      'É realizada e registrada manutenção programada e periódica dos equipamentos e utensílios?',
      'É realizada a calibração dos instrumentos ou equipamentos de medição?',
      'A área de preparação de alimento é higienizada sempre que necessário e imediatamente após o término do trabalho?',
      'A empresa que realiza serviço de controle de vetores e pragas urbanas fornece comprovante de execução de serviço contendo, no mínimo: a) nome do cliente; b) endereço do imóvel; c) praga alvo; d) grupo químico do produto utilizado; e) nome e concentração de uso do princípio ativo e quantidade do produto aplicado na área; f) nome do responsável técnico com o número do seu registro no conselho correspondente; g) número do telefone do Centro de Informação Toxicológica mais próximo; h) endereço e telefone da empresa especializada?',
      'A empresa responsável pelo controle de vetores e pragas urbanas possui licença da autoridade sanitária e ambiental competente?',
      'É utilizada água potável para manipulação dos alimentos?',
      'O reservatório de água é higienizado, em um intervalo máximo de seis meses, sendo mantidos registros dessa operação?',
      'É realizada análise laboratorial da água para consumo humano através de amostras provenientes dos pontos de distribuição?',
      'São mantidos registros atualizados sobre a característica da água distribuída e disponibilizados para pronto acesso e consulta pública?',
      'Os locais para armazenamento da água mineral envasada são limpos, secos, ventilados, com temperatura adequada e protegidos da incidência direta da luz do sol?',
      'A água mineral envasada é armazenada sobre paletes, estrados e/ou prateleiras?',
      'Os coletores utilizados para depósito dos resíduos das áreas de preparação e armazenamento de alimentos são dotados de tampas acionadas sem contato manual?',
      'Os manipuladores utilizam uniformes limpos e usados exclusivamente nas dependências internas do estabelecimento?',
      'São afixados cartazes de orientação aos manipuladores sobre a correta lavagem e antissepsia das mãos e demais hábitos de higiene, em local de fácil visualização, inclusive nas instalações sanitárias e lavatórios?',
      'Os manipuladores usam cabelos presos e protegidos por rede, unhas curtas e sem esmalte ou base, sem uso de barbas e/ou bigode?',
      'Foi identificada na frente de trabalho qualquer tipo de abuso, assédio ou discriminação?',
      'É respeitado o período máximo de jornada de trabalho de 10h?',
      'É respeitado o período mínimo de descanso para almoço de 1h?',
      'É respeitado o intervalo mínimo entre jornadas de 11h?'
    ]
  },

  /* Perguntas em que a resposta SIM indica NÃO CONFORMIDADE (texto exato). */
  perguntasInvertidas: [
    'Foi identificada na frente de trabalho qualquer tipo de abuso, assédio ou discriminação?',
    'NR 10 - Há cabos aparentes ou fiação com emendas ou ligações adaptadas?'
  ],

  /* -------------------------------------------------------------------
   * 6. LIMITES OPERACIONAIS
   * ----------------------------------------------------------------- */
  limites: {
    maxFotos: 20,
    fotoLadoMaior: 1600,
    fotoAlvoBytes: 300 * 1024,
    fotoQualidadeInicial: 0.82,
    fotoQualidadeMinima: 0.40,
    alertaArmazenamentoPct: 80,
    timeoutGeolocalizacaoMs: 8000,
    diasSemaforoVerde: 30,     // painel: cobertura de canteiros
    diasSemaforoAmarelo: 60
  },

  /* -------------------------------------------------------------------
   * 7. IDENTIDADE VISUAL (espelha o styles.css e alimenta o PDF)
   * ----------------------------------------------------------------- */
  cores: {
    azulMarinho:  '#1A1F2E',   // faixa de cabeçalho e navegação
    cabecalho:    '#12373D',   // cabeçalho alternativo / seções
    fundo:        '#F4F7F9',
    cartao:       '#FFFFFF',
    verdeAgua:    '#26A69A',   // ação primária
    verdeVivo:    '#32D74B',   // realce / item ativo
    texto:        '#1A1F2E',
    textoApoio:   '#5A6672',
    borda:        '#DDE3E8',
    conforme:     '#2E7D32',
    naoConforme:  '#C62828',
    pendente:     '#F9A825'
  }
};

/* ---------------------------------------------------------------------
 * FUNÇÕES AUXILIARES DE DOMÍNIO
 * ------------------------------------------------------------------- */

/** Todos os códigos de lote cadastrados. */
CONFIG.listarLotes = function () {
  return Object.keys(CONFIG.dominios);
};

/**
 * Lotes que o usuário informado pode usar.
 * @param {string[]} lotesDoUsuario - vindo do perfil (usuarios.lotes)
 * @param {boolean} ehAdmin - administrador enxerga todos
 */
CONFIG.lotesPermitidos = function (lotesDoUsuario, ehAdmin) {
  const todos = CONFIG.listarLotes();
  if (ehAdmin) return todos;
  if (!Array.isArray(lotesDoUsuario) || !lotesDoUsuario.length) return [];
  return todos.filter(l => lotesDoUsuario.indexOf(l) !== -1);
};

/** Canteiros de um lote, em ordem alfabética. */
CONFIG.listarCanteiros = function (lote) {
  if (!lote || !CONFIG.dominios[lote]) return [];
  return Object.keys(CONFIG.dominios[lote].canteiros)
    .sort(function (a, b) { return a.localeCompare(b, 'pt-BR'); });
};

/** Empresas vinculadas a um canteiro dentro de um lote. */
CONFIG.listarEmpresas = function (lote, canteiro) {
  if (!lote || !canteiro || !CONFIG.dominios[lote]) return [];
  const lista = CONFIG.dominios[lote].canteiros[canteiro];
  return Array.isArray(lista) ? lista.slice() : [];
};

/**
 * Rótulo do lote exibido nas telas e no PDF: SOMENTE A SIGLA (TN02).
 * O campo "descricao" da tabela de domínio continua disponível para
 * consulta, mas não aparece mais junto do código.
 */
CONFIG.rotuloLote = function (lote) {
  return String(lote || '');
};

/** Perguntas SIM/NÃO de um item inspecionado ([] se o item não tem lista). */
CONFIG.perguntasDoItem = function (item) {
  const l = (CONFIG.checklists || {})[item];
  return Array.isArray(l) ? l.slice() : [];
};

/**
 * Resposta que caracteriza NÃO CONFORMIDADE numa pergunta: 'NÃO' na regra
 * geral; 'SIM' nas perguntas escritas na forma negativa (perguntasInvertidas).
 */
CONFIG.respostaNC = function (pergunta) {
  return (CONFIG.perguntasInvertidas || []).indexOf(pergunta) !== -1 ? 'SIM' : 'NÃO';
};

/** A resposta { pergunta, resposta, ncSe? } é uma não conformidade? */
CONFIG.ehNC = function (q) {
  if (!q || !q.resposta || q.resposta === 'NA') return false;
  return q.resposta === (q.ncSe || CONFIG.respostaNC(q.pergunta));
};

/** A resposta é conforme? (respondida, diferente de NA e não é NC) */
CONFIG.ehConforme = function (q) {
  return !!(q && q.resposta && q.resposta !== 'NA' && !CONFIG.ehNC(q));
};

/** Total de canteiros cadastrados nos lotes informados (base da cobertura). */
CONFIG.totalCanteiros = function (lotes) {
  return (lotes || CONFIG.listarLotes())
    .reduce((soma, l) => soma + CONFIG.listarCanteiros(l).length, 0);
};

window.CONFIG = CONFIG;
