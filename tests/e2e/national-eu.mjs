/** SPDX-License-Identifier: AGPL-3.0-only
 * Bout en bout — Allemagne (de), Pays-Bas (nl), Espagne (es), Italie (it) : statuts générés dans la
 * langue de la loi nationale, loi et source officielle citées, règles clés de la loi présentes,
 * aucune glose anglaise.
 * OHADA (AUSCOOP) : sn, bj, bf, cm, cf, km, cg, ci, ga, gn, ml, ne, cd, td, tg en français ; gw en portugais ; gq en espagnol.
 * Usage : MUTUA_TEST_BASE=http://127.0.0.1:4390 node tests/e2e/national-eu.mjs [dossier-captures]
 */
import { chromium } from 'playwright';
import { openStudio, nextStep, stepCount, runOrientation } from './flow.mjs';

const base = process.env.MUTUA_TEST_BASE || 'http://127.0.0.1:4181';
const shots = process.argv[2];
const FOUNDERS = ['Anna Berg', 'Ben Cole', 'Clara Diaz', 'Dario Ford', 'Eva Gris', 'Finn Hale', 'Gina Mora', 'Hugo Paz', 'Ines Vera', 'Jorge Sol'].map(x => x + '; 1').join('\n');
const FOUNDERS20 = FOUNDERS + '\n' + ['Karla Ruiz', 'Luis Toro', 'Marta Leal', 'Nico Pardo', 'Olga Rey', 'Pablo Gil', 'Rosa Luna', 'Sara Vidal', 'Tomas Rios', 'Ursula Mar'].map(x => x + '; 1').join('\n');
const CASES = {
  de: { city: 'Leipzig', name: 'Leipziger Genossenschaft eG', law: /Genossenschaftsgesetz \(GenG\)/, src: /gesetze-im-internet\.de\/geng/,
    rules: [/mindestens drei Mitglieder \(§ 4 GenG\)/, /Aufsichtsrat aus mindestens drei/, /mindestens zwei Wochen/, /Prüfungsverband/, /Genossenschaftsregister/, /Einberufungsfrist: mindestens 14 Tage/],
    native: /Satzung/, gloss: /Cooperative Act|co-operative registry|Applicable law/ },
  nl: { city: 'Utrecht', name: 'Coöperatieve Vereniging Utrecht U.A.', law: /Burgerlijk Wetboek/, src: /wetten\.overheid\.nl\/BWBR0003045/,
    rules: [/notariële akte/, /U\.A\./, /handelsregister/, /art\. 2:23b lid 1 BW/],
    native: /Statuten|coöperatie/, gloss: /Civil Code|co-operative registry|Applicable law/ },
  es: { city: 'Madrid', name: 'Cooperativa Meseta S. Coop.', law: /Ley 27\/1999/, src: /boe\.es\/buscar\/act\.php\?id=BOE-A-1999-15681/,
    rules: [/Registro de Sociedades Cooperativas/, /escritura pública/, /20 por 100 al fondo de reserva obligatorio/, /comunidad autónoma/, /al menos, por tres socios/],
    native: /Estatutos/, gloss: /Law 27\/1999|Co-operatives Act|co-operative registry|Applicable law/ },
  it: { city: 'Bologna', name: 'Cooperativa Emilia Soc. Coop.', law: /Codice civile/, src: /normattiva\.it/,
    rules: [/almeno nove/, /almeno tre soggetti/, /trenta per cento/, /atto pubblico/, /\balbo\b/],
    native: /Statuto/, gloss: /Civil Code|co-operative registry|Applicable law/ },
  ch: { city: 'Bern', name: 'Wohnbaugenossenschaft Aare', lang: 'de', law: /Obligationenrecht \(OR\), Art\. 828/, src: /fedlex\.admin\.ch\/eli\/cc\/27\/317_321_377/,
    rules: [/mindestens sieben Mitglieder/, /mindestens drei Personen/, /mindestens fünf Tage/, /ein Zwanzigstel einem Reservefonds/, /Handelsregister/, /öffentlicher Urkunde/],
    native: /Statuten/, gloss: /co-operative registry|Applicable law|\(verify\)/ },
  'ch-fr': { id: 'ch', lang: 'fr', city: 'Lausanne', name: 'Coopérative du Léman', law: /Code des obligations/, src: /fedlex\.admin\.ch\/eli\/cc\/27\/317_321_377/,
    rules: [/Sept membres au moins/, /trois personnes au moins/, /cinq jours au moins/, /un vingtième au moins/, /registre du commerce/, /forme authentique/],
    native: /Statuts/, gloss: /co-operative registry|Applicable law|\(verify\)/ },
  'ch-it': { id: 'ch', lang: 'it', city: 'Lugano', name: 'Cooperativa Ticino', law: /Codice delle obbligazioni|Diritto delle obbligazioni/, src: /fedlex\.admin\.ch\/eli\/cc\/27\/317_321_377/,
    rules: [/almeno sette membri/, /almeno tre membri/, /cinque giorni almeno/, /un ventesimo/, /registro di commercio/, /atto pubblico/],
    native: /Statuto/, gloss: /co-operative registry|Applicable law|\(verify\)/ },
  pt: { city: 'Lisboa', name: 'Cooperativa Tejo, CRL', law: /Lei n\.º 119\/2015/, src: /diariodarepublica\.pt\/dr\/detalhe\/lei\/119-2015-70139955/,
    rules: [/não pode ser inferior a três/, /presidente e dois vogais/, /15 dias de antecedência/, /cinco por cento/, /personalidade jurídica com o registo/],
    native: /Estatutos/, gloss: /co-operative registry|Applicable law|\(verify\)/ },
  'us-ma': { city: 'Boston', name: 'Boston Food Co-operative', lang: 'en', keep: true, law: /M\.G\.L\. chapter 157/, src: /malegislature\.gov\/Laws\/GeneralLaws\/PartI\/TitleXXII\/Chapter157/,
    rules: [/Seven or more persons/, /one tenth of the total par value/, /not less than ten per cent of its net profits|not less than ten per cent of net profits/, /chapter 156B/, /state secretary/],
    native: /By-?laws|Articles/i, gloss: /co-operative registry \(verify\)|Local co-operative statute|\(verify\)|TODO official/ },
  'us-me': { city: 'Portland', name: 'Casco Bay Food Cooperative', lang: 'en', keep: true, law: /Cooperatives, 13 M\.R\.S\. chapter 85 \(subc/, src: /legislature\.maine\.gov/,
    rules: [/Any 3 or more natural persons/, /Each member of an association shall/, /Regular meetings shall be held as/, /Not less than 10% of net/],
    native: /By-?laws|Articles/i, gloss: /\(verify\)|Local co-operative statute|TODO official/ },
  'us-ct': { city: 'Hartford', name: 'Hartford Cooperative Association', lang: 'en', keep: true, law: /Connecticut — Cooperative Associations \(/, src: /www\.cga\.ct\.gov/,
    rules: [/Three or more persons of lawful/, /The business of the association shall/, /No member shall be entitled to/, /The board of directors may appropriate/],
    native: /By-?laws|Articles/i, gloss: /\(verify\)|Local co-operative statute|TODO official/ },
  'us-vt': { city: 'Burlington', name: 'Champlain Cooperative', lang: 'en', keep: true, law: /11 V\.S\.A\. chapters 7 and 8/, src: /legislature\.vermont\.gov/,
    rules: [/Each shareholder shall have only one/, /There shall be set aside annually/, /Not more than ten percent of/, /No person may be accepted as/, /Nonmembers may serve as directors of/],
    native: /By-?laws|Articles/i, gloss: /\(verify\)|Local co-operative statute|TODO official/ },
  'us-nh': { city: 'Concord', name: 'Granite Consumers Cooperative', lang: 'en', keep: true, law: /N\.H\. RSA ch\. 301 and 301\-A — Cooperative/, src: /gc\.nh\.gov/,
    rules: [/Five or more persons, a majority/, /Each member of an association shall/, /At least 10 percent shall be/, /Five or more persons, a majority/, /The business of a cooperative marketing/, /Unless otherwise provided in the certificate/],
    native: /By-?laws|Articles/i, gloss: /\(verify\)|Local co-operative statute|TODO official/ },
  'us-ri': { city: 'Providence', name: 'Narragansett Cooperative', lang: 'en', keep: true, law: /R\.I\. Gen\. Laws chs\. 7\-6\.2 and 7\-8 — Work/, src: /webserver\.rilegislature\.gov/,
    rules: [/Each member of a workers[’'] cooperative/, /Each member of an association shall/, /The return upon capital shall not/, /Not less than ten percent \(10%\)/],
    native: /By-?laws|Articles/i, gloss: /\(verify\)|Local co-operative statute|TODO official/ },
  'us-de': { city: 'Wilmington', name: 'Wilmington Cooperative', lang: 'en', keep: true, law: /6 Del\. C\. ch\. 14 — Delaware Workers Coop/, src: /delcode\.delaware\.gov/,
    rules: [/The organizational documents shall provide that/, /At least a majority of the/, /At least a majority of the/, /The net earnings of a workers/],
    native: /By-?laws|Articles|Organizational/i, gloss: /\(verify\)|Local co-operative statute|TODO official/ },
  'us-md': { city: 'Baltimore', name: 'Baltimore Cooperative', lang: 'en', keep: true, law: /Md\. Code, Corps\./, src: /mgaleg\.maryland\.gov/,
    rules: [/Five or more adult individuals acting/, /Every cooperative shall have at least/, /A member of a cooperative organized/],
    native: /By-?laws|Articles|Organizational/i, gloss: /\(verify\)|Local co-operative statute|TODO official/ },
  'us-va': { city: 'Richmond', name: 'Richmond Cooperative', lang: 'en', keep: true, law: /Va\. Code tit\. 13\.1 ch\. 3 — Cooperative A/, src: /law\.lis\.virginia\.gov/,
    rules: [/Any number of persons, not less/, /No holder of common stock in/, /The board of directors shall annually/, /No member shall have more than/],
    native: /By-?laws|Articles|Organizational/i, gloss: /\(verify\)|Local co-operative statute|TODO official/ },
  'us-wv': { city: 'Charleston', name: 'Charleston Cooperative', lang: 'en', keep: true, law: /W\. Va\. Code ch\. 19 art\. 4 — Cooperative /, src: /code\.wvlegislature\.gov/,
    rules: [/The articles state the number of/, /In its bylaws, each association shall/, /The affairs of the association shall/, /No member or stockholder shall be/],
    native: /By-?laws|Articles|Organizational/i, gloss: /\(verify\)|Local co-operative statute|TODO official/ },
  'us-nc': { city: 'Raleigh', name: 'Raleigh Cooperative', lang: 'en', keep: true, law: /North Carolina — Mutual and Marketing As/, src: /www\.ncleg\.gov/,
    rules: [/Mutual associations: any number of persons,/, /Mutual associations: no shareholder shall own/, /Mutual associations: every such association shall/, /Marketing associations: three or more persons/, /Marketing associations: the affairs of the/, /Marketing associations: no member or stockholder/],
    native: /By-?laws|Articles|Organizational/i, gloss: /\(verify\)|Local co-operative statute|TODO official/ },
  'us-sc': { city: 'Columbia', name: 'Columbia Cooperative', lang: 'en', keep: true, law: /S\.C\. Code tit\. 33 ch\. 45 — Cooperative A/, src: /www\.scstatehouse\.gov/,
    rules: [/Five or more persons, residents of/, /No stockholder shall own shares of/, /The subscribers shall elect from themselves/, /They shall set aside annually not/],
    native: /By-?laws|Articles|Organizational/i, gloss: /\(verify\)|Local co-operative statute|TODO official/ },
  'us-ok': { city: 'Tulsa', name: 'Tulsa Cooperative', lang: 'en', keep: true, law: /18 O\.S\. ch\. 10 \(§§ 421\-437\) — Cooperativ/, src: /www\.oscn\.net/,
    rules: [/Ten or more persons may form/, /The articles state the number of/, /Each shareholder or subscriber shall be/, /Not less than ten percent \(10%\)/],
    native: /By-?laws|Articles|Organizational/i, gloss: /\(verify\)|Local co-operative statute|TODO official/ },
  'us-fl': { city: 'Tallahassee', name: 'Tallahassee Cooperative', lang: 'en', keep: true, law: /Florida Statutes chapters 618 and 619/, src: /www\.(leg\.state\.fl\.us|flsenate\.gov)/,
    rules: [/Three or more persons engaged in/, /The affairs of the association shall/, /No member in any association without/, /Three or more persons engaged in/],
    native: /By-?laws|Articles|Organizational/i, gloss: /\(verify\)|Local co-operative statute|TODO official/ },
  'us-ky': { city: 'Louisville', name: 'Louisville Cooperative', lang: 'en', keep: true, law: /KRS chapter 272/, src: /apps\.legislature\.ky\.gov/,
    rules: [/Cooperative corporations: any three \(3\) or/, /Cooperative corporations: by a vote of/, /Agricultural associations: five \(5\) or more/],
    native: /By-?laws|Articles|Organizational/i, gloss: /\(verify\)|Local co-operative statute|TODO official/ },
  'us-la': { city: 'Baton Rouge', name: 'Baton Rouge Cooperative', lang: 'en', keep: true, law: /La\. R\.S\. Title 12, Chapter 4/, src: /legis\.la\.gov/,
    rules: [/Electric cooperatives: five or more natural/, /Electric cooperatives: each member shall be/, /Electric cooperatives: the business and affairs/, /Seafood associations: ten or more persons,/, /Seafood associations: the affairs of the/, /Seafood associations: no member or stockholder/],
    native: /By-?laws|Articles|Organizational/i, gloss: /\(verify\)|Local co-operative statute|TODO official/ },
  'us-dc': { city: 'Washington', name: 'Washington Cooperative', lang: 'en', keep: true, law: /General Cooperative Association Act of 2/, src: /code\.dccouncil\.gov/,
    rules: [/Any 5 or more natural persons/, /Regular meetings of members shall be/, /Each member of an association shall/, /An association shall be managed by/, /Not less than 10% of net/],
    native: /By-?laws|Articles|Organizational/i, gloss: /\(verify\)|Local co-operative statute|TODO official/ },
  gt: { city: 'Quetzaltenango', name: 'Cooperativa Quetzaltenango', lang: 'es', keep: true, founders: FOUNDERS20, law: /Ley\ General\ de\ Cooperativas\ \(D/, src: /www\.inacop\.gob\.gt/,
    rules: [/Por\ lo\ menos\ veinte\ asociado/, /Sin\ fines\ de\ lucro;\ capital/, /Disolución\ por\ dos\ tercios\ d/, /En\ la\ liquidación,\ el\ saldo/],
    native: /Estatutos/, gloss: /co-operative registry|Applicable law|\(verify\)/ },
  sv: { city: 'Santa Ana', name: 'Cooperativa Santa Ana', lang: 'es', keep: true, founders: FOUNDERS20, law: /Ley\ General\ de\ Asociaciones\ Co/, src: /www\.mag\.gob\.sv/,
    rules: [/Un\ voto\ por\ asociado,\ sin\ im/, /No\ menos\ de\ quince\ asociados/, /Consejo\ de\ Administración:\ n/, /Al\ menos\ el\ diez\ por\ ciento/, /El\ saldo\ final\ de\ la\ liquida/],
    native: /Estatutos/, gloss: /co-operative registry|Applicable law|\(verify\)/ },
  pa: { city: 'David', name: 'Cooperativa David', lang: 'es', keep: true, founders: FOUNDERS20, law: /Ley\ N\.º\ 17\ de\ 1997\ —\ Régimen\ E/, src: /ipacoop\.gob\.pa/,
    rules: [/Un\ solo\ voto\ por\ asociado;\ i/, /El\ número\ mínimo\ de\ fundador/, /Junta\ de\ Directores:\ número/, /Las\ reservas\ patrimoniales,/],
    native: /Estatutos/, gloss: /co-operative registry|Applicable law|\(verify\)/ },
  do: { city: 'Santiago de los Caballeros', name: 'Cooperativa Santiago de los Caballeros', lang: 'es', keep: true, founders: FOUNDERS20, law: /Ley\ N\.º\ 127\ sobre\ Asociaciones/, src: /idecoop\.gob\.do/,
    rules: [/Igualdad\ entre\ los\ miembros;/, /Consejo\ de\ Administración\ de/, /Disolución\ por\ las\ dos\ terce/, /El\ Fondo\ de\ Reserva\ y\ cualqu/],
    native: /Estatutos/, gloss: /co-operative registry|Applicable law|\(verify\)/ },
  at: { city: 'Graz', name: 'Genossenschaft Graz eGen', lang: 'de', keep: true, law: /Genossenschaftsgesetz/, src: /ris\.bka\.gv\.at/,
    rules: [/die Eintragung dieses Vertrages/, /Vor erfolgter Eintragung in das/, /Der Vorstand kann aus einem Mi/, /wenn sie dauernd mindestens vi/],
    native: /Satzung|Statut/, gloss: /co-operative registry|Applicable law|\(verify\)/ },
  pl: { city: 'Kraków', name: 'Spółdzielnia Kraków', lang: 'pl', keep: true, law: /Prawo spółdzielcze/, src: /isap\.sejm\.gov\.pl/,
    rules: [/Spółdzielnia podlega obowiązkow/, /Spółdzielnia liczy co najmniej/, /Każdy członek ma jeden głos bez/, /Rada składa się co najmniej z t/],
    native: /Statut/, gloss: /co-operative registry|Applicable law|\(verify\)/ },
  li: { city: 'Vaduz', name: 'Genossenschaft Vaduz', lang: 'de', keep: true, law: /Personen- und Gesellschaftsrecht/, src: /gesetze\.li/,
    rules: [/einer nicht geschlossenen Zahl/, /der Eintragung im Handelsregist/, /wenigstens mehrheitlich aus Gen/, /genossenschaftlichen Zwecken er/],
    native: /Satzung|Statut/, gloss: /co-operative registry|Applicable law|\(verify\)/ },
  sm: { city: 'Serravalle', name: 'Cooperativa Titano', lang: 'it', keep: true, law: /Legge 29 novembre 1991 n\. 149/, src: /consigliograndeegenerale\.sm/,
    rules: [/si costituisce per atto pubbli/, /con una numero di soci non inf/, /Ogni socio ha diritto ad un vo/, /non meno del 33 % degli utili/, /dalla devoluzione dei residui/],
    native: /Statuto/, gloss: /co-operative registry|Applicable law|\(verify\)/ },
  bo: { city: 'Cochabamba', name: 'Cooperativa Cochabamba', lang: 'es', keep: true, law: /Ley\ N\.º\ 356\ —\ Ley\ General\ de\ C/, src: /www\.bcb\.gob\.bo/,
    rules: [/Nunca\ menos\ de\ diez\ asociada/, /Un\ solo\ voto\ por\ asociado,\ s/, /Fondos\ no\ repartibles:\ Reser/, /Estructura:\ Asamblea\ General/, /El\ remanente\ se\ entrega\ a\ la/],
    native: /Estatutos/, gloss: /co-operative registry|Applicable law|\(verify\)/ },
  py: { city: 'Encarnación', name: 'Cooperativa Encarnación', lang: 'es', keep: true, founders: FOUNDERS20, law: /Ley\ N\.º\ 438\/94\ de\ Cooperativas/, src: /www\.bacn\.gov\.py/,
    rules: [/No\ menos\ de\ veinte\ socios\ \(s/, /Diez\ por\ ciento\ como\ mínimo/, /La\ reserva\ legal\ y\ los\ fondo/, /Consejo\ de\ Administración:\ n/, /Reintegrado\ el\ valor\ nominal/],
    native: /Estatutos/, gloss: /co-operative registry|Applicable law|\(verify\)/ },
  cu: { city: 'Camagüey', name: 'Cooperativa Camagüey', lang: 'es', keep: true, law: /Decreto\-Ley\ 89\ de\ las\ cooperat/, src: /www\.gacetaoficial\.gob\.cu/,
    rules: [/Cooperativa\ de\ trabajo\ const/, /La\ escritura\ se\ inscribe\ en/, /Órganos\ mínimos:\ Asamblea\ Ge/, /Un\ porciento\ de\ las\ utilidad/],
    native: /Estatutos/, gloss: /co-operative registry|Applicable law|\(verify\)/ },
  ar: { city: 'Rosario', name: 'Cooperativa Rosario', lang: 'es', keep: true, law: /Ley de Cooperativas \(Ley N/, src: /argentina\.gob\.ar|infoleg\.gob\.ar/,
    rules: [/5º\.\ Cuentan\ con\ un\ número\ míni/, /Se\ consideran\ regularmente\ con/, /El\ cinco\ por\ ciento\ a\ reserva\ /, /Los\ consejeros\ deben\ ser\ asoci/],
    native: /Estatuto/, gloss: /co-operative registry|Applicable law|\(verify\)/ },
  br: { city: 'Porto Alegre', name: 'Cooperativa Porto Alegre', lang: 'pt', keep: true, founders: FOUNDERS20, law: /Lei\ nº\ 5\.764\/1971\ \(Política\ Na/, src: /planalto\.gov\.br|camara\.leg\.br/,
    rules: [/constituídas\ pelo\ número\ mínim/, /Fundo\ de\ Reserva\ destinado\ a\ r/, /composto\ exclusivamente\ de\ ass/],
    native: /Estatuto/, gloss: /co-operative registry|Applicable law|\(verify\)/ },
  mx: { city: 'Guadalajara', name: 'Cooperativa Guadalajara', lang: 'es', keep: true, law: /Ley\ General\ de\ Sociedades\ Coop/, src: /www\.diputados\.gob\.mx/,
    rules: [/Se\ reconoce\ un\ voto\ por\ socio,/, /deberá\ realizarse\ en\ asamblea\ /, /integrado\ por\ lo\ menos,\ por\ un/, /El\ Fondo\ de\ Reserva\ se\ constit/],
    native: /Estatuto/, gloss: /co-operative registry|Applicable law|\(verify\)/ },
  cl: { city: 'Valparaíso', name: 'Cooperativa Valparaíso', lang: 'es', keep: true, law: /Ley\ General\ de\ Cooperativas\ \(D/, src: /www\.bcn\.cl/,
    rules: [/a\ partir\ de\ un\ mínimo\ de\ cinco/, /deberá\ ser\ reducida\ a\ escritur/, /fondo\ de\ reserva\ legal\ con\ el\ /],
    native: /Estatuto/, gloss: /co-operative registry|Applicable law|\(verify\)/ },
  co: { city: 'Medellín', name: 'Cooperativa Medellín', lang: 'es', keep: true, law: /Ley 79 de 1988/, src: /www\.funcionpublica\.gov\.co/,
    rules: [/se\ constituirán\ por\ documento\ /, /El\ número\ mínimo\ de\ fundadores/, /Un\ veinte\ por\ ciento\ \(20%\)\ com/],
    native: /Estatuto/, gloss: /co-operative registry|Applicable law|\(verify\)/ },
  pe: { city: 'Arequipa', name: 'Cooperativa Arequipa', lang: 'es', keep: true, law: /Texto\ Único\ Ordenado\ de\ la\ Ley/, src: /www\.gob\.pe/,
    rules: [/adquiere\ personería\ jurídica\ d/, /El\ consejo\ de\ administración\ e/, /Rigen\ para\ la\ determinación\ y\ /],
    native: /Estatuto/, gloss: /co-operative registry|Applicable law|\(verify\)/ },
  uy: { city: 'Salto', name: 'Cooperativa Salto', lang: 'es', keep: true, law: /Ley N.{0,3}18\.407|impo\.com\.uy\/bases\/leyes\/18407/, src: /www\.impo\.com\.uy/,
    rules: [/Las\ cooperativas\ se\ constituir/, /La\ cooperativa\ será\ persona\ ju/, /El\ Consejo\ Directivo\ se\ compon/],
    native: /Estatuto/, gloss: /co-operative registry|Applicable law|\(verify\)/ },
  'us-pr': { city: 'Ponce', name: 'Cooperativa Ponce', lang: 'es', keep: true, law: /Ley\ General\ de\ Sociedades\ Coop/, src: /bvirtualogp\.pr\.gov/,
    rules: [/Ocho\ \(8\)\ o\ más\ personas\ domici/, /La\ cooperativa\ quedará\ debidam/, /compuesta\ por\ un\ número\ impar\ /, /no\ deberá\ ser\ menor\ del\ diez\ p/],
    native: /Estatuto/, gloss: /co-operative registry|Applicable law|\(verify\)/ },
  // OHADA — Acte uniforme relatif au droit des sociétés coopératives (AUSCOOP, JO OHADA n° 23 du 15 février 2011).
  sn: { city: 'Thiès', name: 'Coopérative Thiès', lang: 'fr', keep: true, founders: FOUNDERS20, law: /AUSCOOP/, src: /ohada\.org\/droit-des-societes-cooperatives/,
    rules: [/constituée à compter de l’assemblée générale constitutive/, /dispose d'une voix quelle que soit/, /réserve générale par prélèvements annuels/, /entre cinq personnes physiques ou morales au minimum/, /entre quinze personnes physiques ou morales au moins/],
    native: /Statuts/, gloss: /User members|Worker members|co-operative registry|\(verify\)/ },
  bj: { city: 'Cotonou', name: 'Coopérative Cotonou', lang: 'fr', keep: true, founders: FOUNDERS20, law: /AUSCOOP/, src: /ohada\.org\/droit-des-societes-cooperatives/,
    rules: [/constituée à compter de l’assemblée générale constitutive/, /dispose d'une voix quelle que soit/, /réserve générale par prélèvements annuels/, /entre cinq personnes physiques ou morales au minimum/, /entre quinze personnes physiques ou morales au moins/],
    native: /Statuts/, gloss: /User members|Worker members|co-operative registry|\(verify\)/ },
  bf: { city: 'Ouagadougou', name: 'Coopérative Ouagadougou', lang: 'fr', keep: true, founders: FOUNDERS20, law: /AUSCOOP/, src: /ohada\.org\/droit-des-societes-cooperatives/,
    rules: [/constituée à compter de l’assemblée générale constitutive/, /dispose d'une voix quelle que soit/, /réserve générale par prélèvements annuels/, /entre cinq personnes physiques ou morales au minimum/, /entre quinze personnes physiques ou morales au moins/],
    native: /Statuts/, gloss: /User members|Worker members|co-operative registry|\(verify\)/ },
  cm: { city: 'Douala', name: 'Coopérative Douala', lang: 'fr', keep: true, founders: FOUNDERS20, law: /AUSCOOP/, src: /ohada\.org\/droit-des-societes-cooperatives/,
    rules: [/constituée à compter de l’assemblée générale constitutive/, /dispose d'une voix quelle que soit/, /réserve générale par prélèvements annuels/, /entre cinq personnes physiques ou morales au minimum/, /entre quinze personnes physiques ou morales au moins/],
    native: /Statuts/, gloss: /User members|Worker members|co-operative registry|\(verify\)/ },
  cf: { city: 'Bangui', name: 'Coopérative Bangui', lang: 'fr', keep: true, founders: FOUNDERS20, law: /AUSCOOP/, src: /ohada\.org\/droit-des-societes-cooperatives/,
    rules: [/constituée à compter de l’assemblée générale constitutive/, /dispose d'une voix quelle que soit/, /réserve générale par prélèvements annuels/, /entre cinq personnes physiques ou morales au minimum/, /entre quinze personnes physiques ou morales au moins/],
    native: /Statuts/, gloss: /User members|Worker members|co-operative registry|\(verify\)/ },
  km: { city: 'Moroni', name: 'Coopérative Moroni', lang: 'fr', keep: true, founders: FOUNDERS20, law: /AUSCOOP/, src: /ohada\.org\/droit-des-societes-cooperatives/,
    rules: [/constituée à compter de l’assemblée générale constitutive/, /dispose d'une voix quelle que soit/, /réserve générale par prélèvements annuels/, /entre cinq personnes physiques ou morales au minimum/, /entre quinze personnes physiques ou morales au moins/],
    native: /Statuts/, gloss: /User members|Worker members|co-operative registry|\(verify\)/ },
  cg: { city: 'Brazzaville', name: 'Coopérative Brazzaville', lang: 'fr', keep: true, founders: FOUNDERS20, law: /AUSCOOP/, src: /ohada\.org\/droit-des-societes-cooperatives/,
    rules: [/constituée à compter de l’assemblée générale constitutive/, /dispose d'une voix quelle que soit/, /réserve générale par prélèvements annuels/, /entre cinq personnes physiques ou morales au minimum/, /entre quinze personnes physiques ou morales au moins/],
    native: /Statuts/, gloss: /User members|Worker members|co-operative registry|\(verify\)/ },
  ci: { city: 'Abidjan', name: 'Coopérative Abidjan', lang: 'fr', keep: true, founders: FOUNDERS20, law: /AUSCOOP/, src: /ohada\.org\/droit-des-societes-cooperatives/,
    rules: [/constituée à compter de l’assemblée générale constitutive/, /dispose d'une voix quelle que soit/, /réserve générale par prélèvements annuels/, /entre cinq personnes physiques ou morales au minimum/, /entre quinze personnes physiques ou morales au moins/],
    native: /Statuts/, gloss: /User members|Worker members|co-operative registry|\(verify\)/ },
  ga: { city: 'Libreville', name: 'Coopérative Libreville', lang: 'fr', keep: true, founders: FOUNDERS20, law: /AUSCOOP/, src: /ohada\.org\/droit-des-societes-cooperatives/,
    rules: [/constituée à compter de l’assemblée générale constitutive/, /dispose d'une voix quelle que soit/, /réserve générale par prélèvements annuels/, /entre cinq personnes physiques ou morales au minimum/, /entre quinze personnes physiques ou morales au moins/],
    native: /Statuts/, gloss: /User members|Worker members|co-operative registry|\(verify\)/ },
  gn: { city: 'Conakry', name: 'Coopérative Conakry', lang: 'fr', keep: true, founders: FOUNDERS20, law: /AUSCOOP/, src: /ohada\.org\/droit-des-societes-cooperatives/,
    rules: [/constituée à compter de l’assemblée générale constitutive/, /dispose d'une voix quelle que soit/, /réserve générale par prélèvements annuels/, /entre cinq personnes physiques ou morales au minimum/, /entre quinze personnes physiques ou morales au moins/],
    native: /Statuts/, gloss: /User members|Worker members|co-operative registry|\(verify\)/ },
  ml: { city: 'Bamako', name: 'Coopérative Bamako', lang: 'fr', keep: true, founders: FOUNDERS20, law: /AUSCOOP/, src: /ohada\.org\/droit-des-societes-cooperatives/,
    rules: [/constituée à compter de l’assemblée générale constitutive/, /dispose d'une voix quelle que soit/, /réserve générale par prélèvements annuels/, /entre cinq personnes physiques ou morales au minimum/, /entre quinze personnes physiques ou morales au moins/],
    native: /Statuts/, gloss: /User members|Worker members|co-operative registry|\(verify\)/ },
  ne: { city: 'Niamey', name: 'Coopérative Niamey', lang: 'fr', keep: true, founders: FOUNDERS20, law: /AUSCOOP/, src: /ohada\.org\/droit-des-societes-cooperatives/,
    rules: [/constituée à compter de l’assemblée générale constitutive/, /dispose d'une voix quelle que soit/, /réserve générale par prélèvements annuels/, /entre cinq personnes physiques ou morales au minimum/, /entre quinze personnes physiques ou morales au moins/],
    native: /Statuts/, gloss: /User members|Worker members|co-operative registry|\(verify\)/ },
  cd: { city: 'Kinshasa', name: 'Coopérative Kinshasa', lang: 'fr', keep: true, founders: FOUNDERS20, law: /AUSCOOP/, src: /ohada\.org\/droit-des-societes-cooperatives/,
    rules: [/constituée à compter de l’assemblée générale constitutive/, /dispose d'une voix quelle que soit/, /réserve générale par prélèvements annuels/, /entre cinq personnes physiques ou morales au minimum/, /entre quinze personnes physiques ou morales au moins/],
    native: /Statuts/, gloss: /User members|Worker members|co-operative registry|\(verify\)/ },
  td: { city: 'Ndjamena', name: 'Coopérative Ndjamena', lang: 'fr', keep: true, founders: FOUNDERS20, law: /AUSCOOP/, src: /ohada\.org\/droit-des-societes-cooperatives/,
    rules: [/constituée à compter de l’assemblée générale constitutive/, /dispose d'une voix quelle que soit/, /réserve générale par prélèvements annuels/, /entre cinq personnes physiques ou morales au minimum/, /entre quinze personnes physiques ou morales au moins/],
    native: /Statuts/, gloss: /User members|Worker members|co-operative registry|\(verify\)/ },
  tg: { city: 'Lomé', name: 'Coopérative Lomé', lang: 'fr', keep: true, founders: FOUNDERS20, law: /AUSCOOP/, src: /ohada\.org\/droit-des-societes-cooperatives/,
    rules: [/constituée à compter de l’assemblée générale constitutive/, /dispose d'une voix quelle que soit/, /réserve générale par prélèvements annuels/, /entre cinq personnes physiques ou morales au minimum/, /entre quinze personnes physiques ou morales au moins/],
    native: /Statuts/, gloss: /User members|Worker members|co-operative registry|\(verify\)/ },
  gw: { city: 'Bissau', name: 'Cooperativa Bissau', lang: 'pt', keep: true, founders: FOUNDERS20, law: /AUSCOOP/, src: /ohada\.org\/droit-des-societes-cooperatives/,
    rules: [/assembleia geral constitutiva/, /dispõe de um voto/, /reserva geral/, /no mínimo, cinco pessoas/, /pelo menos, quinze pessoas/, /Registo das Sociedades Cooperativas/],
    native: /Estatutos/, gloss: /User members|co-operative registry|\(verify\)/ },
  gq: { city: 'Malabo', name: 'Cooperativa Malabo', lang: 'es', keep: true, founders: FOUNDERS20, law: /AUSCOOP/, src: /ohada\.org\/droit-des-societes-cooperatives/,
    rules: [/asamblea general constitutiva/, /dispone de un voto/, /reserva general/, /mínimo de cinco personas/, /al menos quince personas/, /Registro de Sociedades Cooperativas/],
    native: /Estatutos/, gloss: /User members|co-operative registry|\(verify\)/ },
  ug: { city: 'Kampala', name: 'Kampala Co-operative Society', lang: 'en', keep: true, law: /Cooperative Societies Act \(Chapter 107\)/, src: /media\.ulii\.org/,
    rules: [/136\(3\)/, /not shared among members while the co-operative operates/],
    native: /Articles|By-?laws/i, gloss: /co-operative registry \(verify\)|TODO official/ },
  mw: { city: 'Lilongwe', name: 'Lilongwe Co-operative Society', lang: 'en', keep: true, law: /Cooperative Societies Act \(Chapter 47:02\)/, src: /media\.malawilii\.org/,
    rules: [/82\(3\)/, /not shared among members while the co-operative operates/],
    native: /Articles|By-?laws/i, gloss: /co-operative registry \(verify\)|TODO official/ },
  mu: { city: 'Port Louis', name: 'Port Louis Co-operative Society', lang: 'en', keep: true, law: /Co-operatives Act 2016/, src: /cooperatives\.govmu\.org/,
    rules: [/100\(1\)\(j\)/, /Co-operative Development Fund/],
    native: /Articles|By-?laws/i, gloss: /co-operative registry \(verify\)|TODO official/ },
  my: { city: 'Kuala Lumpur', name: 'Koperasi Kuala Lumpur Berhad', lang: 'en', keep: true, law: /Co-operative Societies Act 1993/, src: /skm\.gov\.my/,
    rules: [/79\(4\)/, /57\(1\)/, /Co-operative Central Fund/],
    native: /Articles|By-?laws/i, gloss: /co-operative registry \(verify\)|TODO official/ },
  vu: { city: 'Port Vila', name: 'Port Vila Co-operative Society Limited', lang: 'en', keep: true, law: /Co-operative Societies Act \[CAP\. 152\]/, src: /cooperative\.gov\.vu/,
    rules: [/46\(3\)/, /34\(1\)/],
    native: /Articles|By-?laws/i, gloss: /co-operative registry \(verify\)|TODO official/ },
  to: { city: 'Nukuʻalofa', name: 'Nukualofa Co-operative Society Limited', lang: 'en', keep: true, law: /Co-operative Societies Act \(CAP\. 17\.02\)/, src: /ago\.gov\.to/,
    rules: [/50\(3\)/, /38\(1\)/],
    native: /Articles|By-?laws/i, gloss: /co-operative registry \(verify\)|TODO official/ },
  sb: { city: 'Honiara', name: 'Honiara Co-operative', lang: 'en', keep: true, law: /Co-operative Societies Act \[Cap 164\]/, src: /commerce\.gov\.sb/,
    rules: [/42\(3\)/, /30\(1\)/],
    native: /Articles|By-?laws/i, gloss: /co-operative registry \(verify\)|TODO official/ },
};
const only = process.env.JUR ? process.env.JUR.split(',') : Object.keys(CASES);
const browser = await chromium.launch();
const fails = [];
for (const key of only) {
  const c = CASES[key]; const jur = c.id || key; const want = c.lang || jur;
  const page = await (await browser.newContext({ viewport: { width: 1280, height: 900 } })).newPage();
  const errors = [];
  page.on('pageerror', e => errors.push(e.message));
  try {
    await openStudio(page, base, jur);
    const n = await stepCount(page);
    let orient = null;
    for (let i = 0; i < n - 1; i += 1) {
      if (!orient) orient = await runOrientation(page);
      if (!(await nextStep(page, { 'siege-ville': c.city, 'coop-name': c.name, domaine: 'produzione locale', fondateurs: c.founders || FOUNDERS }))) { fails.push(`${key} : bloqué à l'étape ${i + 1}`); break; }
    }
    if (want !== jur && !c.keep) {
      await page.locator('#doc-primary-lang').selectOption(want, { force: true });
      await page.waitForFunction((l) => window.__mutuaMasterDoc && window.__mutuaMasterDoc.lang === l, want, { timeout: 10_000 }).catch(() => {});
    }
    await page.waitForFunction(() => !!window.__mutuaMasterDoc, null, { timeout: 10_000 });
    const doc = await page.evaluate(() => ({ lang: window.__mutuaMasterDoc.lang, html: window.GovernanceDocumentAssembler.treeToHtml(window.__mutuaMasterDoc) }));
    const t = doc.html.replace(/<style[\s\S]*?<\/style>/g, ' ').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ');
    // Le bloc « avis juridique » trilingue de la couverture est volontaire ; on le retire avant de chercher des gloses.
    const body = t.replace(/Legal notice Mutua prepared[^]*?No compliance is certified automatically\./, ' ');
    if (doc.lang !== want) fails.push(`${key} : document en « ${doc.lang} »`);
    if (!c.native.test(t)) fails.push(`${key} : document pas dans la langue nationale`);
    if (!c.law.test(t)) fails.push(`${key} : loi nationale non citée`);
    if (!c.src.test(t)) fails.push(`${key} : source officielle absente`);
    for (const re of c.rules) if (!re.test(t)) fails.push(`${key} : règle ${re} absente`);
    if (c.gloss.test(body)) fails.push(`${key} : glose anglaise ${body.match(c.gloss)[0]}`);
    if (/\{\{|\bundefined\b|\bNaN\b|\bTODO\b/.test(t)) fails.push(`${key} : trou de modèle`);
    if (shots) { await page.setContent(doc.html); await page.screenshot({ path: `${shots}/statuts-${key}.png` }); }
  } catch (e) { fails.push(`${key} : ${e.message}`); }
  if (errors.length) fails.push(...errors.map(e => `${key} : erreur JS : ${e}`));
  await page.close();
}
await browser.close();
if (fails.length) { console.error('✗ national-eu\n  ' + fails.join('\n  ')); process.exit(1); }
console.log(`✓ national-eu — ${only.join(', ')} : statuts dans la langue de la loi, règles clés sourcées`);
