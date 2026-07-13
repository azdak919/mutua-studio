/**
 * COOP-OS — moteur partagé du générateur
 * But : une « bible » de coop claire, légale, utilisable.
 * Langage simple, sans jargon technique, sans condescendance.
 */
(function (global) {
  'use strict';

  const JUR = {
    qc: {
      id: 'CA-QC',
      name: 'Québec',
      law: 'Loi sur les coopératives (RLRQ, c. C-67.2)',
      registry: 'Registraire des entreprises du Québec (REQ)',
      province: 'Québec',
      langDefault: 'fr',
      types: [
        { id: 'travailleurs', label: 'Travailleurs', hint: 'Les membres travaillent dans l’entreprise' },
        { id: 'consommateurs', label: 'Consommateurs', hint: 'Les membres utilisent les biens ou services' },
        { id: 'solidarite', label: 'Solidarité', hint: 'Au moins deux sortes de membres (loi du Québec)' },
      ],
    },
    on: {
      id: 'CA-ON',
      name: 'Ontario',
      law: 'Co-operative Corporations Act (RSO 1990, c. C.35)',
      registry: 'Ontario Business Registry',
      province: 'Ontario',
      langDefault: 'en',
      types: [
        { id: 'travailleurs', label: 'Worker', hint: 'Members work in the co-op' },
        { id: 'consommateurs', label: 'Consumer', hint: 'Members use goods or services' },
        { id: 'solidarite', label: 'Multi-stakeholder', hint: 'More than one member class' },
      ],
    },
    mb: {
      id: 'CA-MB',
      name: 'Manitoba',
      law: 'The Cooperatives Act (Manitoba)',
      registry: 'Companies Office (Manitoba)',
      province: 'Manitoba',
      langDefault: 'en',
      types: [
        { id: 'travailleurs', label: 'Worker', hint: 'Members work in the co-op' },
        { id: 'consommateurs', label: 'Consumer', hint: 'Members use goods or services' },
        { id: 'solidarite', label: 'Multi-stakeholder', hint: 'More than one member class' },
      ],
    },
    bc: {
      id: 'CA-BC',
      name: 'British Columbia',
      law: 'Cooperative Association Act (SBC 1999, c. 28)',
      registry: 'BC Registries',
      province: 'British Columbia',
      langDefault: 'en',
      types: [
        { id: 'travailleurs', label: 'Worker', hint: 'Members work in the co-op' },
        { id: 'consommateurs', label: 'Consumer', hint: 'Members use goods or services' },
        { id: 'solidarite', label: 'Multi-stakeholder', hint: 'More than one member class' },
      ],
    },
  };

  /** Secteurs SCIAN — mêmes codes partout pour comparer les projets */
  const SCIAN = [
    { code: '11', labelFr: 'Agriculture, forêt, pêche', labelEn: 'Agriculture, forestry, fishing' },
    { code: '311', labelFr: 'Aliments et boissons (fabrication)', labelEn: 'Food & beverage manufacturing' },
    { code: '23', labelFr: 'Construction', labelEn: 'Construction' },
    { code: '44', labelFr: 'Commerce de détail', labelEn: 'Retail trade' },
    { code: '48', labelFr: 'Transport et entreposage', labelEn: 'Transportation & warehousing' },
    { code: '51', labelFr: 'Information et culture', labelEn: 'Information & culture' },
    { code: '52', labelFr: 'Finance et assurances', labelEn: 'Finance & insurance' },
    { code: '53', labelFr: 'Immobilier', labelEn: 'Real estate' },
    { code: '54', labelFr: 'Services professionnels', labelEn: 'Professional services' },
    { code: '61', labelFr: 'Enseignement', labelEn: 'Educational services' },
    { code: '62', labelFr: 'Santé et services sociaux', labelEn: 'Health care & social assistance' },
    { code: '71', labelFr: 'Arts, sports, loisirs', labelEn: 'Arts, entertainment, recreation' },
    { code: '72', labelFr: 'Hébergement et restauration', labelEn: 'Accommodation & food services' },
    { code: '81', labelFr: 'Autres services', labelEn: 'Other services' },
    { code: 'other', labelFr: 'Autre / plusieurs secteurs', labelEn: 'Other / multi-sector' },
  ];

  const REGIONS_QC = [
    ['01', 'Bas-Saint-Laurent'], ['02', 'Saguenay–Lac-Saint-Jean'], ['03', 'Capitale-Nationale'],
    ['04', 'Mauricie'], ['05', 'Estrie'], ['06', 'Montréal'], ['07', 'Outaouais'],
    ['08', 'Abitibi-Témiscamingue'], ['09', 'Côte-Nord'], ['10', 'Nord-du-Québec'],
    ['11', 'Gaspésie–Îles-de-la-Madeleine'], ['12', 'Chaudière-Appalaches'], ['13', 'Laval'],
    ['14', 'Lanaudière'], ['15', 'Laurentides'], ['16', 'Montérégie'], ['17', 'Centre-du-Québec'],
  ];

  const SIZE = {
    fr: [
      { id: 'startup', label: 'On démarre (1 à 4 personnes)' },
      { id: 'micro', label: 'Petite équipe (5 à 19)' },
      { id: 'petite', label: 'En croissance (20 à 49)' },
      { id: 'moyenne', label: 'Bien établie (50 à 99)' },
      { id: 'grande', label: '100 personnes et plus' },
    ],
    en: [
      { id: 'startup', label: 'Just starting (1–4 people)' },
      { id: 'micro', label: 'Small team (5–19)' },
      { id: 'petite', label: 'Growing (20–49)' },
      { id: 'moyenne', label: 'Established (50–99)' },
      { id: 'grande', label: '100+ people' },
    ],
  };

  function val(id, fallback) {
    const el = document.getElementById(id);
    if (!el) return fallback ?? '';
    if (el.type === 'checkbox') return el.checked;
    return (el.value || '').trim() || (fallback ?? '');
  }

  function typeLabel(type, lang, jur) {
    if (lang === 'fr') {
      if (type === 'travailleurs') return 'de travailleurs';
      if (type === 'consommateurs') return 'de consommateurs';
      return 'de solidarité';
    }
    if (type === 'travailleurs') return 'Worker';
    if (type === 'consommateurs') return 'Consumer';
    return 'Multi-stakeholder';
  }

  function buildMission(data, lang) {
    const d = data.domaine;
    const s = data.scianLabel;
    if (lang === 'fr') {
      if (data.coopType === 'travailleurs') {
        return `Offrir du travail digne à ses membres travailleurs en exploitant une entreprise dans le domaine de ${d} (${s}), selon les règles coopératives.`;
      }
      if (data.coopType === 'consommateurs') {
        return `Fournir à ses membres des biens ou services de qualité dans le domaine de ${d} (${s}), à des conditions justes et démocratiques.`;
      }
      return `Mener une entreprise pour offrir des biens ou services liés à ${d} (${s}) à ses membres, créer du travail le cas échéant, et regrouper des personnes qui croient en cet objet.`;
    }
    if (data.coopType === 'travailleurs') {
      return `Provide fair work to worker-members by running a business in ${d} (${s}), on co-operative principles.`;
    }
    if (data.coopType === 'consommateurs') {
      return `Provide members with quality goods or services in ${d} (${s}) on fair, democratic terms.`;
    }
    return `Run a business offering goods or services related to ${d} (${s}) for members, create work where relevant, and bring together people who share that purpose.`;
  }

  function collectData(jurKey) {
    const meta = JUR[jurKey] || JUR.qc;
    const lang = meta.langDefault === 'fr' ? 'fr' : 'en';
    const scianRaw = val('secteur-scian');
    const [scianCode, scianLabel] = scianRaw.includes('|') ? scianRaw.split('|') : ['', scianRaw];
    const regionEl = document.getElementById('region-admin');
    let regionCode = '', regionLabel = '';
    if (regionEl) {
      if (regionEl.tagName === 'SELECT' && regionEl.selectedIndex >= 0) {
        regionCode = regionEl.value;
        regionLabel = (regionEl.options[regionEl.selectedIndex].text || '').replace(/^\d+\s*[·.]\s*/, '');
      } else {
        regionLabel = (regionEl.value || '').trim();
        regionCode = regionLabel;
      }
    }
    const ville = val('siege-ville', lang === 'fr' ? '[Ville]' : '[City]');
    const domaine = val('domaine', lang === 'fr' ? '[activité]' : '[activity]');
    const data = {
      jurKey,
      meta,
      lang,
      coopName: val('coop-name', lang === 'fr' ? '[NOM]' : '[NAME]'),
      coopType: val('coop-type', 'solidarite'),
      siegeVille: ville,
      regionCode,
      regionLabel,
      scianCode: scianCode || 'other',
      scianLabel: scianLabel || domaine,
      domaine,
      territoire: regionLabel
        ? (lang === 'fr'
          ? `Région de ${regionLabel} (siège : ${ville})`
          : `${regionLabel} region (registered office: ${ville})`)
        : (lang === 'fr' ? `Région de ${ville}` : `Area of ${ville}`),
      membresUtilisateurs: !!document.getElementById('membres-utilisateurs')?.checked,
      membresTravailleurs: !!document.getElementById('membres-travailleurs')?.checked,
      membresSoutien: !!document.getElementById('membres-soutien')?.checked,
      partsSociales: val('parts-sociales', '1'),
      valeurPart: val('valeur-part', '10'),
      essaiMois: val('essai-mois', ''),
      nbAdmin: val('nb-admin', '5'),
      mandatAnnees: val('mandat-annees', '3'),
      exerciceFin: val('exercice-fin', lang === 'fr' ? '31 décembre' : 'December 31'),
      langue: val('langue', lang === 'fr' ? 'français' : 'english'),
      acceptGuide: !!document.getElementById('accept-coopos')?.checked,
      conformiteLangue: document.getElementById('conformite-langue')
        ? !!document.getElementById('conformite-langue').checked
        : true,
      taillePrevue: val('taille-prevue', 'micro'),
      analyticsOptIn: !!document.getElementById('analytics-optin')?.checked,
    };
    data.mission = buildMission(data, lang);
    return data;
  }

  function buildBible(data) {
    return data.lang === 'fr' ? buildBibleFr(data) : buildBibleEn(data);
  }

  /* --- ASCII / typewriter handbook style (80s–90s manual vibe) --- */

  const W = 72;

  function rep(ch, n) { return ch.repeat(n); }
  function rule(ch) { return rep(ch || '=', W); }
  function thin() { return rule('-'); }
  function thick() { return rule('='); }

  function center(s, width) {
    width = width || W;
    s = String(s);
    if (s.length >= width) return s.slice(0, width);
    const pad = width - s.length;
    const L = Math.floor(pad / 2);
    return rep(' ', L) + s + rep(' ', pad - L);
  }

  function wrap(text, indent, width) {
    indent = indent || '';
    width = width || W;
    const max = width - indent.length;
    const words = String(text).split(/\s+/).filter(Boolean);
    const lines = [];
    let line = '';
    words.forEach((w) => {
      if (!line) line = w;
      else if ((line + ' ' + w).length <= max) line += ' ' + w;
      else { lines.push(indent + line); line = w; }
    });
    if (line) lines.push(indent + line);
    return lines.join('\n');
  }

  function boxTitle(lines) {
    const inner = W - 4;
    const out = [ '+' + rep('=', W - 2) + '+' ];
    lines.forEach((ln) => {
      const s = center(ln, inner);
      out.push('| ' + s + ' |');
    });
    out.push('+' + rep('=', W - 2) + '+');
    return out.join('\n');
  }

  function section(num, title) {
    return [
      '',
      thick(),
      '  ' + num + '. ' + title.toUpperCase(),
      thick(),
      '',
    ].join('\n');
  }

  function subsection(title) {
    return [
      '',
      thin(),
      '  ' + title,
      thin(),
      '',
    ].join('\n');
  }

  function field(label, value) {
    const lab = label + ' ';
    const dots = Math.max(2, 28 - lab.length);
    return '  ' + lab + rep('.', dots) + ' ' + value;
  }

  function bullet(text) {
    return wrap(text, '    ', W).replace(/^    /, '  * ');
  }

  function para(text) {
    return wrap(text, '  ', W);
  }

  function sizeLabel(id, lang) {
    const list = SIZE[lang === 'fr' ? 'fr' : 'en'];
    return (list.find((x) => x.id === id) || {}).label || id || '—';
  }

  function buildBibleFr(data) {
    const today = new Date().toLocaleDateString('fr-CA', { year: 'numeric', month: 'long', day: 'numeric' });
    const tLab = typeLabel(data.coopType, 'fr');
    const nom = 'Coopérative ' + tLab + ' ' + data.coopName;
    const mandat = data.mandatAnnees + ' an' + (parseInt(data.mandatAnnees, 10) > 1 ? 's' : '');
    const essai = data.essaiMois && parseInt(data.essaiMois, 10) > 0
      ? 'Une période d\'essai de ' + data.essaiMois + ' mois peut s\'appliquer aux membres travailleurs (à préciser dans le règlement interne).'
      : '';

    let objet;
    if (data.coopType === 'travailleurs') {
      objet = 'Fournir du travail à ses membres travailleurs et exploiter une entreprise dans le domaine de ' + data.domaine + ' (secteur : ' + data.scianLabel + ').';
    } else if (data.coopType === 'consommateurs') {
      objet = 'Fournir à ses membres des biens ou services liés à ' + data.domaine + ' (secteur : ' + data.scianLabel + ').';
    } else {
      objet = 'Exploiter une entreprise pour offrir des biens ou services liés à ' + data.domaine + ' (secteur : ' + data.scianLabel + '), créer du travail le cas échéant, et regrouper des personnes qui partagent cet objet.';
    }

    // Keep accents in French for readability (handbook style, not strict 7-bit)
    const lines = [];
    const push = (s) => lines.push(s === undefined ? '' : s);

    push(boxTitle([
      'MANUEL DE LA COOPÉRATIVE',
      nom.toUpperCase(),
    ]));
    push('');
    push(center('( mode d\'emploi interne -- pour que la boucle tienne )'));
    push('');
    push(para('Produit le ' + today));
    push(para('Loi applicable : ' + data.meta.law));
    push(para('Dépôt officiel : ' + data.meta.registry + ' (après validation)'));
    push('');
    push(thin());
    push('  TABLE DES MATIÈRES');
    push(thin());
    push('  1. Fiche d\'identite');
    push('  2. Pourquoi on existe');
    push('  3. Statuts');
    push('  4. Mode d\'emploi (manuel du terrain)');
    push('  5. En bref');
    push('  6. Ordre des règles');
    push('');
    push(para('Gardez ce fichier sous la main. Ce n\'est PAS un avis juridique : faites-le valider avant le dépôt.'));

    push(section('1', 'Fiche d\'identite'));
    push(field('Nom', nom));
    push(field('Type', 'Coopérative ' + tLab));
    push(field('Siège', data.siegeVille + ', ' + data.meta.province));
    push(field('Région', (data.regionLabel || '—') + (data.regionCode ? ' (' + data.regionCode + ')' : '')));
    push(field('Secteur (SCIAN)', data.scianLabel + (data.scianCode && data.scianCode !== 'other' ? ' / ' + data.scianCode : '')));
    push(field('Activité', data.domaine));
    push(field('Territoire', data.territoire));
    push(field('Taille prévue', sizeLabel(data.taillePrevue, 'fr')));
    push(field('Langue docs', data.langue));
    push(field('Fin d\'exercice', data.exerciceFin));
    push('');
    push(para('Les secteurs SCIAN (Statistique Canada) et les régions admin. servent à situer le projet — pour comparer, pas pour vous mettre dans une case pour la case.'));

    push(section('2', 'Pourquoi on existe'));
    push(para(data.mission));

    push(section('3', 'Statuts'));

    const articles = [
      ['ARTICLE 1 -- NOM', 'La coopérative s\'appelle ' + nom + '.'],
      ['ARTICLE 2 -- SIÈGE', 'Le siege est a ' + data.siegeVille + ', ' + data.meta.province + '.'],
      ['ARTICLE 3 -- OBJET', objet],
      ['ARTICLE 4 -- TERRITOIRE', 'Les activites se font surtout sur le territoire suivant : ' + data.territoire + '.'],
    ];
    articles.forEach(([h, b]) => {
      push(subsection(h));
      push(para(b));
    });

    push(subsection('ARTICLE 5 -- MEMBRES'));
    if (data.membresUtilisateurs) push(bullet('Membres utilisateurs -- ils utilisent les biens ou services de la coop.'));
    if (data.membresTravailleurs) push(bullet('Membres travailleurs -- ils travaillent dans la coop.'));
    if (data.membresSoutien) push(bullet('Membres de soutien -- ils appuient le projet ; en regle generale, pas de ristourne ; minoritaires s\'ils sont fondateurs.'));
    if (!data.membresUtilisateurs && !data.membresTravailleurs && !data.membresSoutien) {
      push(bullet('Membres -- selon les catégories prévues par la loi et le règlement.'));
    }
    if (data.coopType === 'solidarité' && data.jurKey === 'qc') {
      push('');
      push(para('Note QC : une coop de solidarité doit avoir au moins deux catégories de membres.'));
    }

    push(subsection('ARTICLE 6 -- DEVENIR MEMBRE'));
    push(para('Il faut notamment :'));
    push(bullet('répondre aux conditions de sa catégorie ;'));
    push(bullet('faire une demande au conseil d\'administration ;'));
    push(bullet('souscrire et payer ' + data.partsSociales + ' part(s) de qualification (' + data.valeurPart + ' $ l\'unite, à titre indicatif) ;'));
    push(bullet('respecter les presents statuts et le règlement interne.'));
    if (essai) { push(''); push(para(essai)); }

    push(subsection('ARTICLE 7 -- CONSEIL D\'ADMINISTRATION'));
    push(para('Le conseil compte ' + data.nbAdmin + ' administrateurs, élus pour ' + mandat + '.'));
    push(para('Ils gèrent la coop dans le respect de la loi et des décisions de l\'assemblee. S\'il y a des administrateurs issus des membres de soutien, ils ne forment pas plus du tiers du conseil.'));

    push(subsection('ARTICLE 8 -- PARTS'));
    push(para('Chaque membre détient au minimum les parts prévues à l\'article 6. Le detail (paiement, remboursement) se regle dans le règlement interne.'));

    push(subsection('ARTICLE 9 -- RESERVE'));
    push(para('La coop met de côté une reserve impartageable, selon la loi, notamment :'));
    push(bullet('au moins 10 % des trop-perçus de chaque exercice ;'));
    push(bullet('d\'autres règles tant que l\'avoir n\'atteint pas le seuil prévu par la loi ;'));
    push(bullet('les surplus venant des non-membres vont en reserve ;'));
    push(bullet('cette reserve NE SE PARTAGE PAS entre les membres.'));

    push(subsection('ARTICLE 10 -- RISTOURNES'));
    push(para('Apres la reserve, les trop-perçus peuvent revenir en ristournes aux membres utilisateurs et travailleurs, selon leurs echanges avec la coop. Les membres de soutien n\'y ont en principe pas droit.'));

    push(subsection('ARTICLE 11 -- ANNEE FINANCIERE'));
    push(para('L\'exercice se termine le ' + data.exerciceFin + '.'));

    push(subsection('ARTICLE 12 -- SI LA COOP FERME'));
    push(para('Apres les dettes et le remboursement des parts, le solde de la reserve suit la loi (souvent une autre coop ou le mouvement) -- PAS un partage personnel entre les membres.'));

    push(subsection('ARTICLE 13 -- RÈGLEMENT INTERNE'));
    push(para('L\'assemblee adopte un règlement interne pour les details du fonctionnement.'));

    push(subsection('ARTICLE 14 -- LANGUE'));
    if (data.jurKey === 'qc') {
      push(para('La coop respecte la Charte de la langue française et les obligations qui s\'appliquent. Langue principale des documents : ' + data.langue + '.'));
    } else {
      push(para('Langue de travail pour les documents de gouvernance : ' + data.langue + '.'));
    }

    push(subsection('ARTICLE 15 -- MODIFICATIONS'));
    push(para('Toute modification des statuts suit la loi. Un changement d\'objet important mérite une vraie discussion (délai de réflexion recommandé : 30 jours).'));

    if (data.acceptGuide) {
      push(section('4', 'Mode d\'emploi (manuel du terrain)'));
      push(para('Ce chapitre, c\'est le mode d\'emploi de la place. Pas un sermon. Pas un tract.'));
      push(para('La coop est une BOUCLE : on existe pour l\'objet (art. 3), on gagne de quoi tenir, on protège la suite -- et on recommence. Si la boucle se casse, ce n\'est plus une coop : c\'est autre chose qui porte le même nom.'));

      push(subsection('4.1  L\'OBJET D\'ABORD'));
      push(para('Tout ce que fait la coop doit servir l\'article 3. Si une idée est belle mais hors objet : ce n\'est pas "non" à la personne -- c\'est "pas avec la machine". On en parle en assemblee ou au conseil. Hors objet = hors mandat.'));

      push(subsection('4.2  QUI DECIDE QUOI'));
      push(field('Assemblee', 'Le cap, les gros choix, elire le conseil'));
      push(field('Conseil', 'Le quotidien, dans le cadre fixe'));
      push(field('Reglement interne', 'Details : réunions, votes, adhésion, parts'));
      push('');
      push(para('Personne ne "possède" la coop parce qu\'il parle fort, donne beaucoup, ou a raison sur Internet.'));

      push(subsection('4.3  PRENDRE LE TEMPS (72 HEURES)'));
      push(para('Pour une grosse décision (gros budget, nouvel objet, engagement long, exclusion, litige sérieux) : AU MOINS 72 HEURES entre la proposition ÉCRITE et le vote final. Ca coupe les coups à chaud, le chantage a l\'urgence et les motions "vite fait avant que le monde parte".'));

      push(subsection('4.4  DU CONCRET, PAS DE LA PRESSION'));
      push(para('On tranche avec ce qu\'on peut vérifier : chiffres, obligations, impact sur les membres, capacité reelle. L\'experience du terrain compte -- on la met sur la table. La culpabilité, la panique morale et le "si tu n\'es pas d\'accord tu es contre le bien" ne sont PAS des arguments de gestion.'));

      push(subsection('4.5  LA COOP N\'EST PAS UNE TRIBUNE'));
      push(para('Chacun reste libre comme citoyen. La COOP, elle, ne prête pas son nom, son argent, ses listes ou ses canaux à des causes HORS OBJET. Sinon on se réveille avec une organisation capturée par une faction (peu importe le drapeau) et un projet qui n\'avance plus.'));

      push(subsection('4.6  ARGENT : PAS DE TIRELIRE PERSONNELLE'));
      push(para('Une part des surplus va en reserve impartageable. Elle ne se divise pas entre les membres, même en cas de fermeture : la loi la dirige vers le mouvement cooperatif. Ca protege contre la spéculation, le dépeçage et la démutualisation en douce.'));

      push(subsection('4.7  CONTRE LA CAPTURE (LES DEUX BORDS)'));
      push(para('La coop attire parfois :'));
      push(bullet('des gens qui veulent l\'argent ou le pouvoir sans le travail collectif ;'));
      push(bullet('des gens qui veulent la tribune ou le contrôle moral, au détriment du travail pour lequel on s\'est associés.'));
      push('');
      push(para('Les deux cassent la boucle. Les garde-fous ci-dessus (objet, delais, preuves, neutralite de l\'organisation, reserve, roles clairs) existent pour RENDRE LA CAPTURE CHERE et la clarte bon marche. Ce n\'est ni de la méfiance gratuite, ni de la pureté idéologique : c\'est de l\'entretien de la machine.'));

      push(subsection('4.8  CHANGER L\'OBJET, C\'EST GRAVE'));
      push(para('Modifier l\'article 3 n\'est pas un caprice d\'AG. Ca mérite une vraie deliberation (délai recommandé : 30 jours), parce que c\'est changer POURQUOI la boucle existe.'));
    } else {
      push(section('4', 'Prochaine étape'));
      push(para('Adoptez un règlement interne en assemblee. Faites lire les statuts par quelqu\'un qui connaît le droit des coops avant le dépôt officiel. Gardez l\'objet serré : c\'est ce qui empêche la machine de se faire détourner.'));
    }

    push(section('5', 'En bref (pour quelqu\'un qui arrive)'));
    push(bullet('Vous etes copropriétaires d\'une entreprise au service de l\'objet -- pas d\'un placement spéculatif.'));
    push(bullet('Une personne, une voix a l\'assemblee (sous reserve de la loi et du règlement).'));
    push(bullet('Le conseil gere ; l\'assemblee oriente. Personne ne règne par le volume ou la vertu affichée.'));
    push(bullet('Une part des profits reste en reserve -- pour la coop, pas pour une sortie personnelle.'));
    push(bullet('Les grosses decisions se prennent au calme (72 h), pas dans l\'urgence ni la panique morale.'));
    push(bullet('Hors objet = hors mandat. La coop n\'est ni tirelire ni tribune.'));
    push(bullet('Faites valider ce texte avant le dépôt officiel.'));
    push('');
    push(para('Si la boucle tient, le projet tient. Si quelqu\'un veut casser la boucle, ce manuel est la pour le dire calmement.'));

    push(section('6', 'Ordre des règles'));
    push(para('1. La loi  (' + data.meta.law + ')'));
    push(para('2. Ces statuts'));
    push(para('3. Le règlement interne'));
    push(para('4. Les bonnes pratiques (dont ce mode d\'emploi)'));
    push('');
    push(para('Rien d\'interne ne peut contredire la loi.'));
    push('');
    push(thick());
    push(center('FIN DU MANUEL'));
    push(center('COOP-OS -- aide au demarrage'));
    push(center('Validation recommandée avant depot'));
    push(thick());
    push('');

    return lines.join('\n');
  }

  function buildBibleEn(data) {
    const today = new Date().toLocaleDateString('en-CA', { year: 'numeric', month: 'long', day: 'numeric' });
    const tLab = typeLabel(data.coopType, 'en');
    const nom = data.coopName + ' ' + tLab + ' Co-operative';
    const mandat = data.mandatAnnees + ' year' + (parseInt(data.mandatAnnees, 10) > 1 ? 's' : '');
    const essai = data.essaiMois && parseInt(data.essaiMois, 10) > 0
      ? 'A ' + data.essaiMois + '-month trial period may apply to worker-members (set in the bylaws).'
      : '';

    let objet;
    if (data.coopType === 'travailleurs') {
      objet = 'Provide work to worker-members and operate a business in ' + data.domaine + ' (sector: ' + data.scianLabel + ').';
    } else if (data.coopType === 'consommateurs') {
      objet = 'Provide members with goods or services related to ' + data.domaine + ' (sector: ' + data.scianLabel + ').';
    } else {
      objet = 'Operate a business offering goods or services related to ' + data.domaine + ' (sector: ' + data.scianLabel + '), create work where relevant, and bring together people who share that purpose.';
    }

    const lines = [];
    const push = (s) => lines.push(s === undefined ? '' : s);

    push(boxTitle(['CO-OPERATIVE HANDBOOK', nom.toUpperCase()]));
    push('');
    push(center('( internal field manual -- keep the loop intact )'));
    push('');
    push(para('Generated ' + today));
    push(para('Statute: ' + data.meta.law));
    push(para('Filing: ' + data.meta.registry + ' (after review)'));
    push('');
    push(thin());
    push('  CONTENTS');
    push(thin());
    push('  1. Snapshot');
    push('  2. Purpose');
    push('  3. Articles');
    push('  4. Field manual');
    push('  5. In short');
    push('  6. Order of rules');
    push('');
    push(para('Keep this file handy. It is NOT legal advice: have it reviewed before filing.'));

    push(section('1', 'Snapshot'));
    push(field('Name', nom));
    push(field('Type', tLab + ' co-operative'));
    push(field('Office', data.siegeVille + ', ' + data.meta.province));
    push(field('Region', data.regionLabel || '—'));
    push(field('Sector (SCIAN)', data.scianLabel + (data.scianCode && data.scianCode !== 'other' ? ' / ' + data.scianCode : '')));
    push(field('Activity', data.domaine));
    push(field('Territory', data.territoire));
    push(field('Expected size', sizeLabel(data.taillePrevue, 'en')));
    push(field('Language', data.langue));
    push(field('Fiscal year end', data.exerciceFin));

    push(section('2', 'Purpose'));
    push(para(data.mission));

    push(section('3', 'Articles'));
    [
      ['ARTICLE 1 -- NAME', 'The co-operative is named ' + nom + '.'],
      ['ARTICLE 2 -- REGISTERED OFFICE', 'The registered office is in ' + data.siegeVille + ', ' + data.meta.province + '.'],
      ['ARTICLE 3 -- OBJECTS', objet],
      ['ARTICLE 4 -- TERRITORY', 'Operations are carried on mainly in: ' + data.territoire + '.'],
    ].forEach(([h, b]) => { push(subsection(h)); push(para(b)); });

    push(subsection('ARTICLE 5 -- MEMBERS'));
    if (data.membresUtilisateurs) push(bullet('User members -- they use the co-op\'s goods or services.'));
    if (data.membresTravailleurs) push(bullet('Worker members -- they work in the co-op.'));
    if (data.membresSoutien) push(bullet('Supporting members -- they back the purpose; usually no patronage return; minority among founders if applicable.'));
    if (!data.membresUtilisateurs && !data.membresTravailleurs && !data.membresSoutien) push(bullet('Members -- as set out in law and bylaws.'));

    push(subsection('ARTICLE 6 -- MEMBERSHIP'));
    push(para('To become a member, a person or entity must typically:'));
    push(bullet('meet the conditions for their class;'));
    push(bullet('apply to the board;'));
    push(bullet('subscribe and pay for ' + data.partsSociales + ' qualifying share(s) ($' + data.valeurPart + ' each, indicative);'));
    push(bullet('follow these articles and the bylaws.'));
    if (essai) { push(''); push(para(essai)); }

    push(subsection('ARTICLE 7 -- BOARD'));
    push(para('The board has ' + data.nbAdmin + ' directors, elected for ' + mandat + '.'));
    push(para('Directors manage the co-op under the law and members\' decisions. Supporting-member directors, if any, must not exceed one-third of the board.'));

    push(subsection('ARTICLE 8 -- SHARES'));
    push(para('Each member holds at least the shares in Article 6. Payment and redemption details go in the bylaws.'));

    push(subsection('ARTICLE 9 -- RESERVE'));
    push(para('The co-op keeps an indivisible reserve as required by law. A portion of surplus is locked for long-term strength and is NOT distributed to members personally.'));

    push(subsection('ARTICLE 10 -- PATRONAGE RETURNS'));
    push(para('After the reserve, surplus may be returned to user and worker members in proportion to their business with the co-op. Supporting members typically have no patronage return.'));

    push(subsection('ARTICLE 11 -- FISCAL YEAR'));
    push(para('The fiscal year ends on ' + data.exerciceFin + '.'));

    push(subsection('ARTICLE 12 -- WIND-UP'));
    push(para('After debts and share repayment, remaining reserve follows the law (often another co-op or the movement)--NOT a private split among members.'));

    push(subsection('ARTICLE 13 -- BYLAWS'));
    push(para('The members\' meeting adopts bylaws for detailed operations.'));

    push(subsection('ARTICLE 14 -- LANGUAGE'));
    push(para('Working language for governance documents: ' + data.langue + '.'));

    push(subsection('ARTICLE 15 -- AMENDMENTS'));
    push(para('Changes follow the law. A major change of objects deserves real deliberation (recommended reflection period: 30 days).'));

    if (data.acceptGuide) {
      push(section('4', 'Field manual (how this place runs)'));
      push(para('This chapter is the operating manual. Not a sermon. Not a flyer.'));
      push(para('The co-op is a LOOP: we exist for the objects (Article 3), we earn enough to hold, we protect what comes next -- and we start again. Break the loop and it is no longer a co-op: it is something else wearing the same name.'));

      push(subsection('4.1  PURPOSE FIRST'));
      push(para('Everything the co-op does should serve Article 3. If an idea is noble but outside the objects: that is not "no" to the person -- it is "not with this machine." Take it to a meeting. Outside the objects = outside the mandate.'));

      push(subsection('4.2  WHO DECIDES WHAT'));
      push(field('Members\' meeting', 'Direction, major choices, electing the board'));
      push(field('Board', 'Day-to-day, within that frame'));
      push(field('Bylaws', 'Detail: meetings, votes, membership, shares'));
      push('');
      push(para('Nobody "owns" the co-op because they speak loudest, give the most, or win the internet.'));

      push(subsection('4.3  TAKE TIME (72 HOURS)'));
      push(para('For a major decision (large spend, new objects, long commitment, expulsion, serious dispute): AT LEAST 72 HOURS between a WRITTEN proposal and the final vote. That blocks heat-of-the-moment coups, urgency blackmail, and "quick motions before people leave."'));

      push(subsection('4.4  FACTS, NOT PRESSURE'));
      push(para('Decide with what can be checked: numbers, duties, impact on members, real capacity. Lived experience counts -- put it on the table. Guilt, moral panic, and "if you disagree you oppose the good" are NOT management arguments.'));

      push(subsection('4.5  THE CO-OP IS NOT A PODIUM'));
      push(para('People stay free as citizens. The CO-OP does not lend its name, money, lists, or channels to causes OUTSIDE THE OBJECTS. Otherwise you wake up with an organization captured by a faction (any flag) and a project that no longer moves.'));

      push(subsection('4.6  MONEY IS NOT A PRIVATE PIGGY BANK'));
      push(para('Part of surplus goes to an indivisible reserve. It is not split among members, even on wind-up: the law steers it toward the co-op movement. That protects against speculation, carve-outs, and quiet demutualization.'));

      push(subsection('4.7  AGAINST CAPTURE (TWO SIDES OF THE SAME PROBLEM)'));
      push(para('Co-ops sometimes attract:'));
      push(bullet('people who want money or power without collective work;'));
      push(bullet('people who want a podium or moral control, at the expense of the work you associated for.'));
      push('');
      push(para('Both break the loop. The safeguards above exist to MAKE CAPTURE EXPENSIVE and clarity cheap. That is not free-floating distrust, and not ideological purity: it is machine maintenance.'));

      push(subsection('4.8  CHANGING THE OBJECTS IS SERIOUS'));
      push(para('Amending Article 3 is not a whim at a meeting. It deserves real deliberation (recommended: 30 days), because it changes WHY the loop exists.'));
    } else {
      push(section('4', 'Next step'));
      push(para('Adopt bylaws at a members\' meeting. Have co-op law expertise review these articles before filing. Keep the objects tight: that is what stops the machine from being hijacked.'));
    }

    push(section('5', 'In short (for someone new)'));
    push(bullet('You co-own an enterprise serving the objects--not a speculative bet.'));
    push(bullet('One member, one vote at the meeting (subject to law and bylaws).'));
    push(bullet('The board manages; the meeting sets direction. Nobody rules by volume or displayed virtue.'));
    push(bullet('Part of surplus stays in reserve -- for the co-op, not a private exit.'));
    push(bullet('Big decisions take time (72 hours), not panic or moral stampede.'));
    push(bullet('Outside the objects = outside the mandate. The co-op is neither a piggy bank nor a podium.'));
    push(bullet('Have this reviewed before filing.'));
    push('');
    push(para('If the loop holds, the project holds. If someone wants to break the loop, this handbook is how you say so calmly.'));

    push(section('6', 'Order of rules'));
    push(para('1. The statute  (' + data.meta.law + ')'));
    push(para('2. These articles'));
    push(para('3. Bylaws'));
    push(para('4. Sound practice (including this field manual)'));
    push('');
    push(para('Nothing internal can override the law.'));
    push('');
    push(thick());
    push(center('END OF HANDBOOK'));
    push(center('COOP-OS -- start-up aid'));
    push(center('Review recommended before filing'));
    push(thick());
    push('');

    return lines.join('\n');
  }

  function downloadHandbook(data, documentText) {
    const slug = data.coopName.toLowerCase()
      .replace(/[^a-z0-9]+/gi, '-')
      .replace(/^-|-$/g, '') || 'projet';
    const blob = new Blob([documentText], { type: 'text/plain;charset=utf-8' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'manuel-coop-' + slug + '.txt';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(a.href);
  }

  function mdPreviewHtml(text) {
    // Preview as monospaced typewriter handbook
    const esc = String(text)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;');
    return '<pre class="handbook-preview">' + esc + '</pre>';
  }

  function recordInsight(data) {
    if (!data.analyticsOptIn) return;
    try {
      const key = 'coop-os-insights-v1';
      const prev = JSON.parse(localStorage.getItem(key) || '{"events":[]}');
      prev.events = prev.events || [];
      prev.events.push({
        ts: new Date().toISOString(),
        jur: data.meta.id,
        type: data.coopType,
        scian: data.scianCode,
        region: data.regionCode || '',
        taille: data.taillePrevue,
      });
      if (prev.events.length > 200) prev.events = prev.events.slice(-200);
      const roll = { type: {}, scian: {}, region: {}, taille: {}, jur: {} };
      prev.events.forEach((e) => {
        roll.type[e.type] = (roll.type[e.type] || 0) + 1;
        if (e.scian) roll.scian[e.scian] = (roll.scian[e.scian] || 0) + 1;
        if (e.region) roll.region[e.region] = (roll.region[e.region] || 0) + 1;
        if (e.taille) roll.taille[e.taille] = (roll.taille[e.taille] || 0) + 1;
        roll.jur[e.jur] = (roll.jur[e.jur] || 0) + 1;
      });
      prev.rollup = roll;
      prev.updated = new Date().toISOString();
      localStorage.setItem(key, JSON.stringify(prev));
    } catch (_) { /* ignore */ }
  }

  function syncMembersToType() {
    const t = val('coop-type', '');
    const u = document.getElementById('membres-utilisateurs');
    const w = document.getElementById('membres-travailleurs');
    const s = document.getElementById('membres-soutien');
    if (!u || !w || !s) return;
    if (!t) return; // wait until user picks a type
    if (t === 'travailleurs') { u.checked = false; w.checked = true; s.checked = false; }
    else if (t === 'consommateurs') { u.checked = true; w.checked = false; s.checked = false; }
    else { u.checked = true; w.checked = true; s.checked = false; }
    const hint = document.getElementById('membres-hint');
    if (!hint) return;
    const fr = (document.documentElement.lang || 'fr').startsWith('fr');
    if (fr) {
      if (t === 'solidarite') hint.textContent = 'Coop de solidarité : au moins deux catégories de membres (loi du Québec).';
      else if (t === 'travailleurs') hint.textContent = 'Coop de travailleurs : les membres travaillent dans l’entreprise.';
      else hint.textContent = 'Coop de consommateurs : les membres utilisent les biens ou services.';
    } else {
      if (t === 'solidarite') hint.textContent = 'Multi-stakeholder: more than one member class is common.';
      else if (t === 'travailleurs') hint.textContent = 'Worker co-op: members work in the business.';
      else hint.textContent = 'Consumer co-op: members use the goods or services.';
    }
  }

  function fillScianSelect(selectId, lang) {
    const sel = document.getElementById(selectId || 'secteur-scian');
    if (!sel || sel.options.length > 1) return;
    const fr = lang === 'fr';
    sel.innerHTML = fr ? '<option value="">— Choisir le secteur le plus proche —</option>' : '<option value="">— Choose closest sector —</option>';
    SCIAN.forEach((s) => {
      const o = document.createElement('option');
      const lab = fr ? s.labelFr : s.labelEn;
      o.value = `${s.code}|${lab}`;
      o.textContent = lab; // plain label — codes stay in the value for stats
      sel.appendChild(o);
    });
  }

  function fillRegionsQc(selectId) {
    const sel = document.getElementById(selectId || 'region-admin');
    if (!sel || sel.options.length > 2) return;
    sel.innerHTML = '<option value="">— Choisir —</option>';
    REGIONS_QC.forEach(([code, label]) => {
      const o = document.createElement('option');
      o.value = code;
      o.textContent = `${code} · ${label}`;
      sel.appendChild(o);
    });
  }

  function bootGenerator(jurKey) {
    const meta = JUR[jurKey] || JUR.qc;
    const lang = meta.langDefault === 'fr' ? 'fr' : 'en';
    fillScianSelect('secteur-scian', lang);
    if (jurKey === 'qc') fillRegionsQc('region-admin');

    const typeSel = document.getElementById('coop-type');
    if (typeSel) {
      typeSel.addEventListener('change', syncMembersToType);
      syncMembersToType();
    }

    if (global.CoopUI && CoopUI.initWizard) CoopUI.initWizard();
    else {
      document.querySelectorAll('.wizard-step').forEach((el, i) => {
        el.classList.toggle('is-active-step', i === 0);
        el.style.display = i === 0 ? '' : 'none';
      });
    }

    global.previewDocument = function previewDocument() {
      const data = collectData(jurKey);
      const text = buildBible(data);
      const modal = document.getElementById('preview-modal');
      const content = document.getElementById('preview-content');
      if (!modal || !content) return;
      content.innerHTML = `<div class="doc-preview">${mdPreviewHtml(text)}</div>`;
      modal.classList.remove('hidden');
      modal.hidden = false;
    };

    global.closePreview = function closePreview() {
      const modal = document.getElementById('preview-modal');
      if (!modal) return;
      modal.classList.add('hidden');
      modal.hidden = true;
    };

    global.generateCharter = async function generateCharter() {
      const data = collectData(jurKey);
      recordInsight(data);
      const text = buildBible(data);
      try {
        downloadHandbook(data, text);
        const msg = lang === 'fr'
          ? 'C’est fait. Le manuel est dans votre dossier Téléchargements. Faites-le lire par quelqu’un qui connaît le droit des coops avant le dépôt officiel.'
          : 'Done. The handbook is in your Downloads folder. Have co-op law expertise review it before filing.';
        if (global.CoopUI) CoopUI.toast(msg, 'success', 7000);
        else alert(msg);
      } catch (err) {
        const msg = lang === 'fr' ? 'Erreur lors de la création du fichier : ' + err.message : 'Could not create file: ' + err.message;
        if (global.CoopUI) CoopUI.toast(msg, 'error');
        else alert(msg);
      }
    };

    global.lookupCity = async function lookupCity() {
      const cityInput = document.getElementById('siege-ville');
      if (!cityInput) return;
      let q = cityInput.value.trim();
      if (!q) {
        q = prompt(lang === 'fr' ? 'Nom de la ville :' : 'City name:');
        if (!q) return;
        cityInput.value = q;
      }
      try {
        const region = meta.province;
        const url = `https://nominatim.openstreetmap.org/search?format=json&countrycodes=ca&limit=5&q=${encodeURIComponent(q + ', ' + region)}`;
        const res = await fetch(url, { headers: { 'User-Agent': 'COOP-OS-Generator/2.0' } });
        const results = await res.json();
        if (results && results.length) {
          const best = results[0];
          cityInput.value = (best.name || (best.display_name || '').split(',')[0] || q).trim();
        } else if (global.CoopUI) CoopUI.toast(lang === 'fr' ? 'Ville non trouvée — corrigez à la main.' : 'City not found — edit manually.', 'warning');
      } catch (_) {
        if (global.CoopUI) CoopUI.toast(lang === 'fr' ? 'Recherche indisponible — entrez la ville à la main.' : 'Lookup unavailable — type the city.', 'warning');
      }
    };

    document.getElementById('survey-form')?.addEventListener('submit', (e) => {
      e.preventDefault();
      generateCharter();
    });
  }

  global.CoopGen = {
    JUR,
    SCIAN,
    REGIONS_QC,
    SIZE,
    collectData,
    buildBible,
    downloadHandbook,
    bootGenerator,
    syncMembersToType,
    recordInsight,
  };
})(typeof window !== 'undefined' ? window : globalThis);
