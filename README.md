# Ficha de Treino

Aplicativo web para controle de treinos de academia, com acesso para alunos e para o Personal.

**Gestor:** aba Gestão com todos os Personais e alunos, liberação de Personais, transferência de alunos e modelos para todos.

**Aluno:** treino do dia com cronômetro de sessão, descanso automático com vibração e som, isometrias cronometradas, registro de carga e repetições, escala de dor (nos exercícios marcados na ficha), avaliação do esforço ao final, fotos de execução e vídeo de cada exercício, frequência semanal, gráficos de evolução e histórico. O aluno pode criar e editar as próprias fichas.

**Personal:** painel com os alunos da sua carteira (frequência da semana em relação à meta, último treino e alertas de dor, piora nas 24 h, esforço alto, ausência e recados, com botão *Ciente*), fichas de cada aluno, modelos reutilizáveis, evolução, histórico e cadastro de alunos.

Tecnologia: HTML e JavaScript puros, publicados no **GitHub Pages**, com login e banco de dados no **Firebase** (Authentication + Cloud Firestore). As fotos dos exercícios vêm da [Free Exercise DB](https://github.com/yuhonas/free-exercise-db), de domínio público.

---

## Como colocar no ar

### 1. Criar o projeto no Firebase

1. Acesse <https://console.firebase.google.com> com sua conta Google e clique em **Criar um projeto**. Nome sugerido: `ficha-de-treino`. O Google Analytics pode ficar desativado.
2. No menu **Criação → Authentication**, clique em **Vamos começar**, escolha **E-mail/senha**, ative a primeira opção e salve.
3. No menu **Criação → Firestore Database**, clique em **Criar banco de dados**:
   - local: `southamerica-east1 (São Paulo)`;
   - modo: **produção**.
4. Ainda no Firestore, abra a aba **Regras**, apague o conteúdo, cole todo o arquivo [`firestore.rules`](firestore.rules) deste repositório e clique em **Publicar**.
5. Em **Configurações do projeto** (engrenagem) → **Geral** → **Seus apps**, clique no ícone **`</>`** (Web), dê o nome `Ficha de Treino` e clique em **Registrar app**. Copie o bloco `firebaseConfig` que aparece.

### 2. Ligar o app ao Firebase

1. Neste repositório, abra `js/config.js` e clique no lápis (**Edit this file**).
2. Substitua os valores pelos do `firebaseConfig` copiado (apiKey, authDomain, projectId, storageBucket, messagingSenderId, appId).
3. Clique em **Commit changes**.

Esses dados não são secretos; quem protege as informações são as regras do Firestore.

### 3. Publicar no GitHub Pages

1. No repositório, vá em **Settings → Pages**.
2. Em **Source**, escolha **Deploy from a branch**, branch **main**, pasta **/ (root)**, e salve.
3. Após 1 ou 2 minutos, o app fica disponível em `https://pedroreinomartins-hash.github.io/ficha-de-treino/`.
4. No Firebase, em **Authentication → Settings → Domínios autorizados**, adicione `pedroreinomartins-hash.github.io`.

### 4. Definir o gestor (uma única vez)

O gestor vê todos os Personais e alunos, libera novos Personais e transfere alunos.

1. O gestor entra no app (com Google ou e-mail).
2. No Firebase, em **Authentication → Usuários**, copie o **UID do usuário** dele.
3. Em **Firestore Database → Dados**, clique em **Iniciar coleção**, com ID `gestores`.
   - ID do documento: cole o UID;
   - campo: `nome`, tipo string, valor do nome do gestor.
4. O gestor sai do app e entra de novo. Aparece a aba **Gestão**.

### 5. Personais, alunos e vínculo

- **Tornar-se Personal:** o próprio usuário toca em **Meu perfil → Sou Personal**, informa cidade e, se quiser, o CREF, e assina a declaração de habilitação. O app gera o código de convite (ex.: `RAFA27`). Quem é Personal alterna entre **Modo Personal** e **Modo aluno** em Meu perfil. O gestor ainda pode liberar alguém manualmente e revogar acessos em **Gestão → Personais**.
- **Denúncias:** na busca, qualquer aluno pode denunciar um perfil; as denúncias aparecem em **Gestão → Personais**.
- **Vínculo sempre com aceite:**
  - o **aluno solicita** pela busca ou pelo código do Personal, e o Personal aceita ou recusa no painel;
  - o **Personal convida** por e-mail ou cadastrando o aluno, e o aluno aceita ou recusa em **Meu perfil**, marcando a autorização de acesso aos dados (consentimento registrado com data e texto, conforme a LGPD).
  - o **Personal envia o link de convite** (painel **Alunos → Link de convite**, botões *WhatsApp* e *Copiar link*). Quem abre o link cria a conta ou entra, vê quem convidou e, ao aceitar marcando a autorização, já entra na carteira do Personal, sem nova aprovação. O link é fixo e não expira; **Gerar novo link** troca o endereço e o anterior para de funcionar. O convite fica guardado no aparelho durante o cadastro e a confirmação de e-mail. Se o aluno já tiver outro Personal, o app avisa que esse acompanhamento será encerrado.
- **Encerrar:** aluno (Meu perfil) ou Personal (aluno → Cadastro) encerram a qualquer momento; o Personal perde o acesso na hora.
- **Transferir:** o gestor pode mudar o Personal responsável em **Gestão → Alunos → aluno → Cadastro**, com a concordância do aluno.
- **Modelos e visibilidade:** o aluno vê as fichas que ele mesmo criou, as que o Personal montou para ele, os modelos básicos do app e os do gestor (para todos). Os modelos do Personal são privados por padrão; marcando **Disponível para meus alunos** no modelo, eles passam a aparecer para os alunos dele em *Nova ficha → Começar com*. Fichas de um aluno nunca aparecem para outros alunos.
- **Ficha vazia:** começa sem nenhum treino; os treinos A, B, C… são incluídos no editor.

### Perfil público, academias e busca

- O Personal preenche **Meu perfil → Perfil público** (apresentação, especialidades, cidade, bairros, academias, modalidade, preço, contato e CREF opcional) e marca **Aparecer na busca**.
- Com CREF informado, o perfil ganha o selo **CREF**. O gestor pode marcar o CREF como **conferido** (selo verde).
- Academias: o gestor importa do OpenStreetMap por cidade em **Gestão → Academias** (com revisão e sem duplicar as já cadastradas); o Personal também pode sugerir (com preenchimento pelo CEP) e o gestor aprova. Dados do OpenStreetMap: © contribuidores do OpenStreetMap, licença ODbL.
- O aluno usa **Encontrar um Personal**, com filtros por cidade, bairro, academia, especialidade e modalidade. **Alunos nunca aparecem em buscas.**

### Fichas, metas e modelos básicos

- **Atenção ao atualizar:** sempre que `firestore.rules` mudar, cole o arquivo novo em *Firestore Database → Regras* e clique em **Publicar**.
- **Meta semanal editável** (1 a 7 treinos por semana) em cada ficha. Os treinos se alternam em sequência (A, B, A…), sem depender do dia da semana: uma ficha A/B pode ser feita todos os dias.
- **Modelos básicos do app**, disponíveis para todos em *Nova ficha → Começar com*: Full Body básico, Full Body A/B, Superior e Inferior, ABC clássico (peito/ombros/tríceps · dorsal/bíceps · pernas) e Iniciante 2x. Descanso sugerido de 60 s nos compostos e 45 s nos isoladores.
- **Tempos em minutos:** descanso e tempo de exercício são digitados em min:seg (1:00 = 1 minuto; 0:45 = 45 segundos; 2 = 2 minutos).

### Aparência e foto

- **Aparência por modo:** em *Meu perfil → Aparência*, o modo aluno e o modo Personal têm cada um o seu tema (claro, escuro ou automático, que segue o celular) e a sua cor de destaque (laranja, azul, verde-água, roxo ou vermelho), com prévia. Padrão: aluno escuro e laranja; Personal claro e azul. A escolha fica salva na conta.
- **Foto de perfil:** em *Meu perfil*, adicionar da galeria ou câmera (JPG, PNG, WEBP ou HEIC, convertido no aparelho), ajustar o enquadramento arrastando e com zoom, e salvar reduzida (~256 px, guardada no próprio perfil, sem Firebase Storage). Também dá para usar a foto da conta Google ou remover. Conversão de HEIC: biblioteca heic2any (licença MIT, em `js/vendor`). A foto do Personal aparece na busca.

### Corrida

- **Treino de corrida na ficha** (*+ Treino de corrida* no editor), montado em blocos: aquecimento, corrida contínua, intervalado (tiros com recuperação) e desaquecimento, por tempo ou distância, com ritmo opcional.
- **Execução guiada por voz**: anúncio de cada etapa, aviso de 10 segundos, contagem dos 3 últimos segundos e avanço automático. Sem GPS, blocos por distância usam o ritmo para estimar o tempo; sem ritmo, o avanço é manual (botão ou fone).
- **Registro da corrida**: distância, tempo, ritmo calculado, FC média, esforço, dor, tênis e observação. Também há *Registrar corrida avulsa* no Início.
- **Arquivo do relógio**: GPX, TCX ou FIT exportado do Garmin, Polar, Coros, Suunto, Amazfit/Zepp, Strava etc. preenche distância, tempo, data e FC.
- **Evolução**: km por semana, ritmo por corrida, maior distância e alerta quando o volume semanal sobe mais de 10%. **Tênis**: km acumulados e aviso a partir de 600 km.

### Sons e modo segundo plano

- Estilos por modalidade em *Meu perfil → Sons e alertas*: sino suave (padrão da musculação), voz (padrão da corrida), apito ou só vibração; contagem dos 3 últimos segundos e aviso de metade do tempo.
- Durante o treino o app mantém uma sessão de áudio e aparece como player na tela de bloqueio, para continuar avisando com a tela apagada. Em economia de bateria, o sistema ainda pode pausar o navegador.

### Ficha com IA

Em **Fichas → ✦ Criar com IA** (também disponível para o Personal e nos Modelos):

1. **Pedido para a IA:** o usuário preenche objetivo, nível, frequência, duração, local, restrições e preferências, e toca em **Copiar pedido**. O texto já pede à IA a resposta no formato que o app entende.
2. **Colar resposta:** cola o que o ChatGPT, Claude ou Gemini respondeu. O app reconhece treinos, exercícios, séries, repetições, tempo, descanso e observações (também lê listas e tabelas comuns).
3. **Prévia editável:** confere, corrige, inclui ou remove exercícios e cria a ficha.

O app não envia dados a nenhuma IA. A ficha fica marcada como "sugestão de IA" e o Personal do aluno recebe um aviso no painel. A geração automática dentro do app está prevista para o plano Premium.

### Alertas e escala de dor (nov/2026)

- **Ciente:** em *Aluno*, cada alerta tem o botão *Ciente* (e *Ciente de todos*). O alerta some e só volta com um fato novo; o de ausência volta 7 dias depois se o aluno seguir sem treinar. A marcação fica no perfil do aluno e vale em qualquer aparelho.
- **Motivos dos alertas:** dor 5 ou mais num exercício com escala ou na corrida (14 dias), dor pior nas 24 h (14 dias), esforço 9 ou 10 (14 dias), sem treinar há 5 dias ou mais, sem treinos registrados, ficha vencida ou vencendo, volume de corrida acima de 10%, recado do aluno e exercícios pulados (7 dias), ficha criada com IA (14 dias) e aniversário.
- **Escala de dor em qualquer exercício:** na montagem, marque *Avaliar dor neste exercício*; a escala de 0 a 10 aparece só nesses exercícios. A pergunta “Como você ficou depois do treino?” (24 h) só aparece quando o treino teve exercício com escala. Os alertas indicam o exercício.

### Biblioteca, músculos, 1RM e medidas (nov/2026)

Tudo calculado no próprio aparelho, sem custo adicional e sem mudar as regras do Firestore.

- **Biblioteca de exercícios:** *+ Incluir exercício* abre a biblioteca (69 exercícios) com **mapa corporal** de frente e costas. Toque num músculo (ou escolha na lista) e filtre por equipamento (barra, halteres, máquina, polia, peso do corpo, cardio) ou pelo nome. Cada exercício tem fotos, músculo principal e secundários, nível e **passo a passo em português**. Ao escolher, abre o formulário de sempre, já com o nome. O nome livre continua valendo: *Usar o nome “…”*.
- **Passo a passo em português** também no treino, para os exercícios reconhecidos (nomes antigos e variações, como “Puxada alta pela frente” ou “Hip thrust”, são reconhecidos automaticamente).
- **Progresso → Músculos:** mapa de calor com as séries por músculo na semana (navegue pelas semanas anteriores), lista de séries por músculo e aviso de grupos grandes sem estímulo. Músculo secundário conta meia série; corrida e aquecimento não entram.
- **1RM estimado:** em *Gráficos → Carga máxima por exercício*, linha tracejada do 1RM estimado (fórmula de Epley, séries de até 12 repetições), melhor série e cargas sugeridas para ~4, ~8 e ~12 repetições.
- **Progresso → Medidas:** peso, % de gordura e circunferências, com variação desde o registro anterior, gráfico por medida e lista de registros. Ficam no perfil do aluno; o Personal vê e registra em *Aluno → Evolução → Medidas*.
- **Personal:** *Aluno → Evolução* ganhou *Gráficos · Músculos · Medidas*.
- O texto de consentimento do vínculo e a política de privacidade passaram a mencionar as medidas corporais (vale para novos aceites).

### Durante o treino (nov/2026)

- **Carga visível e editável:** cada exercício tem carga de referência, editável direto na ficha (campo *Carga* na lista) e mostrada no treino. Ao salvar o treino, a maior carga usada vira a nova referência.
- **Séries editáveis:** toque numa série já registrada para corrigir carga, repetições ou tempo, ou excluí-la. **✎ Ajustar** muda séries, repetições, carga, descanso e técnica no meio do treino, com opção de salvar também na ficha.
- **Fotos sempre visíveis:** as duas posições do exercício aparecem no card (toque para ampliar); o passo a passo fica em *Como executar*. Miniaturas também na ficha e na lista do treino.
- **Lista do treino (☰) com ✓ e ✕:** ✓ marca o exercício como feito e grava as séries que faltam com a carga e as repetições previstas (toque numa série para corrigir); ✕ pula o exercício. Tocar de novo desfaz. Também há o botão *Pular este exercício*. Os pulados ficam no histórico e aparecem como alerta para o Personal.
- **Técnicas avançadas** (campo *Técnica* do exercício): drop-set e rest-pause/cluster registram blocos extras na mesma série (com pausa curta cronometrada); bi-set e tri-set encadeiam os exercícios sem descanso entre eles; pirâmides, negativa e FST-7 mostram a orientação.
- **Meta semanal:** ao concluir o treino, o app mostra o progresso da semana e parabeniza quando a meta é cumprida.

### Cadastro, avisos e Personal (nov/2026)

- **Data de nascimento** em *Meu perfil* (ou no Cadastro do aluno, pelo Personal). Aviso de aniversário no painel do Personal (7 dias antes) e parabéns ao aluno no dia.
- **Vencimento da ficha** no editor (data livre ou *Usar fim do ciclo*). Aviso ao aluno e ao Personal a partir de 7 dias antes.
- **Treinos de hoje em tempo real:** o painel do Personal lista os treinos concluídos no dia, com esforço e recado; com o app aberto, chega um aviso na hora (também em segundo plano, se os avisos do navegador forem ativados).
- **Personal conduz o treino:** em *Aluno → Fichas → Conduzir treino*, o Personal roda a sessão no próprio celular; os registros vão para o histórico do aluno, marcados como conduzidos pelo Personal.

As melhorias que dependem de notificações push estão em [`ROADMAP.md`](ROADMAP.md).

### Comunidades (nov/2026)

- **Criar e entrar:** aluno ou Personal cria a comunidade em *Comunidade → + Criar comunidade* (até 5 por pessoa, até 100 membros). Quem tem o código toca em *Entrar com código*, concorda em participar do ranking e dos desafios e fica aguardando: **o criador aprova ou recusa** em *Membros*.
- **Mural:** recados de até 280 caracteres, reações 👏 🔥 💪, aviso fixado pelo criador. Sem mensagens privadas. Ao concluir o treino, a opção *Compartilhar na comunidade* publica só "concluiu o treino A · 52 min".
- **Ranking:** treinos na semana, no mês, semanas seguidas cumprindo a meta e km de corrida no mês. Só conta treino de pelo menos 15 minutos com alguma série registrada, até 2 por dia. Carga não entra.
- **Desafios:** o criador lança desafios de número de treinos, km de corrida ou semanas cumprindo a meta, com barra de progresso de cada membro.
- **Moderação:** o criador apaga recados, zera o placar ou remove membros, gera novo código e pode passar a comunidade a outro membro ou encerrá-la. Denúncias de recados vão para *Gestão*.
- **Privacidade e limites:** ninguém lê os treinos de outra pessoa; cada app publica só o próprio placar, e as regras do Firestore recusam números implausíveis (mais de 14 treinos na semana, 62 no mês, 300 km na semana, 1.000 km no mês, ou acima de 2 treinos/50 km por dia nos desafios).

### Mapa de músculos por ficha (nov/2026)

- Em *Progresso → Músculos* (e na tela do aluno, para o Personal), o mapa tem o mesmo seletor de fichas dos gráficos (ficha ativa, todas ou uma ficha específica); a escolha vale para os dois.
- **Realizado:** séries feitas por músculo, no período escolhido (semana navegável, últimas 4 ou 8 semanas, ciclo da ficha ou datas à escolha; em vários períodos, média por semana); com uma ficha escolhida, cada barra mostra também o previsto ("4 / 5") e um traço marcando a meta.
- **Previsto na ficha:** mapa e séries semanais que a ficha prevê, estimados pela sequência dos treinos e pela meta semanal, com aviso de músculos principais sem estímulo.

### Aulas com o Personal (nov/2026)

- **Contratos e horários:** em *Aulas → Contratos* (modo Personal), cadastre os planos (mensal, trimestral, semestral; à vista ou em parcelas mensais, escolhendo o número de parcelas, de 2 até o número de meses do plano) e o contrato de cada aluno com os horários fixos (dia, hora, duração e local). As aulas das próximas 4 semanas são geradas sozinhas.
- **Dupla:** no máximo 2 alunos no mesmo horário, e só no mesmo local; o app recusa um terceiro aluno ou local diferente.
- **Presença com dois checks:** o aluno faz check-in (de 1 h antes até 24 h depois da aula) e o Personal confirma. Com só um check, a aula fica "aguardando confirmação" nas pendências do Personal.
- **Faltas:** o aluno toca em "Não vou poder ir" e escolhe o motivo. Com 12 h ou mais de antecedência e justificativa aceita, gera **crédito de reposição válido por 30 dias**; com menos de 12 h, só como exceção do Personal. O banco calcula a antecedência, sem depender do celular.
- **Reposições:** créditos, pedidos do aluno ("terça ou quinta à tarde") e agendamento num horário livre ou vaga de dupla.
- **Editar e cancelar contrato:** *Editar* troca os horários fixos e a data de término (as aulas futuras sem registro são refeitas com os horários novos). *Cancelar contrato* remove as aulas futuras sem registro e, por padrão, dá baixa ("Cancelado") nas cobranças em aberto; o contrato vai para "Cancelados e encerrados" e o aluno o vê em "Contratos anteriores". Ali, contratos encerrados ou cancelados que ainda tenham cobranças em aberto mostram o botão "Dar baixa nas N cobranças em aberto", e em *Finanças* essas cobranças aparecem marcadas com "contrato cancelado/encerrado". Cobranças com "Já paguei" informado pelo aluno não recebem baixa automática.
- **Pagamento não recebido:** quando o aluno informa "Já paguei", o Personal pode *Confirmar recebimento*, *Dar baixa* ou tocar em **Não recebi** (observação opcional). A cobrança volta a ficar em aberto, o aluno vê o aviso em Pagamentos e no Início e pode pagar ou informar de novo; o Personal vê "informado novamente".
- **Baixa de cobrança:** em *Finanças*, "Dar baixa" marca a cobrança como **Cancelada** (com observação opcional); ela sai do previsto e do em aberto, e pode ser desfeita.
- **Renovações:** aviso 15 dias antes do fim; "Renovar" cria o novo contrato com reajuste opcional e gera as novas mensalidades.
- **Pagamentos:** mensalidades geradas pelo contrato; o aluno paga com **Pix copia e cola ou QR Code** (gerado no celular com a chave do Personal) e toca em "Já paguei"; o Personal confirma ou registra manualmente (Pix, dinheiro, cartão, transferência) e emite **recibo em PDF**. O app não processa pagamentos.
- **Painel "Hoje"** do Personal: aulas do dia (duplas agrupadas) e pendências (avisos de falta, presenças a resolver, pedidos de reposição, renovações, pagamentos informados ou atrasados).

### Exercícios combinados (nov/2026)

- No editor da ficha, o botão **+ Combinar com o próximo** entre dois exercícios junta-os num grupo, mostrado numa moldura: 2 exercícios = **bi-set**, 3 = **tri-set**, 4 ou mais = **série gigante**; com descanso entre exercícios, vira **circuito**.
- **Ajustar** no grupo define as **rodadas** (cada exercício faz uma série por rodada), o **descanso entre exercícios** e o **descanso entre rodadas**.
- Na execução, a tela mostra "rodada 2 de 3 · exercício 1 de 2", passa sozinha ao próximo exercício do grupo e aplica o descanso certo. Mover um exercício com ↑/↓ reordena dentro do grupo sem desfazê-lo.
- Fichas antigas com a técnica bi-set/tri-set são convertidas automaticamente ao abrir.

### Exportar em PDF (nov/2026)

- **Ficha de treino:** botão *Exportar PDF* no topo da ficha (aluno ou Personal). Traz aluno, Personal e CREF, ciclo, meta, vencimento e um quadro por treino com séries, repetições, carga, descanso, técnica e observações.
- **Relatório de progressão:** em *Progresso → Gráficos* (aluno) ou *Aluno → Evolução* (Personal), *Exportar relatório em PDF*. Período de 4, 8 ou 12 semanas, ciclo da ficha ativa ou todo o histórico. Inclui indicadores, frequência semanal com a meta, evolução de carga por exercício (com 1RM estimado e mini gráficos), corrida e lista de sessões. **Registros de dor** só entram se a opção for marcada (desmarcada por padrão).
- O PDF é gerado no próprio celular (jsPDF, em `js/vendor`), sem custo, e abre o menu de compartilhar (WhatsApp, e-mail, salvar). No computador, é baixado.

### Termos e privacidade

`termos.html` e `privacidade.html` são minutas. Preencha os campos entre colchetes (responsável, CNPJ/CPF, endereço, e-mail, prazo de retenção) antes de divulgar o app. No primeiro acesso, cada usuário precisa aceitar os dois documentos.

### 6. Instalar no celular (Android)

Abra o endereço no Chrome, toque em **⋮** e depois em **Instalar app** (ou **Adicionar à tela inicial**). O app abre em tela cheia e funciona mesmo sem internet; os treinos sincronizam quando a conexão voltar.

---

## Estrutura

| Arquivo | Função |
|---|---|
| `index.html` | Página e estilos |
| `js/app.js` | Lógica do app |
| `js/config.js` | Configuração do Firebase |
| `js/exercicios.js` | Fotos e instruções dos exercícios (Free Exercise DB) |
| `js/aulas.js` | Aulas do Personal: contratos, presença, faltas, reposições, renovações, planos, pagamentos e Pix |
| `js/pdf.js` | Exportação da ficha e do relatório de progressão em PDF |
| `js/comunidades.js` | Comunidades: mural, aprovação, ranking e desafios |
| `js/convite.js` | Link de convite do Personal (fixo, aceite direto pelo aluno) |
| `js/recursos.js` | Técnicas avançadas, aniversário, vencimento, avisos ao Personal e condução do treino |
| `ROADMAP.md` | Atualizações futuras combinadas |
| `firestore.rules` | Regras de acesso ao banco |
| `manifest.webmanifest`, `sw.js`, `icons/` | Instalação como app e uso offline |

## Custos

No plano gratuito (Spark), o Firebase permite 50 mil leituras e 20 mil gravações de banco por dia, além de login por e-mail sem custo. É suficiente para dezenas de alunos.
