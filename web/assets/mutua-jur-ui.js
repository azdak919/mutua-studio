/**
 * Mutua — jurisdiction chrome
 *
 * Local law first in the UI:
 *  - Territory language = pack uiLang (es for AR, fr for QC, en for NSW, …)
 *  - Platform base English is the HTML shell; CoopTranslate can restore it
 *  - Placeholders & examples from the pack / country (never Ontario on AR)
 *  - Clear jurisdiction header + flags / emblems (incl. subnational without Unicode flags)
 *  - Future packs auto-adapt from path + countryCodes + uiLang + examples
 */
(function (global) {
  'use strict';

  // ── UI chrome strings (Original = pack language) ──────────────────────
  const UI = {
    en: {
      home: '← Home',
      step: 'Step {n} of {total}',
      continue: 'Continue →',
      back: 'Back',
      project: 'Your project',
      projectHint: 'Fill what you know. Bottom right: <strong>Continue</strong>.',
      coopType: 'Co-op type *',
      typeHint: 'Types follow local co-op law for this jurisdiction.',
      typeChoose: '— Choose a type —',
      coopName: 'Co-op name *',
      city: 'Registered office (city) *',
      cityHint: 'Start typing for place suggestions. Region fills in automatically.',
      region: 'Region *',
      sector: 'What kind of work? *',
      sectorChoose: '— Closest match —',
      activity: 'In one line: what do you do? *',
      size: 'Expected size',
      members: 'Members',
      membersHint: 'Who belongs. Boxes follow the type you chose.',
      userMembers: 'User members',
      userMembersHint: 'They use the goods or services.',
      workerMembers: 'Worker members',
      workerMembersHint: 'They work in the co-op.',
      supportMembers: 'Supporting members',
      supportMembersHint: 'They support the project (often no patronage return).',
      shares: 'Number of shares',
      shareValue: 'Share value',
      trial: 'Trial months (workers)',
      org: 'Organization',
      directors: 'Directors',
      term: 'Term length',
      fiscal: 'Fiscal year end',
      docLang: 'Document language',
      includeGuide: 'Include the how-we-work guide (recommended)',
      includeGuideHint: 'Simple day-to-day rules — no jargon.',
      analytics: 'Remember my project type anonymously on this device',
      analyticsHint: 'No co-op name. Nothing is uploaded.',
      almost: 'Almost done',
      almostHint: 'You can <strong>preview</strong>, then <strong>download the handbook</strong>. The file lands in your <strong>Downloads</strong> folder.',
      preview: 'Preview',
      download: 'Download the handbook',
      previewTitle: 'Handbook preview',
      close: 'Close',
      under: 'Under local law',
      law: 'Governing statute',
      change: 'Change',
      titleCreate: 'Start a co-operative',
      draftNote: '',
      softBase: '',
      softEnriched: 'Local data available · design draft for your assembly.',
      officialSource: 'Official source',
    },
    fr: {
      home: '← Accueil',
      step: 'Étape {n} sur {total}',
      continue: 'Continuer →',
      back: 'Retour',
      project: 'Votre projet',
      projectHint: 'Remplissez ce que vous savez. En bas à droite : <strong>Continuer</strong>.',
      coopType: 'Type de coop *',
      typeHint: 'Types selon la loi coopérative de ce territoire.',
      typeChoose: '— Choisissez le type —',
      coopName: 'Nom de la coop *',
      city: 'Ville du siège *',
      cityHint: 'Tapez une ville — suggestions OpenStreetMap. La région se remplit souvent toute seule.',
      region: 'Région *',
      sector: 'Quel genre d’activité ? *',
      sectorChoose: '— Le plus proche —',
      activity: 'En une phrase : que faites-vous ? *',
      size: 'Taille prévue',
      members: 'Membres',
      membersHint: 'Qui fait partie. Les cases suivent le type choisi.',
      userMembers: 'Membres utilisateurs',
      userMembersHint: 'Ils utilisent les biens ou services.',
      workerMembers: 'Membres travailleurs',
      workerMembersHint: 'Ils travaillent dans la coop.',
      supportMembers: 'Membres de soutien',
      supportMembersHint: 'Ils appuient le projet (souvent sans ristourne).',
      shares: 'Nombre de parts',
      shareValue: 'Valeur de la part',
      trial: 'Essai (mois, travailleurs)',
      org: 'Organisation',
      directors: 'Administrateurs',
      term: 'Durée du mandat',
      fiscal: 'Fin d’exercice',
      docLang: 'Langue des documents',
      includeGuide: 'Inclure le guide de fonctionnement (recommandé)',
      includeGuideHint: 'Règles du quotidien — sans jargon.',
      analytics: 'Mémoriser le type de projet anonymement sur cet appareil',
      analyticsHint: 'Pas de nom de coop. Rien n’est envoyé.',
      almost: 'Presque terminé',
      almostHint: 'Vous pouvez <strong>apercevoir</strong>, puis <strong>télécharger le manuel</strong> (dossier Téléchargements).',
      preview: 'Aperçu',
      download: 'Télécharger le manuel',
      previewTitle: 'Aperçu du manuel',
      close: 'Fermer',
      under: 'Sous la loi locale',
      law: 'Loi applicable',
      change: 'Changer',
      titleCreate: 'Créer une coopérative',
      draftNote: '',
      softBase: '',
      softEnriched: 'Données locales disponibles · brouillon d’assemblée.',
      officialSource: 'Source officielle',
    },
    es: {
      home: '← Inicio',
      step: 'Paso {n} de {total}',
      continue: 'Continuar →',
      back: 'Atrás',
      project: 'Su proyecto',
      projectHint: 'Complete lo que sepa. Abajo a la derecha: <strong>Continuar</strong>.',
      coopType: 'Tipo de cooperativa *',
      typeHint: 'Los tipos siguen la ley cooperativa de este territorio.',
      typeChoose: '— Elija un tipo —',
      coopName: 'Nombre de la cooperativa *',
      city: 'Ciudad del domicilio *',
      cityHint: 'Escriba una ciudad — sugerencias OpenStreetMap. La región se completa a menudo sola.',
      region: 'Provincia / región *',
      sector: '¿A qué se dedican? *',
      sectorChoose: '— La opción más cercana —',
      activity: 'En una frase: ¿qué hacen? *',
      size: 'Tamaño previsto',
      members: 'Asociados',
      membersHint: 'Quiénes integran. Las casillas siguen el tipo elegido.',
      userMembers: 'Asociados usuarios',
      userMembersHint: 'Usan los bienes o servicios.',
      workerMembers: 'Asociados trabajadores',
      workerMembersHint: 'Trabajan en la cooperativa.',
      supportMembers: 'Asociados de apoyo',
      supportMembersHint: 'Apoyan el proyecto (a menudo sin retorno).',
      shares: 'Cantidad de cuotas',
      shareValue: 'Valor de la cuota',
      trial: 'Prueba (meses, trabajadores)',
      org: 'Organización',
      directors: 'Consejo / directores',
      term: 'Duración del mandato',
      fiscal: 'Cierre del ejercicio',
      docLang: 'Idioma de los documentos',
      includeGuide: 'Incluir la guía de funcionamiento (recomendado)',
      includeGuideHint: 'Reglas del día a día — sin jerga.',
      analytics: 'Recordar el tipo de proyecto de forma anónima en este dispositivo',
      analyticsHint: 'Sin nombre de coop. Nada se envía.',
      almost: 'Casi listo',
      almostHint: 'Puede <strong>previsualizar</strong> y luego <strong>descargar el manual</strong> (carpeta Descargas).',
      preview: 'Vista previa',
      download: 'Descargar el manual',
      previewTitle: 'Vista previa del manual',
      close: 'Cerrar',
      under: 'Bajo la ley local',
      law: 'Norma aplicable',
      change: 'Cambiar',
      titleCreate: 'Crear una cooperativa',
      draftNote: '',
      softBase: '',
      softEnriched: 'Datos locales disponibles · borrador de asamblea.',
      officialSource: 'Fuente oficial',
    },
    ca: {
      home: '← Inici',
      step: 'Pas {n} de {total}',
      continue: 'Continuar →',
      back: 'Enrere',
      project: 'El vostre projecte',
      projectHint: 'Ompliu el que sapigueu. A baix a la dreta: <strong>Continuar</strong>.',
      coopType: 'Tipus de cooperativa *',
      typeHint: 'Els tipus segueixen la llei de cooperatives d\'aquest territori.',
      typeChoose: '— Trieu un tipus —',
      coopName: 'Nom de la cooperativa *',
      city: 'Municipi del domicili *',
      cityHint: 'Escriviu un municipi: suggeriments d\'OpenStreetMap. La regió s\'omple sovint sola.',
      region: 'Comarca / regió *',
      sector: 'A què us dediqueu? *',
      sectorChoose: '— L\'opció més propera —',
      activity: 'En una frase: què feu? *',
      size: 'Mida prevista',
      members: 'Socis',
      membersHint: 'Qui en forma part. Les caselles segueixen el tipus triat.',
      userMembers: 'Socis usuaris',
      userMembersHint: 'Fan servir els béns o serveis.',
      workerMembers: 'Socis treballadors',
      workerMembersHint: 'Treballen a la cooperativa.',
      supportMembers: 'Socis col·laboradors',
      supportMembersHint: 'Donen suport al projecte (sovint sense retorn).',
      shares: 'Nombre d\'aportacions',
      shareValue: 'Valor de l\'aportació',
      trial: 'Període de prova (mesos, treballadors)',
      org: 'Organització',
      directors: 'Consell rector',
      term: 'Durada del mandat',
      fiscal: 'Tancament de l\'exercici',
      docLang: 'Llengua dels documents',
      includeGuide: 'Incloure la guia de funcionament (recomanat)',
      includeGuideHint: 'Regles del dia a dia, sense argot.',
      analytics: 'Recordar el tipus de projecte de manera anònima en aquest dispositiu',
      analyticsHint: 'Sense nom de cooperativa. No s\'envia res.',
      almost: 'Gairebé a punt',
      almostHint: 'Podeu <strong>previsualitzar</strong> i després <strong>descarregar el manual</strong> (carpeta Baixades).',
      preview: 'Previsualització',
      download: 'Descarregar el manual',
      previewTitle: 'Previsualització del manual',
      close: 'Tancar',
      under: 'D\'acord amb la llei local',
      law: 'Norma aplicable',
      change: 'Canviar',
      titleCreate: 'Crear una cooperativa',
      draftNote: '',
      softBase: '',
      softEnriched: 'Dades locals disponibles.',
      officialSource: 'Font oficial',
    },
    de: {
      home: '← Start',
      step: 'Schritt {n} von {total}',
      continue: 'Weiter →',
      back: 'Zurück',
      project: 'Ihr Vorhaben',
      projectHint: 'Tragen Sie ein, was Sie wissen. Unten rechts: <strong>Weiter</strong>.',
      coopType: 'Genossenschaftstyp *',
      typeHint: 'Typen folgen dem Genossenschaftsrecht dieses Gebiets.',
      typeChoose: '— Typ wählen —',
      coopName: 'Name der Genossenschaft *',
      city: 'Sitz (Ort) *',
      cityHint: 'Ort eingeben — OpenStreetMap-Vorschläge. Region oft automatisch.',
      region: 'Region / Land *',
      sector: 'Tätigkeitsfeld *',
      sectorChoose: '— Nächste Übereinstimmung —',
      activity: 'In einem Satz: Was machen Sie? *',
      size: 'Geplante Größe',
      members: 'Mitglieder',
      membersHint: 'Wer gehört dazu. Kästchen folgen dem gewählten Typ.',
      userMembers: 'Nutzende Mitglieder',
      userMembersHint: 'Nutzen Waren oder Dienste.',
      workerMembers: 'Arbeitende Mitglieder',
      workerMembersHint: 'Arbeiten in der Genossenschaft.',
      supportMembers: 'Fördermitglieder',
      supportMembersHint: 'Unterstützen das Vorhaben.',
      shares: 'Anzahl Anteile',
      shareValue: 'Anteilswert',
      trial: 'Probezeit (Monate)',
      org: 'Organisation',
      directors: 'Vorstand / Aufsicht',
      term: 'Amtsdauer',
      fiscal: 'Geschäftsjahresende',
      docLang: 'Dokumentsprache',
      includeGuide: 'Arbeitsleitfaden einbeziehen (empfohlen)',
      includeGuideHint: 'Alltagsregeln — ohne Jargon.',
      analytics: 'Projekttyp anonym auf diesem Gerät merken',
      analyticsHint: 'Kein Name. Nichts wird hochgeladen.',
      almost: 'Fast fertig',
      almostHint: 'Sie können <strong>vorschauen</strong> und das <strong>Handbuch herunterladen</strong>.',
      preview: 'Vorschau',
      download: 'Handbuch herunterladen',
      previewTitle: 'Handbuchvorschau',
      close: 'Schließen',
      under: 'Nach lokalem Recht',
      law: 'Maßgebliches Gesetz',
      change: 'Ändern',
      titleCreate: 'Genossenschaft gründen',
      draftNote: '',
      officialSource: 'Offizielle Quelle',
    },
    it: {
      home: '← Home',
      step: 'Passo {n} di {total}',
      continue: 'Continua →',
      back: 'Indietro',
      project: 'Il vostro progetto',
      projectHint: 'Compilate ciò che sapete. In basso a destra: <strong>Continua</strong>.',
      coopType: 'Tipo di cooperativa *',
      typeHint: 'I tipi seguono la legge cooperativa di questo territorio.',
      typeChoose: '— Scegliete un tipo —',
      coopName: 'Nome della cooperativa *',
      city: 'Sede legale (città) *',
      cityHint: 'Scrivete una città: compaiono i suggerimenti e la regione si compila da sola.',
      region: 'Regione *',
      sector: 'Settore di attività *',
      sectorChoose: '— Il più vicino —',
      activity: 'In una riga: che cosa fate? *',
      size: 'Dimensione prevista',
      members: 'Soci',
      membersHint: 'Chi ne fa parte. Le caselle seguono il tipo scelto.',
      userMembers: 'Soci utenti',
      userMembersHint: 'Usano i beni o i servizi.',
      workerMembers: 'Soci lavoratori',
      workerMembersHint: 'Lavorano nella cooperativa.',
      supportMembers: 'Soci sostenitori',
      supportMembersHint: 'Sostengono il progetto.',
      shares: 'Numero di quote',
      shareValue: 'Valore della quota',
      trial: 'Periodo di prova (mesi)',
      org: 'Organizzazione',
      directors: 'Amministratori',
      term: 'Durata del mandato',
      fiscal: 'Chiusura dell’esercizio',
      docLang: 'Lingua del documento',
      includeGuide: 'Includere la guida di funzionamento (consigliato)',
      includeGuideHint: 'Regole quotidiane semplici, senza gergo.',
      analytics: 'Ricordare in forma anonima il tipo di progetto su questo dispositivo',
      analyticsHint: 'Nessun nome. Nulla viene inviato.',
      almost: 'Quasi finito',
      almostHint: 'Potete <strong>visualizzare l’anteprima</strong> e poi <strong>scaricare il manuale</strong>.',
      preview: 'Anteprima',
      download: 'Scarica il manuale',
      previewTitle: 'Anteprima del manuale',
      close: 'Chiudi',
      under: 'Secondo la legge locale',
      law: 'Legge applicabile',
      change: 'Modifica',
      titleCreate: 'Fondare una cooperativa',
      draftNote: '',
      officialSource: 'Fonte ufficiale',
    },
    nl: {
      home: '← Start',
      step: 'Stap {n} van {total}',
      continue: 'Doorgaan →',
      back: 'Terug',
      project: 'Uw project',
      projectHint: 'Vul in wat u weet. Rechtsonder: <strong>Doorgaan</strong>.',
      coopType: 'Type coöperatie *',
      typeHint: 'De types volgen het coöperatierecht van dit gebied.',
      typeChoose: '— Kies een type —',
      coopName: 'Naam van de coöperatie *',
      city: 'Statutaire zetel (stad) *',
      cityHint: 'Typ een stad: er verschijnen suggesties en de regio wordt vanzelf ingevuld.',
      region: 'Regio *',
      sector: 'Sector *',
      sectorChoose: '— Dichtstbijzijnde keuze —',
      activity: 'In één zin: wat doet u? *',
      size: 'Verwachte omvang',
      members: 'Leden',
      membersHint: 'Wie erbij hoort. De vakjes volgen het gekozen type.',
      userMembers: 'Gebruikersleden',
      userMembersHint: 'Gebruiken de goederen of diensten.',
      workerMembers: 'Werkende leden',
      workerMembersHint: 'Werken in de coöperatie.',
      supportMembers: 'Steunende leden',
      supportMembersHint: 'Steunen het project.',
      shares: 'Aantal aandelen',
      shareValue: 'Waarde van een aandeel',
      trial: 'Proefperiode (maanden)',
      org: 'Organisatie',
      directors: 'Bestuurders',
      term: 'Duur van het mandaat',
      fiscal: 'Einde van het boekjaar',
      docLang: 'Taal van het document',
      includeGuide: 'De werkgids toevoegen (aanbevolen)',
      includeGuideHint: 'Eenvoudige dagelijkse regels, zonder vakjargon.',
      analytics: 'Het projecttype anoniem onthouden op dit toestel',
      analyticsHint: 'Geen naam. Er wordt niets verstuurd.',
      almost: 'Bijna klaar',
      almostHint: 'U kunt het <strong>voorbeeld bekijken</strong> en daarna het <strong>handboek downloaden</strong>.',
      preview: 'Voorbeeld',
      download: 'Handboek downloaden',
      previewTitle: 'Voorbeeld van het handboek',
      close: 'Sluiten',
      under: 'Volgens het lokale recht',
      law: 'Toepasselijke wet',
      change: 'Wijzigen',
      titleCreate: 'Een coöperatie oprichten',
      draftNote: '',
      officialSource: 'Officiële bron',
    },
    pt: {
      home: '← Início',
      step: 'Etapa {n} de {total}',
      continue: 'Continuar →',
      back: 'Voltar',
      project: 'Seu projeto',
      projectHint: 'Preencha o que souber. Em baixo à direita: <strong>Continuar</strong>.',
      coopType: 'Tipo de cooperativa *',
      typeHint: 'Os tipos seguem a lei cooperativa deste território.',
      typeChoose: '— Escolha um tipo —',
      coopName: 'Nome da cooperativa *',
      city: 'Cidade da sede *',
      cityHint: 'Digite uma cidade — sugestões OpenStreetMap.',
      region: 'Estado / região *',
      sector: 'Que tipo de atividade? *',
      sectorChoose: '— Mais próximo —',
      activity: 'Em uma frase: o que fazem? *',
      size: 'Tamanho previsto',
      members: 'Associados',
      membersHint: 'Quem integra. As caixas seguem o tipo escolhido.',
      userMembers: 'Associados usuários',
      userMembersHint: 'Usam bens ou serviços.',
      workerMembers: 'Associados trabalhadores',
      workerMembersHint: 'Trabalham na cooperativa.',
      supportMembers: 'Associados de apoio',
      supportMembersHint: 'Apoiam o projeto.',
      shares: 'Número de quotas',
      shareValue: 'Valor da quota',
      trial: 'Experiência (meses)',
      org: 'Organização',
      directors: 'Diretoria',
      term: 'Duração do mandato',
      fiscal: 'Fim do exercício',
      docLang: 'Idioma dos documentos',
      includeGuide: 'Incluir o guia de funcionamento (recomendado)',
      includeGuideHint: 'Regras do dia a dia — sem jargão.',
      analytics: 'Lembrar o tipo de projeto anonimamente neste dispositivo',
      analyticsHint: 'Sem nome da coop. Nada é enviado.',
      almost: 'Quase pronto',
      almostHint: 'Pode <strong>pré-visualizar</strong> e <strong>descarregar o manual</strong>.',
      preview: 'Pré-visualizar',
      download: 'Descarregar o manual',
      previewTitle: 'Pré-visualização do manual',
      close: 'Fechar',
      under: 'Sob a lei local',
      law: 'Norma aplicável',
      change: 'Mudar',
      titleCreate: 'Criar uma cooperativa',
      draftNote: '',
      officialSource: 'Fonte oficial',
    },
  };

  /**
   * Legacy short Canadian leaf ids → hierarchical (like au-nsw).
   * Bookmarks ?jur=qc still resolve.
   */
  const LEGACY_LEAF_ALIASES = {
    qc: 'ca-qc',
    on: 'ca-on',
    mb: 'ca-mb',
    bc: 'ca-bc',
    ab: 'ca-ab',
    // « sk » = Slovaquie (ISO 3166) ; Saskatchewan reste ca-sk.
    fed: 'ca-fed',
    // Australie : au-<état> → aus-<état> (« au » seul = Union africaine).
    'au-act': 'aus-act',
    'au-nsw': 'aus-nsw',
    'au-nt': 'aus-nt',
    'au-qld': 'aus-qld',
    'au-sa': 'aus-sa',
    'au-tas': 'aus-tas',
    'au-vic': 'aus-vic',
    'au-wa': 'aus-wa',
  };

  function canonicalLeafKey(jurKey) {
    const k = String(jurKey || '').toLowerCase();
    return LEGACY_LEAF_ALIASES[k] || k;
  }

  /**
   * Country flags — lipis/flag-icons (MIT) via jsDelivr.
   * https://github.com/lipis/flag-icons
   */
  function countryFlagSrc(iso2) {
    const cc = String(iso2 || '').toLowerCase();
    if (!/^[a-z]{2}$/.test(cc)) return null;
    // 4x3 SVG — crisp at any size; PNG fallback via flagcdn
    return {
      src: 'https://cdn.jsdelivr.net/gh/lipis/flag-icons@7.2.3/flags/4x3/' + cc + '.svg',
      srcPng: 'https://flagcdn.com/w80/' + cc + '.png',
      srcPng2x: 'https://flagcdn.com/w160/' + cc + '.png',
    };
  }

  /**
   * Subnational flags — Wikimedia Commons (public domain / free licenses).
   * Prefer real flags over monograms; emoji only when widely supported (GB nations).
   */
  const SUBDIVISION_FLAGS = {
    // Canada — provinces & territories (path CA/* → ca-*)
    'ca-qc': {
      kind: 'image',
      src: 'https://upload.wikimedia.org/wikipedia/commons/5/5f/Flag_of_Quebec.svg',
      title: 'Québec',
      credit: 'Wikimedia Commons',
    },
    'ca-on': {
      kind: 'image',
      src: 'https://upload.wikimedia.org/wikipedia/commons/8/88/Flag_of_Ontario.svg',
      title: 'Ontario',
      credit: 'Wikimedia Commons',
    },
    'ca-mb': {
      kind: 'image',
      src: 'https://upload.wikimedia.org/wikipedia/commons/c/c4/Flag_of_Manitoba.svg',
      title: 'Manitoba',
      credit: 'Wikimedia Commons',
    },
    'ca-bc': {
      kind: 'image',
      src: 'https://upload.wikimedia.org/wikipedia/commons/b/b8/Flag_of_British_Columbia.svg',
      title: 'British Columbia',
      credit: 'Wikimedia Commons',
    },
    'ca-ab': {
      kind: 'image',
      src: 'https://upload.wikimedia.org/wikipedia/commons/f/f5/Flag_of_Alberta.svg',
      title: 'Alberta',
      credit: 'Wikimedia Commons',
    },
    'ca-sk': {
      kind: 'image',
      src: 'https://upload.wikimedia.org/wikipedia/commons/b/bb/Flag_of_Saskatchewan.svg',
      title: 'Saskatchewan',
      credit: 'Wikimedia Commons',
    },
    'ca-fed': {
      kind: 'country',
      iso: 'ca',
      title: 'Canada (fédéral)',
    },
    // Australia
    'aus-nsw': {
      kind: 'image',
      src: 'https://upload.wikimedia.org/wikipedia/commons/0/00/Flag_of_New_South_Wales.svg',
      title: 'New South Wales',
    },
    'aus-vic': {
      kind: 'image',
      src: 'https://upload.wikimedia.org/wikipedia/commons/0/08/Flag_of_Victoria_%28Australia%29.svg',
      title: 'Victoria',
    },
    'aus-qld': {
      kind: 'image',
      src: 'https://upload.wikimedia.org/wikipedia/commons/0/04/Flag_of_Queensland.svg',
      title: 'Queensland',
    },
    'aus-wa': {
      kind: 'image',
      src: 'https://upload.wikimedia.org/wikipedia/commons/a/a5/Flag_of_Western_Australia.svg',
      title: 'Western Australia',
    },
    'aus-sa': {
      kind: 'image',
      src: 'https://upload.wikimedia.org/wikipedia/commons/f/fd/Flag_of_South_Australia.svg',
      title: 'South Australia',
    },
    'aus-tas': {
      kind: 'image',
      src: 'https://upload.wikimedia.org/wikipedia/commons/4/46/Flag_of_Tasmania.svg',
      title: 'Tasmania',
    },
    'aus-act': {
      kind: 'image',
      src: 'https://upload.wikimedia.org/wikipedia/commons/8/8c/Flag_of_the_Australian_Capital_Territory.svg',
      title: 'Australian Capital Territory',
    },
    'aus-nt': {
      kind: 'image',
      src: 'https://upload.wikimedia.org/wikipedia/commons/b/b7/Flag_of_the_Northern_Territory.svg',
      title: 'Northern Territory',
    },
    // US
    'us-ny': {
      kind: 'image',
      src: 'https://upload.wikimedia.org/wikipedia/commons/1/1a/Flag_of_New_York.svg',
      title: 'New York',
    },
    'us-ca': {
      kind: 'image',
      src: 'https://upload.wikimedia.org/wikipedia/commons/0/01/Flag_of_California.svg',
      title: 'California',
    },
    'us-fed': {
      kind: 'country',
      iso: 'us',
      title: 'United States (federal)',
    },
    // UK nations — regional indicator sequences + image fallback
    'gb-ews': {
      kind: 'emoji',
      emoji: '🏴󠁧󠁢󠁥󠁮󠁧󠁿',
      title: 'England',
      src: 'https://upload.wikimedia.org/wikipedia/commons/b/be/Flag_of_England.svg',
    },
    'gb-sct': {
      kind: 'emoji',
      emoji: '🏴󠁧󠁢󠁳󠁣󠁴󠁿',
      title: 'Scotland',
      src: 'https://upload.wikimedia.org/wikipedia/commons/1/10/Flag_of_Scotland.svg',
    },
    // EU SCE — EU flag
    'eu-sce': {
      kind: 'country',
      iso: 'eu',
      title: 'European Union (SCE)',
    },
  };

  /** Default place examples by ISO country (future packs inherit automatically). */
  const COUNTRY_EXAMPLES = {
    ar: {
      cities: 'Buenos Aires, Córdoba, Rosario…',
      regions: ['Buenos Aires', 'Córdoba', 'Santa Fe', 'Mendoza', 'Tucumán', 'CABA'],
      name: 'Cooperativa de Trabajo Los Andes',
      activity: 'producción de alimentos y venta local',
    },
    br: {
      cities: 'São Paulo, Porto Alegre, Recife…',
      regions: ['SP', 'RS', 'MG', 'BA', 'PR', 'RJ'],
      name: 'Cooperativa Trabalho Esperança',
      activity: 'agricultura familiar e comercialização',
    },
    ca: {
      cities: 'Montréal, Toronto, Winnipeg…',
      regions: [],
      name: 'Northshore Worker Co-op',
      activity: 'local food production and sales',
    },
    de: {
      cities: 'Berlin, München, Hamburg…',
      regions: ['Bayern', 'NRW', 'Berlin', 'Sachsen', 'Baden-Württemberg'],
      name: 'Wohnungsgenossenschaft Am Park',
      activity: 'Wohnraum und Nachbarschaftsdienste',
    },
    es: {
      cities: 'Madrid, Barcelona, Valencia…',
      regions: ['Cataluña', 'Andalucía', 'Madrid', 'País Vasco'],
      name: 'Cooperativa de Trabajo Horizonte',
      activity: 'servicios locales y comercio justo',
    },
    fr: {
      cities: 'Lyon, Nantes, Toulouse…',
      regions: ['Auvergne-Rhône-Alpes', 'Bretagne', 'Île-de-France', 'Occitanie'],
      name: 'SCOP Les Ateliers du Quai',
      activity: 'menuiserie et rénovation locale',
    },
    mx: {
      cities: 'CDMX, Guadalajara, Monterrey…',
      regions: ['CDMX', 'Jalisco', 'Nuevo León', 'Oaxaca'],
      name: 'Cooperativa de Trabajo Sol Naciente',
      activity: 'comercio local y servicios',
    },
    us: {
      cities: 'Brooklyn, Oakland, Austin…',
      regions: ['New York', 'California', 'Texas', 'Illinois'],
      name: 'Lakeside Worker Cooperative',
      activity: 'urban farming and local sales',
    },
    au: {
      cities: 'Sydney, Melbourne, Brisbane…',
      regions: ['NSW', 'VIC', 'QLD', 'WA', 'SA', 'TAS', 'ACT', 'NT'],
      name: 'Harbour Worker Co-op',
      activity: 'local food and community services',
    },
    gb: {
      cities: 'Manchester, Glasgow, Cardiff…',
      regions: ['England', 'Scotland', 'Wales'],
      name: 'Northern Worker Co-operative',
      activity: 'community food and retail',
    },
    jp: {
      cities: '東京, 大阪, 札幌…',
      regions: ['東京都', '大阪府', '北海道'],
      name: 'みらい労働者協同組合',
      activity: '地域の食品とサービス',
    },
    it: {
      cities: 'Milano, Bologna, Napoli…',
      regions: ['Lombardia', 'Emilia-Romagna', 'Lazio', 'Sicilia'],
      name: 'Cooperativa di Lavoro Aurora',
      activity: 'servizi di quartiere e commercio locale',
    },
  };

  /** Jurisdiction-specific overrides (law-local examples). Never cross-bleed (no Ontario on AU). */
  const JUR_EXAMPLES = {
    'ca-qc': {
      cities: 'Montréal, Rimouski, Gatineau…',
      regions: [], // filled by admin regions select
      name: 'Ferme des Quatre Vents',
      activity: 'culture maraîchère et vente locale',
    },
    'ca-on': {
      cities: 'Toronto, Thunder Bay, Ottawa…',
      regions: ['Northern Ontario', 'Eastern Ontario', 'Southwestern Ontario', 'Central Ontario', 'Greater Toronto Area', 'Ottawa'],
      name: 'Lakeside Worker Co-op',
      activity: 'vegetable farming and local sales',
    },
    'ca-mb': {
      cities: 'Winnipeg, Brandon, Thompson…',
      regions: ['Winnipeg Capital', 'Southern Manitoba', 'Northern Manitoba'],
      name: 'Prairie Worker Co-op',
      activity: 'local food and services',
    },
    'ca-bc': {
      cities: 'Vancouver, Victoria, Prince George…',
      regions: ['Lower Mainland', 'Vancouver Island', 'Interior', 'Northern BC'],
      name: 'Coastal Worker Co-op',
      activity: 'local food and community services',
    },
    'us-ny': {
      cities: 'Brooklyn, Buffalo, Albany…',
      regions: ['New York City', 'Hudson Valley', 'Western New York', 'Capital Region'],
      name: 'Hudson Worker Cooperative',
      activity: 'urban farming and local sales',
    },
    'us-ca': {
      cities: 'Oakland, Los Angeles, Fresno…',
      regions: ['Bay Area', 'Southern California', 'Central Valley'],
      name: 'Bay Worker Cooperative',
      activity: 'local food and services',
    },
    // Australia — Co-operatives National Law states/territories
    'au-nsw': {
      cities: 'Sydney, Newcastle, Wollongong…',
      regions: ['Greater Sydney', 'Hunter', 'Illawarra', 'Northern Rivers', 'Central West'],
      name: 'Harbour Worker Co-op',
      activity: 'local food and community services',
    },
    'au-vic': {
      cities: 'Melbourne, Geelong, Ballarat…',
      regions: ['Greater Melbourne', 'Barwon', 'Gippsland', 'Hume', 'Loddon Mallee'],
      name: 'Yarra Worker Co-op',
      activity: 'urban farming and local sales',
    },
    'au-qld': {
      cities: 'Brisbane, Cairns, Townsville…',
      regions: ['South East Queensland', 'Far North Queensland', 'Central Queensland'],
      name: 'Coral Worker Co-op',
      activity: 'local food and services',
    },
    'au-wa': {
      cities: 'Perth, Fremantle, Bunbury…',
      regions: ['Perth metro', 'South West', 'Pilbara', 'Kimberley'],
      name: 'Swan Worker Co-op',
      activity: 'local food and community services',
    },
    'au-sa': {
      cities: 'Adelaide, Mount Gambier, Whyalla…',
      regions: ['Adelaide metro', 'Barossa', 'Eyre Peninsula', 'Limestone Coast'],
      name: 'Torrens Worker Co-op',
      activity: 'local food and sales',
    },
    'au-tas': {
      cities: 'Hobart, Launceston, Devonport…',
      regions: ['Hobart area', 'Northern Tasmania', 'North West'],
      name: 'Derwent Worker Co-op',
      activity: 'local food and services',
    },
    'au-act': {
      cities: 'Canberra, Belconnen, Tuggeranong…',
      regions: ['Canberra Central', 'Belconnen', 'Woden', 'Tuggeranong', 'Gungahlin'],
      name: 'Capital Worker Co-op',
      activity: 'community services and local retail',
    },
    'au-nt': {
      cities: 'Darwin, Alice Springs, Katherine…',
      regions: ['Greater Darwin', 'Alice Springs region', 'Katherine region', 'Barkly', 'East Arnhem'],
      name: 'Top End Worker Co-op',
      activity: 'local food and community services',
    },
  };

  function uiLangOf(meta) {
    if (global.MutuaUiLang) return UI[global.MutuaUiLang] ? global.MutuaUiLang : 'en';
    const raw = String((meta && (meta.uiLang || meta.lang || meta.langDefault)) || 'en').toLowerCase();
    const base = raw.split('-')[0];
    if (UI[base]) return base;
    return 'en';
  }

  function t(lang, key) {
    const pack = UI[lang] || UI.en;
    return pack[key] != null ? pack[key] : (UI.en[key] || key);
  }

  function iso2(meta) {
    const nameBlob = [
      (meta && meta.name) || '',
      (meta && meta.countryName) || '',
      (meta && meta.country) || '',
    ].join(' ');
    // African Union coordination leaf is NOT ISO “au” (Australia).
    if (/african\s*union|union\s*africaine/i.test(nameBlob)) return '';

    let cc = String((meta && meta.countryCodes) || '').toLowerCase().replace(/[^a-z]/g, '');
    if (cc.length === 2) {
      if (cc === 'uk') return 'gb';
      // Refuse AU code when the pack is the African Union coordination stub
      if (cc === 'au' && /african|africaine/i.test(nameBlob)) return '';
      return cc;
    }
    const path = String((meta && meta.path) || '');
    const head = path.split('/')[0].toLowerCase();
    if (head === 'uk') return 'gb';
    // Australie : AUS/… (ISO alpha-3) → au
    if (head === 'aus') return 'au';
    // Path “AU” alone is African Union in the Registry / leaf blueprints; “AU/NT” is Australia.
    if (head === 'au' && path.indexOf('/') < 0) return '';
    if (head === 'au' && /african|union/i.test(nameBlob)) return '';
    if (head.length === 2) return head;
    return '';
  }

  function countryFlagEmoji(code) {
    if (!code || code.length !== 2) return '';
    const cc = code.toUpperCase();
    if (!/^[A-Z]{2}$/.test(cc)) return '';
    return String.fromCodePoint(
      0x1f1e6 + cc.charCodeAt(0) - 65,
      0x1f1e6 + cc.charCodeAt(1) - 65
    );
  }

  /**
   * Resolve flag presentation for any pack (auto for future leaves).
   * Priority: subdivision open image → country flag (flag-icons MIT) → monogram.
   */
  function resolveFlag(jurKey, meta) {
    const key = canonicalLeafKey(jurKey);
    const sub = SUBDIVISION_FLAGS[key];
    if (sub) {
      if (sub.kind === 'image' || sub.kind === 'emoji') {
        return Object.assign({ key: key }, sub);
      }
      if (sub.kind === 'country' && sub.iso) {
        const assets = countryFlagSrc(sub.iso);
        return {
          kind: 'country',
          key: key,
          iso: sub.iso,
          emoji: countryFlagEmoji(sub.iso),
          src: assets && assets.src,
          srcPng: assets && assets.srcPng,
          src2x: assets && assets.srcPng2x,
          title: sub.title || sub.iso.toUpperCase(),
        };
      }
    }
    const cc = iso2(meta);
    if (cc) {
      const assets = countryFlagSrc(cc);
      return {
        kind: 'country',
        key: key,
        iso: cc,
        emoji: countryFlagEmoji(cc),
        src: assets && assets.src,
        srcPng: assets && assets.srcPng,
        src2x: assets && assets.srcPng2x,
        title: (meta && (meta.countryName || meta.name)) || cc.toUpperCase(),
      };
    }
    const id = (meta && meta.id) || key.toUpperCase() || '?';
    return {
      kind: 'mono',
      key: key,
      glyph: String(id).replace(/^ca-|^au-|^us-|^gb-|^eu-/i, '').slice(0, 3).toUpperCase() || '?',
      title: (meta && meta.name) || id,
    };
  }

  function flagHtml(flag) {
    if (!flag) return '';
    const title = esc(flag.title || '');
    // Real subdivision flag image (Wikimedia / free)
    if (flag.kind === 'image' && flag.src) {
      return (
        '<span class="jur-flag jur-flag--image notranslate" translate="no" title="' + title + '" role="img" aria-label="' + title + '">' +
          '<img class="jur-flag__img" src="' + esc(flag.src) + '" width="40" height="30" alt="" ' +
            'loading="lazy" decoding="async" referrerpolicy="no-referrer" ' +
            'onerror="this.closest(\'.jur-flag\').classList.add(\'jur-flag--broken\')">' +
        '</span>'
      );
    }
    if (flag.kind === 'country') {
      const emoji = flag.emoji || '🏳️';
      // SVG (flag-icons) first; PNG (flagcdn) then emoji
      return (
        '<span class="jur-flag jur-flag--country notranslate" translate="no" title="' + title + '">' +
          (flag.src
            ? '<img class="jur-flag__img" src="' + esc(flag.src) + '" width="40" height="30" alt="" ' +
              'loading="lazy" decoding="async" referrerpolicy="no-referrer" ' +
              'onerror="this.onerror=null;this.src=\'' + esc(flag.srcPng || '') + '\';' +
              'if(!this.src){this.style.display=\'none\';var e=this.nextElementSibling;if(e)e.hidden=false;}">'
            : '') +
          '<span class="jur-flag__emoji" ' + (flag.src ? 'hidden ' : '') + 'aria-hidden="true">' + emoji + '</span>' +
        '</span>'
      );
    }
    if (flag.kind === 'emoji') {
      // Prefer image when available (Linux emoji fonts are uneven)
      if (flag.src) {
        return (
          '<span class="jur-flag jur-flag--image notranslate" translate="no" title="' + title + '" aria-label="' + title + '">' +
            '<img class="jur-flag__img" src="' + esc(flag.src) + '" width="40" height="30" alt="" ' +
              'loading="lazy" decoding="async" referrerpolicy="no-referrer" ' +
              'onerror="this.style.display=\'none\';var e=this.nextElementSibling;if(e)e.hidden=false">' +
            '<span class="jur-flag__emoji-lg" hidden aria-hidden="true">' + (flag.emoji || '') + '</span>' +
          '</span>'
        );
      }
      return (
        '<span class="jur-flag jur-flag--emoji notranslate" translate="no" title="' + title + '" aria-label="' + title + '">' +
          '<span class="jur-flag__emoji-lg" aria-hidden="true">' + flag.emoji + '</span>' +
        '</span>'
      );
    }
    return (
      '<span class="jur-flag jur-flag--mono notranslate" translate="no" title="' + title + '">' +
        '<span class="jur-flag__glyph">' + esc(flag.glyph || '?') + '</span>' +
      '</span>'
    );
  }

  function esc(s) {
    return String(s || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function examplesFor(jurKey, meta) {
    const key = canonicalLeafKey(jurKey);
    // 1) Pack from bots (build_pack_projections.py) — source of truth
    if (meta && meta.examples && typeof meta.examples === 'object' && (meta.examples.cities || meta.examples.name)) {
      return meta.examples;
    }
    // 2) Static leaf overrides (legacy / offline)
    if (JUR_EXAMPLES[key]) return JUR_EXAMPLES[key];
    // 3) Country fallback
    const cc = iso2(meta);
    if (cc && COUNTRY_EXAMPLES[cc]) return COUNTRY_EXAMPLES[cc];
    // 4) Last resort: local name only (never invent foreign cities)
    const place = (meta && meta.name) || key;
    return {
      cities: place + '…',
      regions: place ? [place] : [],
      name: 'Co-op ' + place,
      activity: '',
    };
  }

  function setText(sel, text, html) {
    const el = typeof sel === 'string' ? document.querySelector(sel) : sel;
    if (!el) return;
    if (html) el.innerHTML = text;
    else el.textContent = text;
  }

  function setPh(id, value) {
    const el = document.getElementById(id);
    if (el && value != null) el.setAttribute('placeholder', value);
  }

  function applyUiStrings(lang) {
    // Langue affichée (translate.js) : les libellés sans table ici passent par son dictionnaire.
    document.documentElement.lang = global.MutuaUiLang || lang;

    document.querySelectorAll('[data-i18n]').forEach(function (el) {
      const key = el.getAttribute('data-i18n');
      if (!key) return;
      const val = t(lang, key);
      if (el.hasAttribute('data-i18n-html')) el.innerHTML = val;
      else el.textContent = val;
    });

    // Sticky / explicit ids used by wizard chrome
    const map = [
      ['wizard-prev', 'back'],
      ['wizard-next', 'continue'],
    ];
    map.forEach(function (pair) {
      const el = document.getElementById(pair[0]);
      if (el) el.textContent = t(lang, pair[1]);
    });

    // Step label base (wizard may rewrite later)
    const step = document.getElementById('wizard-step-label');
    if (step) step.textContent = t(lang, 'step').replace('{n}', '1').replace('{total}', String(document.querySelectorAll('.wizard-step').length || 5));

    // Home link
    const home = document.querySelector('.topnav__actions a.btn');
    if (home && /index\.html/i.test(home.getAttribute('href') || '')) {
      home.textContent = t(lang, 'home');
    }
  }

  function fillRegionHints(ex, meta, lang) {
    const input = document.getElementById('region-admin');
    const list = document.getElementById('region-hints');
    if (!input) return;

    // Québec keeps admin select — do not overwrite with free-text Ontario-style hints
    if (meta && meta.regionMode === 'select') {
      const lab = lang === 'fr'
        ? (meta.regionLabelFr || 'Région administrative')
        : (meta.regionLabelEn || meta.regionLabelFr || 'Region');
      const labelEl = input.closest('div') && input.closest('div').querySelector('.field-label');
      if (labelEl) labelEl.textContent = lab + (labelEl.textContent.indexOf('*') >= 0 || true ? ' *' : '');
      return;
    }

    const regions = (ex && ex.regions) || [];
    if (list) {
      list.innerHTML = '';
      regions.forEach(function (r) {
        const o = document.createElement('option');
        o.value = r;
        list.appendChild(o);
      });
    }
    if (regions.length) {
      input.setAttribute('placeholder', regions.slice(0, 2).join(', ') + '…');
    } else if (meta && meta.name) {
      input.setAttribute('placeholder', meta.name);
    } else {
      input.removeAttribute('placeholder');
    }
  }

  function egPrefix(lang) {
    if (lang === 'es') return 'Ej. ';
    if (lang === 'fr') return 'Ex. ';
    if (lang === 'de') return 'z. B. ';
    if (lang === 'pt') return 'Ex. ';
    return 'e.g. ';
  }

  function applyPlaceExamples(jurKey, meta, lang) {
    const ex = examplesFor(jurKey, meta);
    const pre = egPrefix(lang);
    const namePh = ex.name || '';
    const cityPh = ex.cities || '';
    const actPh = ex.activity || '';

    // Always overwrite — never leave a previous jurisdiction’s Ontario/Toronto placeholders.
    setPh('coop-name', namePh ? pre + namePh : '');
    setPh('siege-ville', cityPh ? pre + cityPh : '');
    const looksFr = function (x) { return /[éèàçêû]|\b(et|de|la|le|des|du)\b/i.test(x); };
    setPh('domaine', actPh ? pre + (lang === 'fr' && !looksFr(actPh) ? 'production locale et services de proximité' : actPh) : '');

    fillRegionHints(ex, meta, lang);

    // Currency hint for share value — simple by country
    const share = document.getElementById('valeur-part');
    if (share) {
      const cc = iso2(meta);
      const cur = currencyOf(cc);
      const big = { JPY: '1000', KRW: '10000', IDR: '100000', INR: '500', PHP: '500', RUB: '1000', ARS: '1000', KES: '1000', PKR: '1000', TRY: '100', ZAR: '100', CNY: '100' };
      share.value = big[cur] || '10';
      share.dataset.currency = cur;
      const lbl = document.querySelector('label[for="valeur-part"]');
      if (lbl) lbl.textContent = (lang === 'fr' ? 'Valeur d’une part' : 'Share value') + (cur ? ' (' + cur + ')' : '');
    }
  }

  /** Devise officielle par pays (code ISO 4217). */
  function currencyOf(cc) {
    return ({
      ar: 'ARS', au: 'AUD', br: 'BRL', ca: 'CAD', ch: 'CHF', cn: 'CNY', de: 'EUR', es: 'EUR', eu: 'EUR',
      fi: 'EUR', fr: 'EUR', gb: 'GBP', id: 'IDR', in: 'INR', it: 'EUR', jp: 'JPY', ke: 'KES', kr: 'KRW',
      mx: 'MXN', nz: 'NZD', ph: 'PHP', pt: 'EUR', ru: 'RUB', sa: 'SAR', sg: 'SGD', tr: 'TRY', us: 'USD', za: 'ZAR',
      at: 'EUR', be: 'EUR', bg: 'EUR', hr: 'EUR', cy: 'EUR', ee: 'EUR', gr: 'EUR', ie: 'EUR', lv: 'EUR', lt: 'EUR',
      lu: 'EUR', mt: 'EUR', nl: 'EUR', sk: 'EUR', si: 'EUR', cz: 'CZK', dk: 'DKK', hu: 'HUF', pl: 'PLN', ro: 'RON',
      se: 'SEK', no: 'NOK', is: 'ISK', cl: 'CLP', co: 'COP', pe: 'PEN', uy: 'UYU', ng: 'NGN', gh: 'GHS', ma: 'MAD',
      eg: 'EGP', tn: 'TND', sn: 'XOF', il: 'ILS', vn: 'VND', th: 'THB', pk: 'PKR',
    })[cc] || '';
  }

  function ensureJurIdentityHost() {
    let host = document.getElementById('jur-identity');
    const shell = document.querySelector('.wizard-shell');
    const main = document.querySelector('.wizard-mode .app-main') || document.querySelector('.app-main');
    const toolbar = document.querySelector('.wizard-toolbar');

    if (!host) {
      host = document.createElement('section');
      host.id = 'jur-identity';
      host.className = 'jur-identity notranslate';
      host.setAttribute('translate', 'no');
    }

    // Always pin as first content under the topnav (before progress / form).
    const parent = shell || main;
    if (parent) {
      if (toolbar && toolbar.parentNode === parent) {
        parent.insertBefore(host, toolbar);
      } else if (host.parentNode !== parent || parent.firstChild !== host) {
        parent.insertBefore(host, parent.firstChild);
      }
    }
    return host;
  }

  function miniFlagHtml(flag) {
    if (!flag) return '';
    if (flag.kind === 'country' && flag.src) {
      return (
        '<img class="jur-badge-rich__img" src="' + esc(flag.src) + '" ' +
        (flag.src2x ? 'srcset="' + esc(flag.src2x) + ' 2x" ' : '') +
        'width="22" height="16" alt="" aria-hidden="true" loading="eager" decoding="async">'
      );
    }
    if (flag.kind === 'country' && flag.emoji) {
      return '<span class="jur-badge-rich__flag" aria-hidden="true">' + flag.emoji + '</span>';
    }
    if (flag.kind === 'emblem') {
      return (
        '<span class="jur-badge-rich__flag jur-badge-rich__flag--emblem" aria-hidden="true">' +
        esc(flag.glyph) +
        '</span>'
      );
    }
    if (flag.kind === 'emoji') {
      return '<span class="jur-badge-rich__flag" aria-hidden="true">' + flag.emoji + '</span>';
    }
    if (flag.kind === 'mono') {
      return (
        '<span class="jur-badge-rich__flag jur-badge-rich__flag--emblem" aria-hidden="true">' +
        esc(flag.glyph || '?') +
        '</span>'
      );
    }
    return '';
  }

  function renderJurisdictionHeader(jurKey, meta, lang) {
    const flag = resolveFlag(jurKey, meta);
    const name = (meta && meta.name) || jurKey;
    const country = (meta && (meta.countryName || meta.country)) || '';
    const lawRaw = meta && meta.law;
    const law = typeof lawRaw === 'string' ? lawRaw : (lawRaw && lawRaw.name) || '';
    const code = (meta && meta.id) || String(jurKey || '').toUpperCase();
    const placeLine = country && country !== name ? (name + ' · ' + country) : name;
    const status = (meta && meta.status) || '';
    const statusLabel =
      status === 'live'
        ? (lang === 'fr' ? 'Prêt' : lang === 'es' ? 'Listo' : 'Live')
        : status === 'scaffold'
          ? (lang === 'fr' ? 'Brouillon' : lang === 'es' ? 'Borrador' : 'Draft')
          : '';

    const host = ensureJurIdentityHost();
    host.hidden = false;
    host.removeAttribute('hidden');
    host.classList.add('is-active', 'jur-identity--hero');
    host.setAttribute('aria-label', placeLine);
    host.setAttribute('role', 'region');

    host.innerHTML =
      '<div class="jur-identity__flag" aria-hidden="true">' + flagHtml(flag) + '</div>' +
      '<div class="jur-identity__body">' +
        '<h1 class="jur-identity__name">' + esc(placeLine) + '</h1>' +
        '<p class="jur-identity__meta">' +
          '<a class="jur-identity__change" href="../index.html">' + esc(t(lang, 'change')) + '</a>' +
        '</p>' +
      '</div>';

    // Topnav: flag + full place name (never bare “AU-NT”)
    const brandSpan =
      document.getElementById('jur-badge') ||
      document.querySelector('.topnav__brand .brand-text span');
    if (brandSpan) {
      brandSpan.classList.add('jur-badge-rich', 'notranslate');
      brandSpan.setAttribute('translate', 'no');
      const badgeLabel = name + (country && country !== name ? ' · ' + country : '');
      brandSpan.innerHTML = miniFlagHtml(flag) + '<span class="jur-badge-rich__text">' + esc(badgeLabel) + '</span>';
      brandSpan.title = placeLine + (law ? ' — ' + law : '');
    }

    // Browser tab
    try {
      document.title = t(lang, 'titleCreate') + ' · ' + placeLine + ' | Mutua';
    } catch (_) { /* ignore */ }

    // Reflect on <html> for theming / a11y
    document.documentElement.dataset.jur = String(jurKey || '');
    document.documentElement.dataset.jurName = placeLine;
  }

  function applyDocLanguageOptions(meta, lang) {
    const sel = document.getElementById('langue');
    if (!sel) return;
    const ui = uiLangOf(meta);
    const options = [];
    if (ui === 'fr') {
      options.push(['français', 'Français'], ['bilingue', 'Bilingue (FR prioritaire)'], ['english', 'English']);
    } else if (ui === 'es') {
      options.push(['español', 'Español'], ['english', 'English'], ['bilingual', 'Bilingüe']);
    } else if (ui === 'de') {
      options.push(['deutsch', 'Deutsch'], ['english', 'English']);
    } else if (ui === 'pt') {
      options.push(['português', 'Português'], ['english', 'English']);
    } else {
      options.push(['english', 'English'], ['bilingual', 'Bilingual']);
      if (meta && meta.langDefault === 'fr') options.unshift(['français', 'Français']);
    }
    const cur = sel.value;
    sel.innerHTML = '';
    options.forEach(function (pair, i) {
      const o = document.createElement('option');
      o.value = pair[0];
      o.textContent = pair[1];
      if (i === 0) o.selected = true;
      sel.appendChild(o);
    });
    if (cur) {
      const found = Array.prototype.some.call(sel.options, function (o) { return o.value === cur; });
      if (found) sel.value = cur;
    }
  }

  function applyFiscalOptions(lang) {
    const sel = document.getElementById('exercice-fin');
    if (!sel) return;
    const opts =
      lang === 'fr' ? [['31 décembre', '31 décembre'], ['31 mars', '31 mars'], ['30 juin', '30 juin']] :
      lang === 'es' ? [['31 de diciembre', '31 de diciembre'], ['31 de marzo', '31 de marzo'], ['30 de junio', '30 de junio']] :
      lang === 'de' ? [['31. Dezember', '31. Dezember'], ['31. März', '31. März'], ['30. Juni', '30. Juni']] :
      lang === 'it' ? [['31 dicembre', '31 dicembre'], ['31 marzo', '31 marzo'], ['30 giugno', '30 giugno']] :
      lang === 'nl' ? [['31 december', '31 december'], ['31 maart', '31 maart'], ['30 juni', '30 juni']] :
      lang === 'pt' ? [['31 de dezembro', '31 de dezembro'], ['31 de março', '31 de março'], ['30 de junho', '30 de junho']] :
      [['December 31', 'December 31'], ['March 31', 'March 31'], ['June 30', 'June 30']];
    sel.innerHTML = '';
    opts.forEach(function (pair, i) {
      const o = document.createElement('option');
      o.value = pair[0];
      o.textContent = pair[1];
      if (i === 0) o.selected = true;
      sel.appendChild(o);
    });
  }

  /**
   * Main entry — called from MutuaGen.bootGenerator after packs load.
   */
  function apply(jurKey, meta) {
    meta = meta || {};
    const lang = uiLangOf(meta);
    applyUiStrings(lang);
    applyPlaceExamples(jurKey, meta, lang);
    applyDocLanguageOptions(meta, lang);
    applyFiscalOptions(lang);
    renderJurisdictionHeader(jurKey, meta, lang);

    const titleEl = document.querySelector('title');
    if (titleEl) {
      titleEl.textContent = t(lang, 'titleCreate') + ' · ' + (meta.name || jurKey) + ' | Mutua';
    }

    // Size labels if select uses static EN — refresh from MutuaGen.SIZE when present
    const sizeSel = document.getElementById('taille-prevue');
    if (sizeSel && global.MutuaGen && global.MutuaGen.SIZE) {
      const pack = global.MutuaGen.SIZE[lang] || global.MutuaGen.SIZE.en;
      if (pack && pack.length) {
        const cur = sizeSel.value;
        sizeSel.innerHTML = '';
        pack.forEach(function (s) {
          const o = document.createElement('option');
          o.value = s.id;
          o.textContent = s.label;
          if (s.id === 'micro') o.selected = true;
          sizeSel.appendChild(o);
        });
        if (cur) sizeSel.value = cur;
      }
    }

    return lang;
  }

  /** For hub cards */
  function flagMarkupForEntry(entry) {
    const meta = {
      id: entry.id,
      name: entry.name,
      path: entry.path,
      countryCodes: (entry.path || '').split('/')[0] || '',
      countryName: entry.country,
    };
    // path CA/QC → countryCodes ca; key qc for emblem
    if (entry.key) {
      const f = resolveFlag(entry.key, Object.assign({}, meta, {
        countryCodes: meta.countryCodes.length === 2 ? meta.countryCodes : (entry.path || '').split('/')[0],
        path: entry.path || entry.id,
      }));
      return flagHtml(f);
    }
    return flagHtml(resolveFlag('', meta));
  }

  global.MutuaJurUI = {
    UI: UI,
    apply: apply,
    uiLangOf: uiLangOf,
    t: t,
    resolveFlag: resolveFlag,
    flagHtml: flagHtml,
    flagMarkupForEntry: flagMarkupForEntry,
    examplesFor: examplesFor,
    iso2: iso2,
    canonicalLeafKey: canonicalLeafKey,
    LEGACY_LEAF_ALIASES: LEGACY_LEAF_ALIASES,
  };
})(typeof window !== 'undefined' ? window : globalThis);
