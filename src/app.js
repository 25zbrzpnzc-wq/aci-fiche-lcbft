'use strict';
/* =====================================================================
   Fiche dossier LCB-FT · réseau ACI Immobilier
   Tout se passe dans le navigateur : aucune donnée n'est envoyée.
   ===================================================================== */
const VERSION = '2.0';

const SOCIETES = {
  TLI: { nom: 'TLI', forme: 'SARL', siren: '819 552 860', gerant: 'Antonio Da Costa', seuil: 600000,
         agences: ['Agence ACI de Bornel', 'Agence ACI de Sainte-Geneviève'] },
  LTI: { nom: 'L.T.I.', forme: 'SARL', siren: '801 761 982', gerant: 'Antonio Da Costa', seuil: 450000,
         agences: ['Agence ACI de Méru'] },
  AMI_CHARS: { nom: 'AMI Chars', forme: 'SARL', siren: '811 766 542', gerant: 'Aurélien Meunier', seuil: 450000,
         agences: ['Agence ACI de Chars'] },
  AMI_CHAUMONT: { nom: 'AMI Chaumont', forme: 'EURL', siren: '853 774 693', gerant: 'Aurélien Meunier', seuil: 450000,
         agences: ['Agence ACI de Chaumont-en-Vexin'] },
  AMI_GISORS: { nom: 'AMI Gisors', forme: 'SARL', siren: '799 558 812', gerant: 'Aurélien Meunier', seuil: 600000,
         agences: ['Agence ACI de Gisors'] },
  AMI_ETREPAGNY: { nom: 'AMI Étrépagny', forme: 'SASU', siren: '911 406 262', gerant: 'Aurélien Meunier', seuil: 300000,
         agences: ['Agence ACI d’Étrépagny'] },
  AMI_GASNY: { nom: 'AMI Gasny', forme: 'SASU', siren: '994 735 272', gerant: 'Aurélien Meunier', seuil: 350000,
         agences: ['Agence ACI de Gasny'] },
};
/* l'agent choisit son agence ; la société titulaire de la carte en découle */
const AGENCES = [
  ['Agence ACI de Bornel', 'TLI'],
  ['Agence ACI de Chars', 'AMI_CHARS'],
  ['Agence ACI de Chaumont-en-Vexin', 'AMI_CHAUMONT'],
  ['Agence ACI d’Étrépagny', 'AMI_ETREPAGNY'],
  ['Agence ACI de Gasny', 'AMI_GASNY'],
  ['Agence ACI de Gisors', 'AMI_GISORS'],
  ['Agence ACI de Méru', 'LTI'],
  ['Agence ACI de Sainte-Geneviève', 'TLI'],
];
const socOfAgence = a => (AGENCES.find(x => x[0] === a) || [])[1] || '';
const PIECES = ['CNI', 'Passeport', 'Titre de séjour', 'Permis de conduire'];
const MESURES = [
  ['certif', 'Copie certifiée conforme par un tiers indépendant (par exemple le notaire de la succession)', 'Copie certifiée'],
  ['pro', 'Confirmation de son identité par un autre professionnel assujetti (notaire, banque, avocat)', 'Confirmation d’un professionnel'],
  ['paiement', 'Premier paiement venant d’un compte bancaire ouvert à son nom', 'Premier paiement d’un compte à son nom'],
  ['esign', 'Signature électronique avancée ou qualifiée, ou lettre recommandée électronique', 'Signature électronique'],
];
const SIGNAUX = [
  ['prix', 'Prix incohérent avec le marché'],
  ['presse', 'Client pressé, sans négociation'],
  ['revenus', 'Revenus incohérents avec le prix'],
  ['refus', 'Refus de fournir des justificatifs'],
  ['substitution', 'Changement d’acquéreur, substitution'],
  ['tiers', 'Tiers très présent ou qui paie'],
  ['complexe', 'Montage complexe sans raison'],
  ['revente', 'Revente rapide, forte plus-value'],
  ['especes', 'Demande de paiement en espèces'],
  ['fonds', 'Fonds de l’étranger ou d’un tiers sans justificatif'],
  ['jamais', 'Client jamais rencontré, difficile à identifier'],
  ['autre', 'Autre'],
];
const ORIGINES = [['epargne', 'Épargne'], ['vente', 'Vente d’un bien'], ['donation', 'Donation, succession'], ['etranger', 'Étranger'], ['tiers', 'Tiers']];
const OBJETS = ['Résidence principale', 'Résidence secondaire', 'Investissement locatif', 'Autre'];
const DECISIONS = [['poursuivre', 'Poursuivre'], ['vr', 'Vigilance renforcée'], ['remontee', 'Remontée au déclarant'], ['stop', 'Ne pas poursuivre']];
const GERANT_DEC = [['poursuivre', 'Poursuivre l’opération'], ['remontee', 'Remonter au déclarant'], ['stop', 'Ne pas poursuivre']];
const NIV = { f: 'Faible', m: 'Moyen', e: 'Élevé' };

/* ---------- utilitaires ---------- */
const pad2 = n => String(n).padStart(2, '0');
function today() { const d = new Date(); return `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`; }
function frDate(iso) { if (!iso) return ''; const [y, m, d] = iso.split('-'); return `${d}/${m}/${y}`; }
function addMonths(iso, n) { const [y, m, d] = iso.split('-').map(Number); const dt = new Date(y, m - 1 + n, d); return `${dt.getFullYear()}-${pad2(dt.getMonth() + 1)}-${pad2(dt.getDate())}`; }
function addYears(iso, n) { return addMonths(iso, 12 * n); }
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const num = s => { const v = parseFloat(String(s || '').replace(/[\s  €]/g, '').replace(',', '.')); return isFinite(v) ? v : NaN; };
const euros = v => isFinite(v) ? Math.round(v).toString().replace(/\B(?=(\d{3})+(?!\d))/g, '\u00a0') + '\u00a0€' : '';
const filled = v => String(v ?? '').trim() !== '';
function getP(o, p) { return p.split('.').reduce((a, k) => (a == null ? a : a[k]), o); }
function setP(o, p, v) { const ks = p.split('.'); const last = ks.pop(); const t = ks.reduce((a, k) => a[k], o); t[last] = v; }
const fullName = p => [String(p.nom || '').toUpperCase().trim(), String(p.prenoms || '').trim()].filter(Boolean).join(' ');

/* ---------- état ---------- */
function newPerson() {
  return { nom: '', prenoms: '', naissance: '', lieu: '', nationalite: '', adresse: '', profession: '', residence: 'France',
    paysRisque: '', piece: '', pieceNum: '', pieceValid: '', prorogee: false, rencontre: '', vuLe: today(), recuLe: today(),
    recto: [], verso: [], versoInclus: false, mesures: {}, mesuresFiles: { certif: [], pro: [], paiement: [], esign: [] },
    ppe: '', ppeLe: today(), gels: '', gelsLe: today(), gelsNote: '' };
}
function newBE() {
  return { meme: '', nom: '', prenoms: '', naissance: '', nationalite: '', controle: '', id: [],
    ppe: '', ppeLe: today(), gels: '', gelsLe: today(), gelsNote: '' };
}
function newState() {
  return {
    soc: '', agence: '', collab: '', role: '', dossier: '', bien: '', prix: '', clientType: '',
    persons: [newPerson()],
    mandataire: '',
    rep: { nom: '', prenoms: '', naissance: '', nationalite: '', adresse: '', qualite: '', id: [], procuration: [],
      ppe: '', ppeLe: today(), gels: '', gelsLe: today(), gelsNote: '' },
    societe: { denom: '', siren: '', forme: '', kbisDate: '', kbis: [], statuts: [], pouvoir: [], rbe: [], conforme: '', conformeNote: '',
      gels: '', gelsLe: today(), gelsNote: '' },
    be: [newBE()],
    fonds: { objet: '', objetAutre: '', pret: '', pretMontant: '', banque: '', apport: '', origines: {}, important: '', coherent: '',
      attType: '', att: [], paysFonds: '', paysFondsRisque: '', attEtranger: [], tiersNom: '', tiersLien: '', attTiers: [], tiersId: [] },
    signauxAny: '', signaux: Object.fromEntries(SIGNAUX.map(([k]) => [k, { on: false, leve: '', note: '' }])), autreTxt: '',
    risque: { niveau: '', moyenNote: '', sources: false, sourcesNote: '', analyse: '', compl: [], gerant: '', gerantDecision: '',
      gerantSig: '', decision: '', observations: '', collabSig: '' },
  };
}
let S = newState();
let STEP = 'dossier';
let DIRTY = false;
let DONE = null; // nom du dernier fichier généré

/* ---------- logique métier ---------- */
const soc = () => SOCIETES[S.soc];
const isPM = () => S.clientType === 'pm';
const isAcq = () => S.role === 'acquereur';
const roleLabel = (cap) => (S.role === 'vendeur' ? (cap ? 'Vendeur' : 'vendeur') : S.role === 'acquereur' ? (cap ? 'Acquéreur' : 'acquéreur') : (cap ? 'Client' : 'client'));
const signLabel = (i) => isPM() ? (S.persons.length > 1 ? `Signataire n° ${i + 1}` : 'Personne qui signe pour la société')
  : (S.persons.length > 1 ? `${roleLabel(true)} n° ${i + 1}` : roleLabel(true));
const beOwn = b => b.meme === '';               // bénéficiaire effectif à vérifier séparément
const pieceNeedsVerso = p => p.piece && p.piece !== 'Passeport';
const foreignRes = p => filled(p.residence) && !/^\s*france\s*$/i.test(p.residence);

/* personnes physiques à interroger (PPE) et à chercher (gels) */
function ppeTargets() {
  const t = S.persons.map((p, i) => ({ o: p, label: `${signLabel(i)}${fullName(p) ? ' · ' + fullName(p) : ''}` }));
  if (!isPM() && S.mandataire === 'oui') t.push({ o: S.rep, label: `Personne pour qui il agit${fullName(S.rep) ? ' · ' + fullName(S.rep) : ''}` });
  if (isPM()) S.be.forEach((b, i) => { if (beOwn(b)) t.push({ o: b, label: `Bénéficiaire effectif n° ${i + 1}${fullName(b) ? ' · ' + fullName(b) : ''}` }); });
  return t;
}
function gelsTargets() {
  const t = ppeTargets();
  if (isPM()) t.splice(S.persons.length, 0, { o: S.societe, label: `La société${filled(S.societe.denom) ? ' · ' + S.societe.denom : ''}`, isSoc: true });
  return t;
}

function computeRisk() {
  const e = [], m = [];
  const sc = soc();
  const prix = num(S.prix);
  if (sc && isFinite(prix) && prix > sc.seuil) e.push(`Prix au-delà de ${euros(sc.seuil)} (seuil de ${sc.nom})`);
  ppeTargets().forEach(t => { if (t.o.ppe === 'oui') e.push(`Personne politiquement exposée : ${t.label}`); });
  S.persons.forEach((p, i) => { if (foreignRes(p) && p.paysRisque === 'oui') e.push(`Pays de résidence sur une liste GAFI ou UE : ${signLabel(i)}`); });
  if (isAcq()) {
    const F = S.fonds;
    if (F.origines.etranger && F.paysFondsRisque === 'oui') e.push('Fonds venant d’un pays des listes GAFI ou UE');
    if (F.coherent === 'non') e.push('Profil incohérent avec le montant de l’opération');
  }
  SIGNAUX.forEach(([k, l]) => { const s = S.signaux[k]; if (sigOn(k) && s.leve !== 'oui') e.push(`Signal d’alerte non levé : ${k === 'autre' && filled(S.autreTxt) ? S.autreTxt : l}`); });

  if (isPM()) m.push('Client personne morale (bénéficiaire effectif)');
  if (isPM() && S.societe.conforme === 'non') m.push('Registre des bénéficiaires effectifs différent de ce qui a été constaté');
  S.persons.forEach((p, i) => {
    if (p.rencontre === 'non') m.push(`Client non rencontré : ${signLabel(i)}`);
    if (foreignRes(p)) m.push(`Client non-résident : ${signLabel(i)}`);
  });
  if (!isPM() && S.mandataire === 'oui') m.push('Le client agit pour le compte d’un tiers');
  if (isAcq()) {
    const F = S.fonds;
    if (F.pret === 'non') m.push('Achat sans prêt');
    if (F.pret === 'oui' && F.important === 'oui') m.push('Apport très important au regard des revenus');
    if (F.origines.etranger) m.push('Fonds venant de l’étranger');
    if (F.origines.tiers) m.push('Fonds d’un tiers');
  }
  SIGNAUX.forEach(([k, l]) => { const s = S.signaux[k]; if (sigOn(k) && s.leve === 'oui') m.push(`Signal levé : ${k === 'autre' && filled(S.autreTxt) ? S.autreTxt : l}`); });
  const min = e.length ? 'e' : m.length ? 'm' : 'f';
  return { min, e, m };
}
const rank = { f: 0, m: 1, e: 2 };
function niveau() { const r = computeRisk(); const n = S.risque.niveau; return n && rank[n] >= rank[r.min] ? n : r.min; }

/* attestations requises sur l'origine des fonds (§ 7) */
function attNeeds() {
  const F = S.fonds;
  return {
    origine: isAcq() && (F.pret === 'non' || (F.pret === 'oui' && F.important === 'oui') || F.coherent === 'non'),
    etranger: isAcq() && !!F.origines.etranger,
    tiers: isAcq() && !!F.origines.tiers,
  };
}


/* =====================================================================
   Interface (parcours simplifié pour les collaborateurs)
   ===================================================================== */
function steps() {
  const s = [['dossier', 'Le dossier'], ['client', isPM() ? 'Le signataire' : 'Le client']];
  if (isPM()) s.push(['societe', 'La société']);
  if (isAcq()) s.push(['fonds', 'Le financement']);
  s.push(['fin', 'Vérifications'], ['fiche', 'Télécharger']);
  return s;
}
const sigOn = k => S.signauxAny === 'oui' && !!S.signaux[k].on;
const TRIED = new Set();      // étapes où l'on a déjà cliqué sur « Continuer »
const EDITD = new Set();      // dates que l'agent a choisi de modifier
let SHOWNIV = false;          // choix manuel du niveau de risque affiché
let BADK = new Set();         // champs manquants de l'étape affichée

/* ---------- préférences mémorisées sur cet ordinateur (société, agence, nom) ---------- */
const PREF_KEY = 'aci-lcbft-prefs';
function loadPrefs() { try { const p = JSON.parse(localStorage.getItem(PREF_KEY) || '{}'); if (p.collab) S.collab = p.collab; if (p.agence && socOfAgence(p.agence)) { S.agence = p.agence; S.soc = socOfAgence(p.agence); S.risque.gerant = soc().gerant; } } catch (e) { } }
function savePrefs() { try { localStorage.setItem(PREF_KEY, JSON.stringify({ soc: S.soc, agence: S.agence, collab: S.collab })); } catch (e) { } }

/* ---------- contrôles : ce qui manque ---------- */
function stepOfTarget(o) { return (o === S.societe || S.be.includes(o)) ? 'societe' : 'client'; }
function issues() {
  const L = [];
  const add = (step, msg, k, kind = 'miss') => L.push({ step, msg, k, kind });
  const T = today();
  const need = (step, k, msg) => { if (!filled(getP(S, k))) add(step, msg, k); };
  const files = (step, k, msg) => { const a = getP(S, k); if (!a || !a.length) add(step, msg, k); };

  // le dossier
  need('dossier', 'agence', 'Votre agence');
  need('dossier', 'collab', 'Votre nom');
  need('dossier', 'role', 'Vendeur ou acquéreur');
  need('dossier', 'clientType', 'Particulier ou société');
  need('dossier', 'dossier', S.role === 'vendeur' ? 'Le numéro de mandat' : 'Le numéro de dossier');
  need('dossier', 'bien', 'L’adresse du bien');
  if (!isFinite(num(S.prix)) || num(S.prix) <= 0) add('dossier', S.role === 'vendeur' ? 'Le prix du mandat' : 'Le prix de l’offre', 'prix');

  // le client
  S.persons.forEach((p, i) => {
    const w = signLabel(i) + ' : ', pre = `persons.${i}`;
    need('client', pre + '.nom', w + 'nom'); need('client', pre + '.prenoms', w + 'prénoms');
    need('client', pre + '.naissance', w + 'date de naissance'); need('client', pre + '.lieu', w + 'lieu de naissance');
    need('client', pre + '.nationalite', w + 'nationalité'); need('client', pre + '.profession', w + 'profession');
    need('client', pre + '.adresse', w + 'adresse'); need('client', pre + '.residence', w + 'pays où il habite');
    if (foreignRes(p)) need('client', pre + '.paysRisque', w + 'pays à risque ou non');
    need('client', pre + '.piece', w + 'type de pièce d’identité');
    need('client', pre + '.pieceNum', w + 'numéro de la pièce');
    if (!filled(p.pieceValid)) add('client', w + 'date de fin de validité de la pièce', pre + '.pieceValid');
    else {
      const fin = p.piece === 'CNI' && p.prorogee ? addYears(p.pieceValid, 5) : p.pieceValid;
      if (fin < T) add('client', w + 'pièce d’identité périmée, il en faut une valable', pre + '.pieceValid', 'stop');
    }
    need('client', pre + '.rencontre', w + 'rencontré ou non');
    if (p.rencontre === 'oui' && (!filled(p.vuLe) || p.vuLe > T)) add('client', w + 'date à laquelle vous avez vu l’original', pre + '.vuLe');
    if (p.rencontre === 'non' && (!filled(p.recuLe) || p.recuLe > T)) add('client', w + 'date de réception de la copie', pre + '.recuLe');
    files('client', pre + '.recto', w + 'photo de la pièce d’identité (recto)');
    if (pieceNeedsVerso(p) && !p.versoInclus) files('client', pre + '.verso', w + 'photo du verso de la pièce');
    if (p.rencontre === 'non') {
      const on = MESURES.filter(([k]) => p.mesures[k]);
      if (!on.length) add('client', w + 'jamais rencontré : choisir une vérification en plus', pre + '.mesures');
      on.forEach(([k, , short]) => files('client', `${pre}.mesuresFiles.${k}`, `${w}justificatif « ${short} »`));
    }
  });
  if (!isPM()) {
    need('client', 'mandataire', 'Le client agit-il pour quelqu’un d’autre ?');
    if (S.mandataire === 'oui') {
      const w = 'Personne pour qui il agit : ';
      need('client', 'rep.nom', w + 'nom'); need('client', 'rep.prenoms', w + 'prénoms');
      need('client', 'rep.naissance', w + 'date de naissance'); need('client', 'rep.nationalite', w + 'nationalité');
      need('client', 'rep.adresse', w + 'adresse'); need('client', 'rep.qualite', w + 'lien (procuration, tutelle…)');
      files('client', 'rep.id', w + 'photo de sa pièce d’identité');
      files('client', 'rep.procuration', w + 'la procuration');
    }
  }

  // la société
  if (isPM()) {
    const so = S.societe, w = 'Société : ';
    need('societe', 'societe.denom', w + 'nom'); need('societe', 'societe.forme', w + 'forme (SCI, SARL…)'); need('societe', 'societe.siren', w + 'SIREN');
    if (!filled(so.kbisDate)) add('societe', w + 'date du Kbis', 'societe.kbisDate');
    else if (so.kbisDate > T) add('societe', w + 'la date du Kbis ne peut pas être dans le futur', 'societe.kbisDate');
    else if (so.kbisDate < addMonths(T, -3)) add('societe', w + 'Kbis de plus de 3 mois, il en faut un récent', 'societe.kbisDate', 'stop');
    files('societe', 'societe.kbis', w + 'le Kbis'); files('societe', 'societe.statuts', w + 'les statuts');
    files('societe', 'societe.pouvoir', w + 'le pouvoir du signataire'); files('societe', 'societe.rbe', w + 'l’extrait du registre des bénéficiaires effectifs');
    need('societe', 'societe.conforme', w + 'le registre correspond-il ?');
    if (so.conforme === 'non') need('societe', 'societe.conformeNote', w + 'expliquer la différence');
    if (!S.be.length) add('societe', 'Au moins un bénéficiaire effectif', 'be');
    S.be.forEach((b, i) => {
      const w2 = `Bénéficiaire effectif n° ${i + 1} : `, pre = `be.${i}`;
      need('societe', pre + '.controle', w2 + '% détenu ou rôle');
      if (beOwn(b)) {
        need('societe', pre + '.nom', w2 + 'nom'); need('societe', pre + '.prenoms', w2 + 'prénoms');
        need('societe', pre + '.naissance', w2 + 'date de naissance'); need('societe', pre + '.nationalite', w2 + 'nationalité');
        files('societe', pre + '.id', w2 + 'photo de sa pièce d’identité');
      }
    });
  }

  // PPE et registre des gels, dans l'étape de chaque personne
  ppeTargets().forEach(t => {
    const pth = pathOf(t.o), st = stepOfTarget(t.o);
    need(st, pth + '.ppe', `${t.label} : question « personnalité politique »`);
  });
  gelsTargets().forEach(t => {
    const pth = pathOf(t.o), st = stepOfTarget(t.o);
    if (!t.o.gels) add(st, `${t.label} : registre des gels`, pth + '.gels');
    else {
      if (!filled(t.o.gelsLe) || t.o.gelsLe > T) add(st, `${t.label} : date de consultation du registre`, pth + '.gelsLe');
      if (t.o.gels === 'homonyme') need(st, pth + '.gelsNote', `${t.label} : pourquoi ce n’est pas la même personne`);
      if (t.o.gels === 'match') add(st, `${t.label} : nom trouvé dans le registre des gels. On arrête tout et on prévient le déclarant.`, pth + '.gels', 'stop');
    }
  });

  // le financement
  if (isAcq()) {
    const F = S.fonds, A = attNeeds();
    need('fonds', 'fonds.objet', 'Pour quoi faire (résidence principale…)');
    if (F.objet === 'Autre') need('fonds', 'fonds.objetAutre', 'Préciser l’objet de l’achat');
    need('fonds', 'fonds.pret', 'Avec ou sans prêt');
    if (F.pret === 'oui') {
      if (!isFinite(num(F.pretMontant))) add('fonds', 'Le montant du prêt', 'fonds.pretMontant');
      need('fonds', 'fonds.banque', 'La banque ou le courtier');
      need('fonds', 'fonds.important', 'L’apport est-il très important ?');
    }
    if (!isFinite(num(F.apport))) add('fonds', 'Le montant de l’apport (0 s’il n’y en a pas)', 'fonds.apport');
    if (num(F.apport) > 0 && !ORIGINES.some(([k]) => F.origines[k])) add('fonds', 'D’où vient l’apport', 'fonds.origines');
    need('fonds', 'fonds.coherent', 'Le projet colle-t-il au profil du client ?');
    if (A.origine) { need('fonds', 'fonds.attType', 'Quel justificatif sur l’origine de l’argent'); files('fonds', 'fonds.att', 'Le justificatif sur l’origine de l’argent'); }
    if (A.etranger) {
      need('fonds', 'fonds.paysFonds', 'De quel pays vient l’argent'); need('fonds', 'fonds.paysFondsRisque', 'Pays à risque ou non');
      files('fonds', 'fonds.attEtranger', 'L’attestation de la banque étrangère ou le relevé du compte');
    }
    if (A.tiers) {
      need('fonds', 'fonds.tiersNom', 'Qui donne ou prête l’argent'); need('fonds', 'fonds.tiersLien', 'Son lien avec l’acquéreur');
      files('fonds', 'fonds.attTiers', 'L’attestation sur l’origine de son argent');
    }
  }

  // vérifications finales
  need('fin', 'signauxAny', 'Avez-vous remarqué quelque chose d’inhabituel ?');
  if (S.signauxAny === 'oui') {
    if (!SIGNAUX.some(([k]) => S.signaux[k].on)) add('fin', 'Cocher ce que vous avez remarqué', 'signaux');
    SIGNAUX.forEach(([k, l]) => {
      if (!S.signaux[k].on) return;
      const nm = k === 'autre' ? 'Autre' : l;
      if (k === 'autre') need('fin', 'autreTxt', 'Décrire ce que vous avez remarqué');
      need('fin', `signaux.${k}.leve`, `« ${nm} » : le client a-t-il une explication qui tient ?`);
      if (S.signaux[k].leve === 'oui') need('fin', `signaux.${k}.note`, `« ${nm} » : noter son explication`);
    });
  }
  const R = S.risque, nv = niveau();
  if (nv === 'm') need('fin', 'risque.moyenNote', 'Risque moyen : une phrase sur le point d’attention et ce que vous avez vérifié');
  if (nv === 'e') {
    if (!R.sources) add('fin', 'Recherche sur internet (presse, registres) à faire', 'risque.sources');
    else need('fin', 'risque.sourcesNote', 'Résultat de la recherche sur internet');
    need('fin', 'risque.analyse', 'L’analyse en quelques lignes');
    files('fin', 'risque.compl', 'Le justificatif sur l’origine de l’argent');
    need('fin', 'risque.gerant', 'Le nom du dirigeant');
    need('fin', 'risque.gerantDecision', 'La décision du dirigeant');
    need('fin', 'risque.gerantSig', 'La signature du dirigeant');
  } else need('fin', 'risque.decision', 'Votre décision');
  need('fin', 'risque.collabSig', 'Votre signature');
  return L;
}
const isBad = k => BADK.has(k);

/* ---------- petits composants ---------- */
function fld(label, path, o = {}) {
  const v = getP(S, path) ?? '';
  const cls = ['f', o.span ? 's' + o.span : '', isBad(path) ? 'bad' : ''].join(' ');
  const rr = o.rr ? ' data-rr="1"' : '';
  let ctl;
  if (o.type === 'textarea') ctl = `<textarea data-k="${path}"${rr} placeholder="${esc(o.ph || '')}">${esc(v)}</textarea>`;
  else ctl = `<input data-k="${path}"${rr} type="${o.type || 'text'}" value="${esc(v)}" placeholder="${esc(o.ph || '')}"${o.max ? ` max="${o.max}"` : ''}${o.num ? ' inputmode="decimal"' : ''}${o.list ? ` list="${o.list}"` : ''} autocomplete="off">`;
  return `<div class="${cls}"><label>${label}${o.opt ? ' <span class="optl">facultatif</span>' : ''}</label>${ctl}${o.hint ? `<span class="h">${o.hint}</span>` : ''}</div>`;
}
function choice(q, path, options, o = {}) {
  const v = getP(S, path);
  return `<div class="qb${isBad(path) ? ' bad' : ''}">${q ? `<span class="q">${q}</span>` : ''}${o.sub ? `<span class="qs">${o.sub}</span>` : ''}<div class="opts${o.col ? ' col' : ''}">${options.map(([val, lab, sub]) =>
    `<label class="opt${v === val ? ' on' : ''}${o.big ? ' big' : ''}"><input type="radio" name="${path}" data-k="${path}" value="${esc(val)}"${v === val ? ' checked' : ''}><span>${lab}${sub ? `<small>${sub}</small>` : ''}</span></label>`).join('')}</div></div>`;
}
const yesno = (q, path, o = {}) => choice(q, path, [['oui', o.yes || 'Oui'], ['non', o.no || 'Non']], o);
function check(label, path, o = {}) {
  const v = !!getP(S, path);
  return `<label class="opt blk${v ? ' on' : ''}"><input type="checkbox" data-k="${path}"${v ? ' checked' : ''}><span>${label}${o.sub ? `<small>${o.sub}</small>` : ''}</span></label>`;
}
function note(kind, title, html) { return `<div class="note ${kind}">${title ? `<b class="t">${title}</b>` : ''}${html}</div>`; }
function fileSlot(label, path, o = {}) {
  const arr = getP(S, path) || [];
  const req = o.req !== false;
  const cls = arr.length ? 'done' : (isBad(path) ? 'bad' : req ? 'need' : '');
  return `<div class="files ${cls}"><div class="fh"><div class="fl">${arr.length ? '<span class="okc">✓</span>' : '<span class="cam">📎</span>'}${label}${o.hint ? `<small>${o.hint}</small>` : ''}</div>
    <label class="btn sm${arr.length ? '' : ' pri'}"><input type="file" data-file="${path}" accept="image/*,.heic,.heif,application/pdf,.pdf" multiple hidden>${arr.length ? 'Ajouter' : 'Photo ou fichier'}</label></div>
    ${arr.length ? `<div class="flist">${arr.map((f, i) => `<div class="fi">${f.kind === 'img' ? `<img src="${f.thumb}" alt="">` : '<div class="pdf">PDF</div>'}
      <div class="nm">${esc(f.name)}<small>${f.kind === 'pdf' ? `${f.pages} page${f.pages > 1 ? 's' : ''}` : 'photo'}</small></div>
      <button title="Retirer" data-act="delFile" data-path="${path}" data-i="${i}">×</button></div>`).join('')}</div>` : ''}</div>`;
}
function sigPad(path, label) {
  return `<div class="f s6${isBad(path) ? ' bad' : ''}"><label>${label}</label><div class="sig"><canvas data-sig="${path}"></canvas>
    <span class="ph">Signez ici, au doigt ou à la souris</span><button class="btn sm ghost clr" data-act="sigClear" data-path="${path}">Effacer</button></div></div>`;
}
/* date du jour par défaut, modifiable sur demande */
function dateAuto(label, path) {
  const v = getP(S, path);
  if (v === today() && !EDITD.has(path) && !isBad(path)) return `<p class="dauto">${label} : <b>aujourd’hui</b> · <button class="lnk" data-act="editDate" data-path="${path}">autre date</button></p>`;
  return `<div class="grid">${fld(label, path, { type: 'date', span: 2, max: today() })}</div>`;
}
const sec = (n, t) => `<div class="sec"><span>${n}</span>${t}</div>`;
const gelsLink = '<a class="btn sm" href="https://gels-avoirs.dgtresor.gouv.fr" target="_blank" rel="noopener">Ouvrir le registre des gels ↗</a>';
const gafiHint = 'Listes à jour sur <a href="https://www.fatf-gafi.org/fr/countries/black-and-grey-lists.html" target="_blank" rel="noopener">fatf-gafi.org</a> (listes noire et grise) et sur le site de la Commission européenne.';

/* bloc PPE + registre des gels d'une personne (ou de la société) */
function checksBlock(o, name, isSoc) {
  const pth = pathOf(o);
  let h = '';
  if (!isSoc) h += `<div class="mini"><div class="mh">Personnalité politique ?</div>
    <p class="ppeq">Demandez : « Exercez-vous, ou avez-vous exercé ces 12 derniers mois, une fonction politique, de juge ou de haut fonctionnaire, en France ou à l’étranger ? Un proche ou un associé est-il dans ce cas ? »</p>
    ${choice('', pth + '.ppe', [['non', 'Non'], ['oui', 'Oui']])}
    ${o.ppe === 'oui' ? note('stop', 'Dossier à risque élevé', 'Le dirigeant devra donner son accord par écrit, à l’étape « Vérifications ».') : ''}
    ${o.ppe ? dateAuto('Question posée', pth + '.ppeLe') : ''}</div>`;
  h += `<div class="mini"><div class="mh">Registre des gels</div>
    <div class="row" style="margin-bottom:10px"><span class="small">Cherchez <b>${esc(name || (isSoc ? 'le nom de la société' : 'ce nom'))}</b> sur le registre, puis indiquez le résultat.</span>${gelsLink}</div>
    ${choice('', pth + '.gels', [['aucun', 'Aucun résultat'], ['homonyme', 'Un nom ressemble, mais ce n’est pas lui'], ['match', 'Il est dans le registre']])}
    ${o.gels === 'homonyme' ? `<div class="grid">${fld('Comment vous le savez', pth + '.gelsNote', { span: 6, ph: 'Date de naissance et nationalité différentes…' })}</div>` : ''}
    ${o.gels === 'match' ? note('stop', 'On arrête tout', 'Ne rien signer, ne rien remettre au client. Prévenez tout de suite le déclarant et le dirigeant. Ne dites rien au client.') : ''}
    ${o.gels ? dateAuto('Registre consulté', pth + '.gelsLe') : ''}</div>`;
  return h;
}
function pathOf(o) {
  if (o === S.rep) return 'rep';
  if (o === S.societe) return 'societe';
  let i = S.persons.indexOf(o); if (i >= 0) return `persons.${i}`;
  i = S.be.indexOf(o); if (i >= 0) return `be.${i}`;
  return '';
}

/* ---------- étapes ---------- */
function vDossier() {
  const sc = soc();
  let h = `<h2>Nouvelle fiche dossier</h2>
  <div class="how"><div><b>1</b>Répondez aux questions, étape par étape.</div><div><b>2</b>Prenez en photo les pièces demandées.</div><div><b>3</b>Téléchargez la fiche PDF et rangez-la dans le dossier de vente.</div></div>
  <p class="small" style="margin:-6px 0 18px">🔒 Rien n’est envoyé sur internet : tout reste sur cet appareil. Si vous fermez la page avant la fin, la saisie est perdue.</p>
  ${sec(1, 'Vous')}
  ${choice('Votre agence', 'agence', AGENCES.map(([a]) => [a, a]))}
  ${sc ? `<p class="small" style="margin:-8px 0 14px">Société titulaire de la carte : <b>${esc(sc.nom)}</b> (${esc(sc.forme)}). Elle est reprise sur la fiche.</p>` : ''}
  <div class="grid">${fld('Votre nom', 'collab', { span: 4, ph: 'Prénom Nom' })}</div>
  ${sec(2, 'Le dossier')}
  ${choice('Cette fiche est pour', 'role', [['vendeur', 'Le vendeur', 'à la signature du mandat'], ['acquereur', 'L’acquéreur', 'à la réception de l’offre']], { big: true })}
  ${choice('Le client est', 'clientType', [['pp', 'Un particulier', 'ou un couple'], ['pm', 'Une société', 'SCI, SARL, SAS…']], { big: true })}
  <div class="grid">
    ${fld(S.role === 'vendeur' ? 'N° de mandat' : 'N° de dossier', 'dossier', { span: 2 })}
    ${fld(S.role === 'vendeur' ? 'Prix du mandat' : S.role === 'acquereur' ? 'Prix de l’offre' : 'Prix', 'prix', { span: 2, num: true, rr: true, ph: '250 000 €' })}
    ${fld('Adresse du bien', 'bien', { span: 6 })}
  </div>`;
  if (sc && isFinite(num(S.prix)) && num(S.prix) > sc.seuil)
    h += note('warn', 'Prix au-dessus de ' + euros(sc.seuil), 'Le dossier sera classé à risque élevé : le dirigeant devra donner son accord par écrit, à l’étape « Vérifications ».');
  return h;
}

function vPerson(p, i) {
  const pre = `persons.${i}`, T = today();
  const name = fullName(p);
  let h = `<div class="person"><div class="ph"><h3>${esc(signLabel(i))}${name ? ` <span class="nm2">· ${esc(name)}</span>` : ''}</h3>${S.persons.length > 1 ? `<button class="btn sm del" data-act="delPerson" data-i="${i}">Retirer</button>` : ''}</div>
  ${sec('a', 'Son identité')}
  <div class="grid">
    ${fld('Nom', pre + '.nom', { span: 3 })}${fld('Prénoms', pre + '.prenoms', { span: 3 })}
    ${fld('Date de naissance', pre + '.naissance', { type: 'date', span: 2, max: T })}${fld('Lieu de naissance', pre + '.lieu', { span: 2, ph: 'Ville (pays)' })}${fld('Nationalité', pre + '.nationalite', { span: 2, list: 'natios' })}
    ${fld('Adresse', pre + '.adresse', { span: 4 })}${fld('Profession', pre + '.profession', { span: 2 })}
    ${fld('Pays où il habite', pre + '.residence', { span: 2, rr: true, list: 'pays' })}
  </div>`;
  if (foreignRes(p)) h += yesno('Ce pays est-il sur la liste des pays à risque ?', pre + '.paysRisque', { sub: gafiHint });
  h += `${sec('b', 'Sa pièce d’identité')}
  ${choice('', pre + '.piece', PIECES.map(x => [x, x]))}
  <div class="grid">${fld('Numéro de la pièce', pre + '.pieceNum', { span: 3 })}${fld('Valable jusqu’au', pre + '.pieceValid', { type: 'date', span: 3, rr: true })}</div>`;
  if (filled(p.pieceValid)) {
    const fin = p.piece === 'CNI' && p.prorogee ? addYears(p.pieceValid, 5) : p.pieceValid;
    if (p.pieceValid < T) h += p.piece === 'CNI'
      ? note(fin < T ? 'stop' : 'ok', fin < T ? 'Cette carte est périmée' : 'Carte encore valable 5 ans de plus', `${check('Carte délivrée entre 2004 et 2013 à une personne majeure (elle reste valable 5 ans de plus)', pre + '.prorogee')}${fin < T ? '<p style="margin-top:8px">Sinon, demandez une autre pièce en cours de validité.</p>' : ''}`)
      : note('stop', 'Cette pièce est périmée', 'Demandez une autre pièce en cours de validité.');
  }
  h += choice('Avez-vous rencontré cette personne ?', pre + '.rencontre', [['oui', 'Oui', 'en agence ou en visite, j’ai vu l’original'], ['non', 'Non, jamais', 'vente à distance, succession, expatrié…']], { big: true });
  if (p.rencontre === 'oui') h += dateAuto('Original vu', pre + '.vuLe');
  if (p.rencontre === 'non') h += dateAuto('Copie reçue', pre + '.recuLe');
  if (p.rencontre) {
    h += fileSlot('Pièce d’identité · recto', pre + '.recto');
    if (pieceNeedsVerso(p)) {
      if (!p.versoInclus) h += fileSlot('Pièce d’identité · verso', pre + '.verso');
      h += `<label class="tick"><input type="checkbox" data-k="${pre}.versoInclus"${p.versoInclus ? ' checked' : ''}> Le verso est dans le même fichier que le recto</label>`;
    }
  }
  if (p.rencontre === 'non') {
    h += `<div class="mini${isBad(pre + '.mesures') ? ' bad' : ''}"><div class="mh">Jamais rencontré : une vérification en plus</div>
      <p class="small" style="margin-bottom:10px">La copie de la pièce ne suffit pas. Cochez au moins une de ces vérifications et joignez la preuve.</p>`;
    MESURES.forEach(([k, lab]) => {
      h += check(lab, `${pre}.mesures.${k}`);
      if (p.mesures[k]) h += fileSlot('La preuve', `${pre}.mesuresFiles.${k}`);
    });
    h += '</div>';
  }
  h += sec('c', 'Deux vérifications obligatoires') + checksBlock(p, name, false);
  return h + '</div>';
}

function vClient() {
  let h = `<h2>${isPM() ? 'La personne qui signe pour la société' : 'Le client'}</h2>
  <p class="lead">${isPM() ? 'La société elle-même vient à l’étape suivante.' : 'S’ils sont deux (un couple par exemple), ajoutez la deuxième personne en bas.'}</p>`;
  S.persons.forEach((p, i) => { h += vPerson(p, i); });
  if (S.persons.length < 4) h += `<button class="btn add" data-act="addPerson">+ Ajouter ${isPM() ? 'un autre signataire' : S.role === 'vendeur' ? 'un autre vendeur' : S.role === 'acquereur' ? 'un autre acquéreur' : 'une personne'}</button>`;
  if (!isPM()) {
    h += `<div class="person">${yesno('Le client agit-il pour quelqu’un d’autre ?', 'mandataire', { sub: 'Procuration, tutelle, un enfant qui « s’occupe de tout » pour un parent…' })}`;
    if (S.mandataire === 'oui') {
      const r = S.rep;
      h += `${sec('a', 'La personne pour qui il agit')}
      <div class="grid">${fld('Nom', 'rep.nom')}${fld('Prénoms', 'rep.prenoms')}${fld('Date de naissance', 'rep.naissance', { type: 'date', span: 2, max: today() })}
      ${fld('Nationalité', 'rep.nationalite', { span: 2, list: 'natios' })}${fld('Lien', 'rep.qualite', { span: 2, ph: 'procuration, tutelle…' })}${fld('Adresse', 'rep.adresse', { span: 6 })}</div>
      ${fileSlot('Sa pièce d’identité', 'rep.id')}${fileSlot('La procuration', 'rep.procuration')}
      ${sec('b', 'Deux vérifications obligatoires')}${checksBlock(r, fullName(r), false)}`;
    }
    h += '</div>';
  }
  h += note('info', 'Le client refuse de donner une pièce ?', 'On ne va pas plus loin. Prévenez le déclarant, sans dire au client pourquoi.');
  return h;
}

function vSociete() {
  const so = S.societe;
  let h = `<h2>La société</h2>
  ${sec(1, 'Ses informations')}
  <div class="grid">${fld('Nom de la société', 'societe.denom', { span: 4 })}${fld('Forme', 'societe.forme', { span: 2, ph: 'SCI, SARL…' })}
  ${fld('SIREN', 'societe.siren', { span: 3 })}${fld('Date du Kbis', 'societe.kbisDate', { type: 'date', span: 3, rr: true, max: today(), hint: 'Il doit avoir moins de 3 mois' })}</div>`;
  if (filled(so.kbisDate) && so.kbisDate < addMonths(today(), -3)) h += note('stop', 'Kbis trop ancien', 'Demandez un Kbis de moins de 3 mois.');
  h += sec(2, 'Ses documents') + fileSlot('Extrait Kbis', 'societe.kbis') + fileSlot('Statuts', 'societe.statuts')
    + fileSlot('Pouvoir de la personne qui signe', 'societe.pouvoir', { hint: 'Statuts, procès-verbal ou pouvoir' })
    + fileSlot('Extrait du registre des bénéficiaires effectifs', 'societe.rbe', { hint: 'À télécharger sur data.inpi.fr' });
  h += `${sec(3, 'Qui est derrière la société ?')}<p class="lead">Les <b>bénéficiaires effectifs</b> : chaque personne qui détient plus de 25 % de la société, ou qui la contrôle. S’il n’y en a pas, le gérant.</p>`;
  S.be.forEach((b, i) => {
    const pre = `be.${i}`;
    h += `<div class="person"><div class="ph"><h3>Bénéficiaire effectif n° ${i + 1}${fullName(beOwn(b) ? b : S.persons[+b.meme] || {}) ? ` <span class="nm2">· ${esc(fullName(beOwn(b) ? b : S.persons[+b.meme]))}</span>` : ''}</h3>${S.be.length > 1 ? `<button class="btn sm del" data-act="delBE" data-i="${i}">Retirer</button>` : ''}</div>
      ${choice('C’est', pre + '.meme', [['', 'Une autre personne'], ...S.persons.map((p, j) => [String(j), `${esc(fullName(p) || signLabel(j))}`, 'qui signe pour la société'])])}
      <div class="grid">${fld('% détenu ou rôle', pre + '.controle', { span: 3, ph: '60 %, ou « gérant »' })}</div>`;
    if (beOwn(b)) h += `<div class="grid">${fld('Nom', pre + '.nom')}${fld('Prénoms', pre + '.prenoms')}${fld('Date de naissance', pre + '.naissance', { type: 'date', max: today() })}${fld('Nationalité', pre + '.nationalite', { list: 'natios' })}</div>
      ${fileSlot('Sa pièce d’identité', pre + '.id')}${sec('', 'Deux vérifications obligatoires')}${checksBlock(b, fullName(b), false)}`;
    else h += '<p class="small">Déjà vérifié(e) à l’étape précédente.</p>';
    h += '</div>';
  });
  h += `<button class="btn add" data-act="addBE">+ Ajouter un bénéficiaire effectif</button>
    ${sec(4, 'Dernières vérifications sur la société')}
    ${yesno('Le registre des bénéficiaires effectifs correspond-il à ce que vous savez de la société ?', 'societe.conforme')}
    ${so.conforme === 'non' ? `<div class="grid">${fld('Quelle différence ? (prévenez le dirigeant)', 'societe.conformeNote', { type: 'textarea', span: 6 })}</div>` : ''}
    ${checksBlock(so, so.denom, true)}`;
  return h;
}

function vFonds() {
  const F = S.fonds, A = attNeeds();
  let h = `<h2>Le financement</h2><p class="lead">On note ce que dit l’acquéreur. Un justificatif n’est demandé que dans certains cas : l’outil vous le dira.</p>
  ${choice('L’achat, c’est pour', 'fonds.objet', OBJETS.map(x => [x, x]))}
  ${F.objet === 'Autre' ? `<div class="grid">${fld('Préciser', 'fonds.objetAutre', { span: 6 })}</div>` : ''}
  ${choice('Avec un prêt ?', 'fonds.pret', [['oui', 'Oui, avec un prêt'], ['non', 'Non, sans prêt']])}`;
  if (F.pret === 'oui') h += `<div class="grid">${fld('Montant du prêt', 'fonds.pretMontant', { span: 2, num: true, ph: '200 000 €' })}${fld('Banque ou courtier', 'fonds.banque', { span: 4 })}</div>
    <p class="small" style="margin:-4px 0 14px">Aucun document à demander pour le prêt : on note ce que dit le client.</p>`;
  h += `<div class="grid">${fld('Montant de l’apport', 'fonds.apport', { span: 2, num: true, rr: true, ph: '0 s’il n’y en a pas' })}</div>`;
  if (num(F.apport) > 0) h += `<div class="qb${isBad('fonds.origines') ? ' bad' : ''}"><span class="q">D’où vient l’apport ? (demandez-lui)</span><div class="opts">${ORIGINES.map(([k, l]) => `<label class="opt${F.origines[k] ? ' on' : ''}"><input type="checkbox" data-k="fonds.origines.${k}"${F.origines[k] ? ' checked' : ''}><span>${l}</span></label>`).join('')}</div></div>`;
  if (F.pret === 'oui') h += yesno('L’apport vous paraît-il très important par rapport à ses revenus ?', 'fonds.important');
  h += yesno('Le projet colle-t-il à son profil (âge, métier, revenus) ?', 'fonds.coherent');
  if (A.origine || A.etranger || A.tiers) h += note('warn', 'Un justificatif est nécessaire', 'C’est le client qui le demande à sa banque ou à son notaire. Une attestation suffit, pas besoin de relevés de compte. <b>S’il refuse</b>, on ne va pas plus loin et on prévient le déclarant.');
  if (A.origine) {
    const why = [F.pret === 'non' && 'achat sans prêt', F.pret === 'oui' && F.important === 'oui' && 'apport très important', F.coherent === 'non' && 'projet qui ne colle pas au profil'].filter(Boolean).join(', ');
    h += `<div class="person">${sec('', 'D’où vient l’argent <span class="small">(' + why + ')</span>')}
      ${choice('Justificatif obtenu', 'fonds.attType', [['Attestation de la banque', 'Attestation de la banque'], ['Attestation du notaire', 'Attestation du notaire'], ['Acte de vente de l’ancien bien', 'Acte de vente de l’ancien bien'], ['Acte de donation ou de succession', 'Acte de donation ou de succession']])}
      ${fileSlot('Le justificatif', 'fonds.att')}</div>`;
  }
  if (A.etranger) h += `<div class="person">${sec('', 'Argent venant de l’étranger')}
      <div class="grid">${fld('De quel pays ?', 'fonds.paysFonds', { span: 3, list: 'pays' })}</div>
      ${yesno('Ce pays est-il sur la liste des pays à risque ?', 'fonds.paysFondsRisque', { sub: gafiHint })}
      ${fileSlot('Attestation de la banque étrangère, ou relevé du compte d’où vient l’argent', 'fonds.attEtranger')}</div>`;
  if (A.tiers) h += `<div class="person">${sec('', 'Argent donné ou prêté par quelqu’un d’autre')}
      <div class="grid">${fld('Qui ?', 'fonds.tiersNom', { span: 3, ph: 'Nom et prénom, ou société' })}${fld('Son lien avec l’acquéreur', 'fonds.tiersLien', { span: 3, ph: 'Père, employeur…' })}</div>
      ${fileSlot('Attestation sur l’origine de son argent (ou l’acte de donation)', 'fonds.attTiers')}${fileSlot('Sa pièce d’identité', 'fonds.tiersId', { req: false, hint: 'Facultatif' })}</div>`;
  h += note('stop', 'Espèces', 'Un particulier qui habite en France ne peut pas payer plus de 1 000 € en espèces. Toute demande de paiement en espèces est à signaler.');
  return h;
}

function vFin() {
  const R = S.risque, r = computeRisk(), nv = niveau();
  let h = `<h2>Dernières vérifications</h2>
  ${sec(1, 'Quelque chose d’inhabituel ?')}
  ${choice('Avez-vous remarqué quelque chose d’inhabituel dans ce dossier ?', 'signauxAny', [['non', 'Non, rien'], ['oui', 'Oui']], { sub: 'Client très pressé, prix bizarre, quelqu’un d’autre qui paie, demande d’espèces…' })}`;
  if (S.signauxAny === 'oui') {
    h += `<div class="mini${isBad('signaux') ? ' bad' : ''}"><div class="mh">Cochez ce que vous avez remarqué</div>`;
    SIGNAUX.forEach(([k, l]) => {
      const s = S.signaux[k];
      h += check(l, `signaux.${k}.on`);
      if (s.on) {
        h += '<div class="indent">';
        if (k === 'autre') h += `<div class="grid">${fld('Quoi ?', 'autreTxt', { span: 6 })}</div>`;
        h += yesno('Le client a-t-il une explication qui tient ?', `signaux.${k}.leve`);
        if (s.leve === 'oui') h += `<div class="grid">${fld('Son explication', `signaux.${k}.note`, { span: 6 })}</div>`;
        if (s.leve === 'non') h += note('stop', 'Gardez votre doute pour le déclarant', 'Remplissez la fiche de remontée (annexe 4 de la procédure) et remettez-la au déclarant aujourd’hui. Ne dites rien au client.');
        h += '</div>';
      }
    });
    h += '</div>';
  }
  const col = { f: 'ok', m: 'warn', e: 'stop' }[nv];
  const txt = { f: 'Rien de particulier : vous pouvez continuer normalement.', m: 'Un point d’attention : expliquez-le en une phrase ci-dessous.', e: 'Le dirigeant doit vérifier le dossier et donner son accord par écrit.' }[nv];
  h += `${sec(2, 'Le niveau de risque')}<div class="riskbox ${col}"><div class="rl">Risque ${NIV[nv].toLowerCase()}</div><div>${txt}</div>
    ${[...r.e, ...r.m].length ? `<ul>${[...r.e, ...r.m].map(x => `<li>${esc(x)}</li>`).join('')}</ul>` : ''}</div>`;
  if (nv !== 'e') {
    if (!SHOWNIV) h += `<p class="small" style="margin:-4px 0 12px">Vous pensez que le risque est plus élevé ? <button class="lnk" data-act="showNiv">Le relever</button></p>`;
    else h += choice('Niveau retenu', 'risque.niveau', ['f', 'm', 'e'].filter(k => rank[k] >= rank[r.min]).map(k => [k, NIV[k]]));
  }
  if (nv === 'm') h += `<div class="grid">${fld('En une phrase : le point d’attention et ce que vous avez vérifié', 'risque.moyenNote', { type: 'textarea', span: 6, ph: 'Ex. : vendeur jamais rencontré, identité confirmée par le notaire de la succession.' })}</div>`;
  if (nv === 'e') {
    h += `<div class="person">${sec('', 'À faire avant de continuer')}
      ${check('J’ai cherché le nom du client sur internet (presse, registres)', 'risque.sources')}
      ${R.sources ? `<div class="grid">${fld('Ce que vous avez trouvé', 'risque.sourcesNote', { span: 6, ph: 'Rien de défavorable…' })}</div>` : ''}
      <div class="grid">${fld('En quelques lignes : ce qui pose question et ce que vous avez vérifié', 'risque.analyse', { type: 'textarea', span: 6, hint: 'En cas de soupçon, le détail ne s’écrit pas ici : il va sur la fiche de remontée (annexe 4).' })}</div>
      ${fileSlot('Justificatif sur l’origine de l’argent', 'risque.compl', { hint: 'Attestation de la banque ou du notaire' })}
      ${sec('', 'Accord du dirigeant')}
      <div class="grid">${fld('Nom du dirigeant', 'risque.gerant', { span: 3 })}</div>
      ${choice('Sa décision', 'risque.gerantDecision', [['poursuivre', 'On continue'], ['remontee', 'On prévient le déclarant'], ['stop', 'On arrête']])}
      <div class="grid">${sigPad('risque.gerantSig', 'Signature du dirigeant')}</div></div>`;
  } else {
    h += sec(3, 'Votre décision') + choice('', 'risque.decision', [['poursuivre', 'Tout est en ordre', 'on continue'], ['remontee', 'J’ai un doute', 'je préviens le déclarant'], ['stop', 'On arrête', 'on ne poursuit pas']], { big: true });
  }
  const dec = nv === 'e' ? R.gerantDecision : R.decision;
  if (dec === 'remontee') h += note('warn', 'Prévenir le déclarant', 'Remplissez la fiche de remontée (annexe 4 de la procédure) et remettez-la en main propre au déclarant, aujourd’hui. Le détail du doute ne s’écrit pas sur cette fiche. Ne dites rien au client.');
  if (dec === 'stop') h += note('warn', 'On arrête', 'Ne dites pas au client pourquoi. Si c’est à cause d’un doute, prévenez le déclarant.');
  h += `${sec(nv === 'e' ? 3 : 4, 'Signature')}
    <div class="grid">${fld('Remarques', 'risque.observations', { type: 'textarea', span: 6, opt: true, ph: 'Tout ce qui peut être utile.' })}
    ${sigPad('risque.collabSig', `Votre signature${S.collab ? ' (' + esc(S.collab) + ')' : ''}`)}</div>`;
  return h;
}

function vFiche() {
  const L = issues(), stops = L.filter(x => x.kind === 'stop'), sc = soc();
  let h = '<h2>Télécharger la fiche</h2>';
  if (L.length) {
    h += note(stops.length ? 'stop' : 'warn', stops.length ? 'Ce dossier est bloqué' : `Il manque encore ${L.length} élément${L.length > 1 ? 's' : ''}`,
      'La fiche se télécharge quand tout est rempli. Cliquez sur une étape pour y retourner.');
    const groups = steps().filter(([id]) => L.some(x => x.step === id));
    h += groups.map(([id, t]) => `<div class="mgrp"><button class="lnk big" data-act="goto" data-step="${id}">${t} →</button><ul class="miss">${L.filter(x => x.step === id).map(x => `<li class="${x.kind === 'stop' ? 'stop' : ''}">${esc(x.msg)}</li>`).join('')}</ul></div>`).join('');
  } else {
    const nv = niveau(), n = attachments().length;
    h += `<div class="ready"><div class="big">✓ La fiche est complète</div>
      <div class="recap"><div><span>Client</span>${esc(clientName())} (${roleLabel()})</div><div><span>Dossier</span>${esc(S.dossier)} · ${esc(euros(num(S.prix)))}</div>
      <div><span>Risque</span><span class="pill ${nv}">${NIV[nv]}</span></div><div><span>Pièces jointes</span>${n} fichier${n > 1 ? 's' : ''}</div></div>
      <button class="btn pri big" data-act="download">Télécharger la fiche PDF</button>
      <p class="small" style="margin-top:12px">Le fichier s’appellera « ${esc(fileName())} ».</p></div>`;
  }
  if (DONE) h += note('ok', 'C’est fait', `La fiche est dans vos <b>Téléchargements</b>. Rangez-la maintenant dans le dossier de vente : elle doit être gardée 5 ans.`);
  h += `<div class="row" style="margin-top:18px"><button class="btn" data-act="reset">Commencer une nouvelle fiche</button></div>`;
  return h;
}

/* ---------- rendu global ---------- */
function render() {
  const st = steps();
  if (!st.some(s => s[0] === STEP)) STEP = 'dossier';
  const L = issues();
  BADK = new Set(TRIED.has(STEP) ? L.filter(x => x.step === STEP).map(x => x.k) : []);
  const V = { dossier: vDossier, client: vClient, societe: vSociete, fonds: vFonds, fin: vFin, fiche: vFiche };
  const ae = document.activeElement, fk = ae && ae.dataset && ae.dataset.k && ae.type !== 'radio' && ae.type !== 'checkbox' ? ae.dataset.k : null;
  let sel = null; try { sel = fk && ae.selectionStart != null ? [ae.selectionStart, ae.selectionEnd] : null; } catch (e) { sel = null; }
  const i = st.findIndex(s => s[0] === STEP);
  const mine = L.filter(x => x.step === STEP);
  let foot = '';
  if (STEP !== 'fiche') {
    if (TRIED.has(STEP) && mine.length) foot += `<div class="left"><b>${mine.length} élément${mine.length > 1 ? 's' : ''} encore à compléter sur cette page</b> (en orange). Vous pouvez continuer et y revenir plus tard.</div>`;
    foot += `<div class="navb">${i > 0 ? `<button class="btn" data-act="goto" data-step="${st[i - 1][0]}">← Retour</button>` : '<span></span>'}
      <button class="btn pri big" data-act="next">Continuer →</button></div>`;
  } else if (i > 0) foot = `<div class="navb"><button class="btn" data-act="goto" data-step="${st[i - 1][0]}">← Retour</button><span></span></div>`;
  document.getElementById('main').innerHTML = `<div class="card">${V[STEP]()}${foot ? `<div class="foot">${foot}</div>` : ''}</div>`;
  if (fk) { const el = document.querySelector(`#main [data-k="${CSS.escape(fk)}"]`); if (el) { el.focus({ preventScroll: true }); if (sel) try { el.setSelectionRange(sel[0], sel[1]); } catch (e) { } } }
  initSigs();
  bindFiles();
  renderNav(L);
}
function bindFiles() {
  document.querySelectorAll('#main input[data-file]').forEach(el => {
    el.onchange = () => { const path = el.dataset.file, list = Array.from(el.files || []); addFiles(path, list).then(() => { const y = window.scrollY; render(); window.scrollTo(0, y); }); };
  });
}
function renderNav(L = issues()) {
  const st = steps();
  const cur = st.findIndex(s => s[0] === STEP);
  document.getElementById('steps').innerHTML = st.map(([id, t], i) => {
    const mine = L.filter(x => x.step === id), stop = mine.some(x => x.kind === 'stop');
    const done = id === 'fiche' ? !L.length : !mine.length;
    const state = id === STEP ? 'on' : stop ? 'stop' : (done && (TRIED.has(id) || i < cur || id === 'fiche')) ? 'done' : (TRIED.has(id) && mine.length) ? 'todo' : '';
    return `<button class="${state}" data-act="goto" data-step="${id}"><span class="n">${state === 'done' ? '✓' : state === 'stop' ? '!' : i + 1}</span><span class="t">${t}</span></button>`;
  }).join('<span class="bar"></span>');
  const on = document.querySelector('nav.steps button.on'), nv = document.getElementById('steps');
  if (on && nv.scrollWidth > nv.clientWidth) nv.scrollLeft = on.offsetLeft - 12;
}
let navTimer = null;
function softUpdate() { clearTimeout(navTimer); navTimer = setTimeout(() => renderNav(), 150); }

function toast(msg, ms = 5200) {
  const t = document.createElement('div'); t.className = 'toast'; t.textContent = msg; document.body.appendChild(t);
  if (ms) setTimeout(() => t.remove(), ms);
  return t;
}
function confirmBox(msg, ok) {
  const m = document.createElement('div'); m.className = 'modal';
  m.innerHTML = `<div class="box"><b>${esc(msg)}</b><p class="small">Tout ce qui a été saisi sur cette fiche sera effacé.</p><div class="row"><button class="btn pri" data-y>Oui, effacer</button><button class="btn" data-n>Annuler</button></div></div>`;
  m.querySelector('[data-y]').onclick = () => { m.remove(); ok(); };
  m.querySelector('[data-n]').onclick = () => m.remove();
  document.body.appendChild(m);
}
function goStep(id) {
  STEP = id;
  if (id === 'fiche') steps().forEach(([s]) => TRIED.add(s));
  render(); window.scrollTo(0, 0);
}

/* ---------- événements ---------- */
function onInput(e) {
  const el = e.target; const k = el.dataset.k; if (!k) return;
  if (el.type === 'radio' || el.type === 'checkbox') return;
  setP(S, k, el.value); DIRTY = true; DONE = null;
  if (k === 'collab') savePrefs();
  softUpdate();
}
function onChange(e) {
  const el = e.target;
  if (el.dataset.file) return; // géré directement sur l'élément (voir bindFiles)
  const k = el.dataset.k; if (!k) return;
  if (el.type === 'checkbox') setP(S, k, el.checked);
  else setP(S, k, el.value);
  DIRTY = true; DONE = null;
  if (k === 'agence') { S.soc = socOfAgence(S.agence); S.risque.gerant = soc() ? soc().gerant : ''; }
  if (k === 'soc' || k === 'agence' || k === 'collab') savePrefs();
  if (k === 'clientType' && isPM()) S.mandataire = '';
  if (el.type === 'radio' || el.type === 'checkbox' || el.tagName === 'SELECT') {
    const y = window.scrollY; render(); window.scrollTo(0, y);
  } else if (el.dataset.rr) {
    // champ texte qui change l'affichage : on attend que le clic éventuel sur un autre élément soit passé
    setTimeout(() => { const y = window.scrollY; render(); window.scrollTo(0, y); }, 200);
  } else softUpdate();
}
function onClick(e) {
  const b = e.target.closest('[data-act]'); if (!b) return;
  const a = b.dataset.act;
  if (a === 'goto') { goStep(b.dataset.step); return; }
  if (a === 'next') {
    // on passe toujours à la suite : ce qui manque est signalé, jamais bloquant
    const st = steps(), i = st.findIndex(s => s[0] === STEP), mine = issues().filter(x => x.step === STEP), title = st[i][1];
    TRIED.add(STEP); goStep(st[Math.min(i + 1, st.length - 1)][0]);
    if (mine.length) toast(`« ${title} » : ${mine.length} élément${mine.length > 1 ? 's' : ''} à compléter plus tard. Vous pourrez y revenir avec la barre du haut.`);
    return;
  }
  if (a === 'download') { e.preventDefault(); download(b); return; }
  if (a === 'reset') {
    confirmBox('Commencer une nouvelle fiche ?', () => { S = newState(); loadPrefs(); STEP = 'dossier'; TRIED.clear(); EDITD.clear(); SHOWNIV = false; DIRTY = false; DONE = null; render(); window.scrollTo(0, 0); });
    return;
  }
  const y = window.scrollY;
  if (a === 'addPerson') S.persons.push(newPerson());
  if (a === 'delPerson') { const i = +b.dataset.i; S.persons.splice(i, 1); S.be.forEach(x => { if (x.meme === String(i)) x.meme = ''; else if (x.meme !== '' && +x.meme > i) x.meme = String(+x.meme - 1); }); }
  if (a === 'addBE') S.be.push(newBE());
  if (a === 'delBE') S.be.splice(+b.dataset.i, 1);
  if (a === 'delFile') getP(S, b.dataset.path).splice(+b.dataset.i, 1);
  if (a === 'sigClear') setP(S, b.dataset.path, '');
  if (a === 'editDate') EDITD.add(b.dataset.path);
  if (a === 'showNiv') SHOWNIV = true;
  DIRTY = true; DONE = null; render(); window.scrollTo(0, y);
}

/* ---------- signatures ---------- */
function initSigs() {
  document.querySelectorAll('canvas[data-sig]').forEach(cv => {
    const path = cv.dataset.sig;
    const r = cv.getBoundingClientRect(); const dpr = Math.max(1, window.devicePixelRatio || 1);
    cv.width = Math.round(r.width * dpr); cv.height = Math.round(r.height * dpr);
    const ctx = cv.getContext('2d'); ctx.scale(dpr, dpr);
    ctx.lineWidth = 2.2; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.strokeStyle = '#2B2B2B';
    const ph = cv.parentElement.querySelector('.ph');
    const cur = getP(S, path);
    if (cur) { const im = new Image(); im.onload = () => ctx.drawImage(im, 0, 0, r.width, r.height); im.src = cur; if (ph) ph.style.display = 'none'; }
    let drawing = false, last = null;
    const pos = ev => { const b = cv.getBoundingClientRect(); return [ev.clientX - b.left, ev.clientY - b.top]; };
    cv.onpointerdown = ev => { drawing = true; last = pos(ev); cv.setPointerCapture(ev.pointerId); if (ph) ph.style.display = 'none'; ev.preventDefault(); };
    cv.onpointermove = ev => { if (!drawing) return; const p = pos(ev); ctx.beginPath(); ctx.moveTo(last[0], last[1]); ctx.lineTo(p[0], p[1]); ctx.stroke(); last = p; };
    cv.onpointerup = cv.onpointercancel = () => { if (!drawing) return; drawing = false; setP(S, path, cv.toDataURL('image/png')); DIRTY = true; DONE = null; softUpdate(); };
  });
}

/* ---------- fichiers ---------- */
function loadImg(src) { return new Promise((res, rej) => { const im = new Image(); im.onload = () => res(im); im.onerror = rej; im.src = src; }); }
function canvasToBytes(cv, q = 0.86) { return new Promise(res => cv.toBlob(b => b.arrayBuffer().then(a => res(new Uint8Array(a))), 'image/jpeg', q)); }
async function normalizeImage(file) {
  const url = URL.createObjectURL(file);
  try {
    const im = await loadImg(url);
    const max = 2000, sc = Math.min(1, max / Math.max(im.naturalWidth, im.naturalHeight));
    const w = Math.round(im.naturalWidth * sc), h = Math.round(im.naturalHeight * sc);
    const cv = document.createElement('canvas'); cv.width = w; cv.height = h;
    const ctx = cv.getContext('2d'); ctx.fillStyle = '#fff'; ctx.fillRect(0, 0, w, h); ctx.drawImage(im, 0, 0, w, h);
    const bytes = await canvasToBytes(cv);
    const t = document.createElement('canvas'); const ts = 92 / Math.max(w, h); t.width = Math.max(1, Math.round(w * ts)); t.height = Math.max(1, Math.round(h * ts));
    t.getContext('2d').drawImage(cv, 0, 0, t.width, t.height);
    return { bytes, w, h, thumb: t.toDataURL('image/jpeg', 0.7) };
  } finally { URL.revokeObjectURL(url); }
}
/* photo iPhone (HEIC/HEIF) : Safari la lit directement ; ailleurs on la convertit en JPG dans le navigateur, sans rien envoyer */
const looksHeic = f => /image\/hei[cf]/i.test(f.type || '') || /\.hei[cf]$/i.test(f.name || '');
async function decodeImage(f) {
  try { return await normalizeImage(f); }
  catch (err) {
    if (!window.HeicTo || !(looksHeic(f) || await window.HeicTo.isHeic(f).catch(() => false))) throw err;
    const t = toast('Conversion de la photo iPhone…', 0);
    try {
      const jpg = await window.HeicTo.heicTo({ blob: f, type: 'image/jpeg', quality: 0.92 });
      return await normalizeImage(jpg);
    } finally { t.remove(); }
  }
}
async function addFiles(path, list) {
  const arr = getP(S, path);
  for (const f of Array.from(list || [])) {
    const isPdf = f.type === 'application/pdf' || /\.pdf$/i.test(f.name);
    try {
      if (isPdf) {
        const bytes = new Uint8Array(await f.arrayBuffer());
        let d;
        try { d = await PDFLib.PDFDocument.load(bytes); }
        catch (err) { toast(`« ${f.name} » est protégé par un mot de passe ou abîmé. Enregistrez-le sans protection, ou prenez-le en photo.`); continue; }
        arr.push({ name: f.name, kind: 'pdf', bytes, pages: d.getPageCount() });
      } else {
        const r = await decodeImage(f);
        arr.push({ name: f.name, kind: 'img', ...r });
      }
      DIRTY = true; DONE = null;
    } catch (err) {
      toast(`« ${f.name} » n’a pas pu être lu. Utilisez une photo (JPG, PNG ou photo iPhone) ou un PDF.`);
    }
  }
}

/* ---------- PDF ---------- */
const clientName = () => isPM() ? (S.societe.denom || '') : S.persons.map(fullName).filter(Boolean).join(' et ');
function fileName() {
  const clean = s => String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[^A-Za-z0-9]+/g, '-').replace(/^-|-$/g, '');
  const nm = isPM() ? S.societe.denom : (S.persons[0]?.nom || '');
  return `LCBFT_${clean(S.soc)}_${clean(S.dossier)}_${clean(nm).toUpperCase()}_${S.role === 'vendeur' ? 'vendeur' : 'acquereur'}_${today()}.pdf`;
}

/* liste ordonnée des pièces jointes, numérotées */
function attachments() {
  const A = [];
  const push = (arr, label, who, wm) => (arr || []).forEach(f => A.push({ f, label, who, wm }));
  S.persons.forEach((p, i) => {
    const who = fullName(p) || signLabel(i);
    const wm = { date: p.rencontre === 'non' ? p.recuLe : p.vuLe, distance: p.rencontre === 'non' };
    push(p.recto, `${p.piece || 'Pièce d’identité'} · recto${p.versoInclus ? ' et verso' : ''}`, who, wm);
    if (pieceNeedsVerso(p) && !p.versoInclus) push(p.verso, `${p.piece} · verso`, who, wm);
    if (p.rencontre === 'non') MESURES.forEach(([k, , short]) => { if (p.mesures[k]) push(p.mesuresFiles[k], short, who); });
  });
  if (!isPM() && S.mandataire === 'oui') {
    const who = fullName(S.rep) || 'Personne représentée';
    push(S.rep.id, 'Pièce d’identité', who, { date: today(), distance: true });
    push(S.rep.procuration, 'Procuration ou mandat', who);
  }
  if (isPM()) {
    const so = S.societe, who = so.denom || 'Société';
    push(so.kbis, 'Extrait Kbis', who); push(so.statuts, 'Statuts', who); push(so.pouvoir, 'Pouvoir du signataire', who); push(so.rbe, 'Registre des bénéficiaires effectifs', who);
    S.be.forEach((b, i) => { if (beOwn(b)) push(b.id, 'Pièce d’identité du bénéficiaire effectif', fullName(b) || `Bénéficiaire effectif n° ${i + 1}`, { date: today(), distance: true }); });
  }
  if (isAcq()) {
    const F = S.fonds, N = attNeeds(), who = clientName();
    if (N.origine) push(F.att, F.attType || 'Justificatif de l’origine des fonds', who);
    if (N.etranger) push(F.attEtranger, 'Fonds de l’étranger : attestation ou relevé', who);
    if (N.tiers) { push(F.attTiers, 'Fonds d’un tiers : attestation', F.tiersNom || who); push(F.tiersId, 'Pièce d’identité du tiers', F.tiersNom || 'Tiers', { date: today(), distance: true }); }
  }
  if (niveau() === 'e') push(S.risque.compl, 'Vigilance renforcée : justificatif complémentaire', clientName());
  A.forEach((a, i) => { a.no = i + 1; });
  return A;
}
const piecesOf = (arr) => { const A = attachments(); return (arr || []).map(f => A.find(a => a.f === f)?.no).filter(Boolean); };
const piecesTxt = (arr) => { const n = piecesOf(arr); return n.length ? (n.length > 1 ? 'pièces n° ' : 'pièce n° ') + n.join(', ') : ''; };

function wmText(a) {
  const d = frDate(a.wm.date);
  return a.wm.distance ? `COPIE LCB-FT · ${soc().nom} · reçue le ${d} · ${S.collab}` : `COPIE LCB-FT · ${soc().nom} · vu en original le ${d} par ${S.collab}`;
}
async function watermarkImage(bytes, text) {
  const url = URL.createObjectURL(new Blob([bytes], { type: 'image/jpeg' }));
  try {
    const im = await loadImg(url);
    const w = im.naturalWidth, h = im.naturalHeight;
    const cv = document.createElement('canvas'); cv.width = w; cv.height = h;
    const ctx = cv.getContext('2d'); ctx.drawImage(im, 0, 0);
    const fs = Math.max(13, Math.round(Math.min(w, h) / 22));
    ctx.save(); ctx.translate(w / 2, h / 2); ctx.rotate(-Math.PI / 7);
    ctx.font = `700 ${fs}px "Source Sans", sans-serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    const diag = Math.hypot(w, h), stepY = fs * 3.2;
    for (let y = -diag / 2; y <= diag / 2; y += stepY) {
      ctx.fillStyle = 'rgba(255,255,255,0.35)'; ctx.fillText(text, 1, y + 1);
      ctx.fillStyle = 'rgba(43,43,43,0.40)'; ctx.fillText(text, 0, y);
    }
    ctx.restore();
    return await canvasToBytes(cv, 0.88);
  } finally { URL.revokeObjectURL(url); }
}
const b64bytes = b64 => Uint8Array.from(atob(b64), c => c.charCodeAt(0));
const dataUrlBytes = du => b64bytes(du.split(',')[1]);

async function buildPdf() {
  const { PDFDocument, rgb, degrees } = PDFLib;
  const doc = await PDFDocument.create();
  doc.registerFontkit(fontkit);
  const FT = {
    r: await doc.embedFont(b64bytes(FONTS.ss400), { subset: true }),
    m: await doc.embedFont(b64bytes(FONTS.ss600), { subset: true }),
    b: await doc.embedFont(b64bytes(FONTS.ss700), { subset: true }),
    h: await doc.embedFont(b64bytes(FONTS.mc400), { subset: true }),
  };
  const hex = h => rgb(parseInt(h.slice(1, 3), 16) / 255, parseInt(h.slice(3, 5), 16) / 255, parseInt(h.slice(5, 7), 16) / 255);
  // DA Registre : graphite, rouge ACI en repère
  const C = { ink: hex('#2B2B2B'), ink2: hex('#4D4D4D'), text: hex('#333333'), muted: hex('#767676'), rule: hex('#D9D9D9'), soft: hex('#EEEEEE'),
    paper: hex('#F3F3F3'), red: hex('#D81734'), redt: hex('#FCEEF0'), ochre: hex('#9A5B00'), ochret: hex('#FBF1E1'), green: hex('#2B2B2B'), greent: hex('#F3F3F3'), white: rgb(1, 1, 1) };
  const PW = 595.28, PH = 841.89, M = 42, W = PW - 2 * M, BOTTOM = PH - 58;
  const sc = soc(), now = new Date(), gen = `${frDate(today())} à ${pad2(now.getHours())}h${pad2(now.getMinutes())}`;
  const nv = niveau(), risk = computeRisk(), ATT = attachments();
  const cname = clientName();

  const clean = (s, font) => {
    let out = '';
    for (const ch of String(s ?? '').replace(/\r/g, '').replace(/\t/g, ' ').replace(/[  ]/g, ' ')) {
      if (ch === '\n') { out += ch; continue; }
      const cp = ch.codePointAt(0);
      if (font.embedder.font.hasGlyphForCodePoint(cp)) { out += ch; continue; }
      const base = ch.normalize('NFD').replace(/[̀-ͯ]/g, '');
      out += [...base].every(c => font.embedder.font.hasGlyphForCodePoint(c.codePointAt(0))) ? base : '?';
    }
    return out;
  };
  const tw = (s, font, size) => font.widthOfTextAtSize(clean(s, font), size);
  function wrap(s, font, size, maxW) {
    const lines = [];
    for (const para of clean(s, font).split('\n')) {
      let cur = '';
      for (const word of para.split(/ +/)) {
        const t = cur ? cur + ' ' + word : word;
        if (font.widthOfTextAtSize(t, size) <= maxW) { cur = t; continue; }
        if (cur) lines.push(cur);
        if (font.widthOfTextAtSize(word, size) > maxW) { // mot trop long : on coupe
          let part = '';
          for (const c of word) { if (font.widthOfTextAtSize(part + c, size) > maxW) { lines.push(part); part = c; } else part += c; }
          cur = part;
        } else cur = word;
      }
      lines.push(cur);
    }
    return lines;
  }

  let page, y;
  const pages = [];
  const T = (s, x, yy, o = {}) => { const font = o.font || FT.r, size = o.size || 9; page.drawText(clean(s, font), { x, y: PH - yy - size * 0.8, size, font, color: o.color || C.text, opacity: o.opacity }); };
  const rect = (x, yy, w, h, o) => page.drawRectangle({ x, y: PH - yy - h, width: w, height: h, ...o });
  const line = (x1, y1, x2, y2 = y1, c = C.rule, t = 0.7) => page.drawLine({ start: { x: x1, y: PH - y1 }, end: { x: x2, y: PH - y2 }, thickness: t, color: c });
  function newPage(first) {
    page = doc.addPage([PW, PH]); pages.push({ page, kind: 'fiche' });
    y = M;
    if (!first) {
      T(`Fiche dossier LCB-FT · ${sc.nom} · ${cname} (${roleLabel()}) · ${S.role === 'vendeur' ? 'mandat' : 'dossier'} ${S.dossier}`, M, y, { size: 7.5, color: C.muted, font: FT.m });
      line(M, y + 13, M + W, y + 13); y += 24;
    }
  }
  const need = h => { if (y + h > BOTTOM) newPage(false); };

  function box(x, yy, checked, s = 7.5) {
    rect(x, yy, s, s, { borderColor: checked ? C.ink : C.muted, borderWidth: 0.8, color: checked ? C.ink : C.white });
    if (checked) {
      page.drawLine({ start: { x: x + s * 0.2, y: PH - yy - s * 0.52 }, end: { x: x + s * 0.42, y: PH - yy - s * 0.75 }, thickness: 1.1, color: C.white });
      page.drawLine({ start: { x: x + s * 0.42, y: PH - yy - s * 0.75 }, end: { x: x + s * 0.82, y: PH - yy - s * 0.24 }, thickness: 1.1, color: C.white });
    }
  }
  function section(n, title) {
    need(70);
    y += 8;
    const ns = String(n); T(ns, M, y + 1, { font: FT.h, size: 15, color: C.red });
    T(title, M + 22, y + 4, { font: FT.b, size: 10.5, color: C.ink });
    line(M, y + 24, M + W, y + 24, C.ink, 1);
    y += 32;
  }
  function sub(title) { need(40); T(title, M, y, { font: FT.b, size: 9.5, color: C.ink2 }); y += 15; }
  // grille de champs : cells = [{l, v, w}] (w = fraction de la largeur)
  function grid(cells) {
    const gap = 12; const totalW = W - gap * (cells.length - 1);
    const laid = cells.map(c => { const w = totalW * (c.w || 1 / cells.length); return { ...c, w, lines: wrap(filled(c.v) ? c.v : '–', FT.m, 9.2, w) }; });
    const h = 10 + Math.max(...laid.map(c => c.lines.length)) * 11.6 + 5;
    need(h + 4);
    let x = M;
    laid.forEach(c => {
      T(c.l, x, y, { size: 7, color: C.muted, font: FT.m });
      c.lines.forEach((ln, i) => T(ln, x, y + 10 + i * 11.6, { size: 9.2, font: FT.m, color: filled(c.v) ? C.text : C.muted }));
      x += c.w + gap;
    });
    y += h; line(M, y, M + W, y); y += 6;
  }
  // options cochées / non cochées
  function opts(label, items, o = {}) {
    need(26);
    let x = M;
    if (label) { T(label, x, y + 0.5, { size: 8.4, font: FT.b, color: C.ink }); x += tw(label, FT.b, 8.4) + 9; }
    const startX = label && !o.wrapLeft ? x : M;
    items.forEach(([t, on]) => {
      const w = 11 + tw(t, on ? FT.b : FT.r, 8.6) + 13;
      if (x + w > M + W) { x = startX; y += 14; need(16); }
      box(x, y + 1, on);
      T(t, x + 11, y + 0.5, { size: 8.6, font: on ? FT.b : FT.r, color: on ? C.text : C.muted });
      x += w;
    });
    y += 17;
  }
  function para(s, o = {}) {
    const size = o.size || 8.8, font = o.font || FT.r, x = o.x || M, w = o.w || W, lh = size * 1.38;
    wrap(s, font, size, w).forEach(ln => { need(lh + 2); T(ln, x, y, { size, font, color: o.color || C.text }); y += lh; });
    y += o.after ?? 4;
  }
  function callout(kind, title, body) {
    const bg = { red: C.redt, ochre: C.ochret, green: C.greent, ink: C.paper }[kind], bd = { red: C.red, ochre: C.ochre, green: C.green, ink: C.ink2 }[kind];
    const w = W - 22, bl = body ? wrap(body, FT.r, 8.6, w) : [];
    const h = 10 + (title ? 13 : 0) + bl.length * 11.8 + 6;
    need(h + 6);
    rect(M, y, W, h, { color: bg }); rect(M, y, 3, h, { color: bd });
    let yy = y + 8;
    if (title) { T(title, M + 13, yy, { font: FT.b, size: 9, color: bd }); yy += 13; }
    bl.forEach(ln => { T(ln, M + 13, yy, { size: 8.6 }); yy += 11.8; });
    y += h + 8;
  }

  /* ===== page 1 : en-tête ===== */
  newPage(true);
  {
    const lg = await doc.embedPng(b64bytes(LOGO)), lh = 42, lw = lg.width * lh / lg.height;
    page.drawImage(lg, { x: M, y: PH - 24 - lh, width: lw, height: lh });
    const x0 = M + lw + 16;
    T(`Lutte contre le blanchiment · ${sc.nom}`, x0, 26, { font: FT.m, size: 8.5, color: C.red });
    T('Fiche dossier LCB-FT', x0, 40, { font: FT.h, size: 23, color: C.ink });
    T(cname, x0, 70, { font: FT.m, size: 10.5, color: C.muted });
    const pill = S.role === 'vendeur' ? 'Vendeur' : 'Acquéreur', pw = tw(pill, FT.b, 9.5) + 22;
    rect(PW - M - pw, 40, pw, 22, { color: C.red }); T(pill, PW - M - pw + 11, 46.5, { font: FT.b, size: 9.5, color: C.white });
    const an = 'Annexe 3 · une fiche par client'; T(an, PW - M - tw(an, FT.m, 7.5), 26, { font: FT.m, size: 7.5, color: C.muted });
    line(M, 96, M + W, 96, C.ink, 1.2);
  }
  y = 108;
  grid([{ l: 'Société', v: `${sc.nom} · ${sc.forme} · SIREN ${sc.siren}`, w: 0.5 }, { l: 'Agence', v: S.agence, w: 0.25 }, { l: S.role === 'vendeur' ? 'Mandat n°' : 'Dossier n°', v: S.dossier, w: 0.25 }]);
  grid([{ l: 'Bien', v: S.bien, w: 0.5 }, { l: S.role === 'vendeur' ? 'Prix du mandat' : 'Prix de l’offre', v: euros(num(S.prix)), w: 0.25 }, { l: 'Collaborateur', v: S.collab, w: 0.25 }]);
  {
    const col = { f: [C.greent, C.green], m: [C.ochret, C.ochre], e: [C.redt, C.red] }[nv];
    need(30); rect(M, y + 2, W, 24, { color: col[0] });
    T(`Fiche complète · établie le ${gen}`, M + 10, y + 9.5, { font: FT.b, size: 9, color: col[1] });
    const rt = `Risque ${NIV[nv].toLowerCase()}`; T(rt, M + W - 10 - tw(rt, FT.b, 9), y + 9.5, { font: FT.b, size: 9, color: col[1] });
    y += 36;
  }

  /* ===== 1 · identité ===== */
  section(1, isPM() ? 'Identité · la personne qui signe pour la société' : 'Identité du client');
  S.persons.forEach((p, i) => {
    if (S.persons.length > 1 || isPM()) sub(signLabel(i));
    grid([{ l: 'Nom', v: String(p.nom).toUpperCase() }, { l: 'Prénoms', v: p.prenoms }]);
    grid([{ l: 'Né(e) le', v: frDate(p.naissance), w: 0.22 }, { l: 'à', v: p.lieu, w: 0.48 }, { l: 'Nationalité', v: p.nationalite, w: 0.3 }]);
    grid([{ l: 'Adresse', v: p.adresse }]);
    grid([{ l: 'Profession', v: p.profession, w: 0.5 }, { l: 'Pays de résidence', v: p.residence + (foreignRes(p) ? (p.paysRisque === 'oui' ? ' · sur une liste GAFI ou UE' : ' · absent des listes GAFI et UE') : ''), w: 0.5 }]);
    opts('Pièce :', PIECES.map(x => [x, p.piece === x]));
    const fin = p.piece === 'CNI' && p.prorogee ? `${frDate(p.pieceValid)} (prolongée au ${frDate(addYears(p.pieceValid, 5))})` : frDate(p.pieceValid);
    grid([{ l: 'N° de la pièce', v: p.pieceNum, w: 0.35 }, { l: 'Valable au', v: fin, w: 0.3 }, { l: 'Copie jointe', v: piecesTxt([...p.recto, ...(p.versoInclus ? [] : p.verso)]), w: 0.35 }]);
    if (p.rencontre === 'oui') grid([{ l: 'Vue en original le', v: frDate(p.vuLe), w: 0.35 }, { l: 'par', v: S.collab, w: 0.65 }]);
    else grid([{ l: 'Client non rencontré · copie reçue le', v: frDate(p.recuLe), w: 0.35 }, { l: 'Mesures', v: 'Voir partie 2', w: 0.65 }]);
  });
  if (!isPM()) {
    opts('Agit pour le compte de quelqu’un d’autre :', [['Non', S.mandataire === 'non'], ['Oui', S.mandataire === 'oui']]);
    if (S.mandataire === 'oui') {
      const r = S.rep; sub('Personne pour qui le client agit');
      grid([{ l: 'Nom et prénoms', v: fullName(r), w: 0.45 }, { l: 'Né(e) le', v: frDate(r.naissance), w: 0.2 }, { l: 'Nationalité', v: r.nationalite, w: 0.35 }]);
      grid([{ l: 'Adresse', v: r.adresse, w: 0.6 }, { l: 'Lien ou qualité', v: r.qualite, w: 0.4 }]);
      grid([{ l: 'Pièce d’identité', v: piecesTxt(r.id), w: 0.5 }, { l: 'Procuration ou mandat', v: piecesTxt(r.procuration), w: 0.5 }]);
    }
  }

  /* ===== 2 · non rencontré ===== */
  section(2, 'Client non rencontré · au moins deux mesures');
  const absents = S.persons.map((p, i) => [p, i]).filter(([p]) => p.rencontre === 'non');
  if (!absents.length) para('Sans objet : client rencontré.', { color: C.muted });
  absents.forEach(([p, i]) => {
    if (S.persons.length > 1) sub(signLabel(i));
    opts('', [['Copie de la pièce', true], ...MESURES.map(([k, , short]) => [short, !!p.mesures[k]])]);
    const j = MESURES.filter(([k]) => p.mesures[k]).map(([k, , short]) => `${short} : ${piecesTxt(p.mesuresFiles[k])}`).join(' · ');
    if (j) para(`Justificatifs : ${j}`, { size: 8.2, color: C.muted });
  });

  /* ===== 3 · société ===== */
  section(3, 'Société · si le client est une personne morale');
  if (!isPM()) para('Sans objet : personne physique.', { color: C.muted });
  else {
    const so = S.societe;
    grid([{ l: 'Dénomination', v: so.denom, w: 0.45 }, { l: 'Forme', v: so.forme, w: 0.2 }, { l: 'SIREN', v: so.siren, w: 0.35 }]);
    opts('', [[`Kbis < 3 mois (du ${frDate(so.kbisDate)})`, true], ['Statuts', true], ['Pouvoir du signataire', true], ['Extrait registre des bénéficiaires effectifs', true]]);
    para(`Pièces : Kbis ${piecesTxt(so.kbis)} · statuts ${piecesTxt(so.statuts)} · pouvoir ${piecesTxt(so.pouvoir)} · registre ${piecesTxt(so.rbe)}`, { size: 8.2, color: C.muted });
    sub('Bénéficiaire(s) effectif(s)');
    S.be.forEach((b, i) => {
      const who = beOwn(b) ? b : S.persons[+b.meme];
      grid([{ l: `N° ${i + 1} · nom et prénoms`, v: fullName(who) + (beOwn(b) ? '' : ' (signataire)'), w: 0.34 }, { l: 'Né(e) le', v: frDate(who.naissance), w: 0.16 },
        { l: 'Nationalité', v: who.nationalite, w: 0.16 }, { l: '% ou contrôle', v: b.controle, w: 0.16 }, { l: 'Pièce', v: beOwn(b) ? piecesTxt(b.id) : 'partie 1', w: 0.18 }]);
    });
    opts('Le registre correspond à ce qui est constaté :', [['Oui', so.conforme === 'oui'], ['Non', so.conforme === 'non']]);
    if (so.conforme === 'non') para(`Différence constatée, dirigeant prévenu : ${so.conformeNote}`, { size: 8.6 });
  }

  /* ===== 4 · PPE ===== */
  section(4, 'Personnes politiquement exposées');
  para('« Exercez-vous, ou avez-vous exercé au cours des douze derniers mois, une fonction politique, juridictionnelle ou administrative importante, en France ou à l’étranger ? Un membre de votre famille proche, ou une personne avec qui vous êtes en affaires, est-il dans ce cas ? »', { size: 7.8, color: C.muted, after: 6 });
  ppeTargets().forEach(t => {
    const x0 = M + W * 0.42, ls = wrap(t.label, FT.m, 8.6, W * 0.42 - 10);
    need(ls.length * 11 + 10);
    ls.forEach((ln, k) => T(ln, M, y + 0.5 + k * 11, { size: 8.6, font: FT.m }));
    T(`Question posée le ${frDate(t.o.ppeLe)}`, x0, y + 0.5, { size: 8.6, color: C.muted });
    let x = x0 + 122;
    [['Non', t.o.ppe === 'non'], ['Oui (vigilance renforcée)', t.o.ppe === 'oui']].forEach(([l, on]) => { box(x, y + 1, on); T(l, x + 11, y + 0.5, { size: 8.6, font: on ? FT.b : FT.r, color: on ? C.text : C.muted }); x += 11 + tw(l, FT.b, 8.6) + 12; });
    y += Math.max(1, ls.length) * 11 + 4; line(M, y, M + W); y += 5;
  });

  /* ===== 5 · gels ===== */
  section(5, 'Registre des gels d’avoirs');
  para('Consultation sur gels-avoirs.dgtresor.gouv.fr (version à jour du registre).', { size: 7.8, color: C.muted, after: 4 });
  {
    const cols = [0.36, 0.14, 0.3, 0.2].map(f => f * W);
    need(20); let x = M;
    ['Personne', 'Consulté le', 'Résultat', 'Vérifié par'].forEach((h, i) => { T(h, x, y, { size: 7, font: FT.b, color: C.muted }); x += cols[i]; });
    y += 12; line(M, y, M + W, y, C.ink, 0.8); y += 5;
    gelsTargets().forEach(t => {
      const res = { aucun: 'Aucun résultat', homonyme: `Homonyme écarté : ${t.o.gelsNote}`, match: 'Correspondance (déclarant)' }[t.o.gels] || '';
      const cells = [t.label, frDate(t.o.gelsLe), res, S.collab];
      const wr = cells.map((c, i) => wrap(c, FT.r, 8.4, cols[i] - 8));
      const h = Math.max(...wr.map(w => w.length)) * 11 + 4;
      need(h + 4); x = M;
      wr.forEach((ls, i) => { ls.forEach((ln, k) => T(ln, x, y + k * 11, { size: 8.4, font: i === 0 ? FT.m : FT.r })); x += cols[i]; });
      y += h; line(M, y, M + W); y += 5;
    });
  }

  /* ===== 6 · opération et fonds ===== */
  section(6, 'Opération et origine des fonds (acquéreur)');
  if (!isAcq()) {
    grid([{ l: 'Prix du mandat', v: euros(num(S.prix)), w: 0.3 }, { l: 'Origine des fonds', v: 'Sans objet : fiche vendeur', w: 0.7 }]);
  } else {
    const F = S.fonds, N = attNeeds();
    grid([{ l: 'Prix', v: euros(num(S.prix)), w: 0.25 }, { l: 'Prêt : montant et banque', v: F.pret === 'oui' ? `${euros(num(F.pretMontant))} · ${F.banque} (déclaratif)` : 'Achat sans prêt', w: 0.45 }, { l: 'Objet de l’achat', v: F.objet === 'Autre' ? F.objetAutre : F.objet, w: 0.3 }]);
    grid([{ l: 'Montant de l’apport', v: euros(num(F.apport)), w: 0.25 }, { l: 'Apport très important au regard des revenus', v: F.pret === 'oui' ? (F.important === 'oui' ? 'Oui' : 'Non') : 'Sans prêt', w: 0.4 }, { l: 'Cohérent avec l’âge, la profession, les revenus', v: F.coherent === 'oui' ? 'Oui' : 'Non', w: 0.35 }]);
    if (num(F.apport) > 0) opts('Origine déclarée de l’apport :', ORIGINES.map(([k, l]) => [l, !!F.origines[k]]));
    const attLines = [];
    if (N.origine) attLines.push(`${F.attType} (${piecesTxt(F.att)})`);
    if (N.etranger) attLines.push(`Fonds venant de ${F.paysFonds} (${F.paysFondsRisque === 'oui' ? 'pays sur une liste GAFI ou UE' : 'absent des listes GAFI et UE'}) : attestation ou relevé (${piecesTxt(F.attEtranger)})`);
    if (N.tiers) attLines.push(`Fonds d’un tiers : ${F.tiersNom}, ${F.tiersLien} : attestation (${piecesTxt(F.attTiers)})${F.tiersId.length ? `, pièce d’identité (${piecesTxt(F.tiersId)})` : ''}`);
    opts('Attestation (si requise, § 7) :', [['Non requise', !attLines.length], ['Oui', !!attLines.length]]);
    attLines.forEach(l => para('· ' + l, { size: 8.6 }));
  }

  /* ===== 7 · signaux ===== */
  section(7, 'Signaux constatés');
  opts('', SIGNAUX.map(([k, l]) => [k === 'autre' && sigOn('autre') ? `Autre : ${S.autreTxt}` : (k === 'autre' ? 'Autre' : l), sigOn(k)]), { wrapLeft: true });
  const on = SIGNAUX.filter(([k]) => sigOn(k));
  if (!on.length) para('Aucun signal constaté.', { color: C.muted });
  on.forEach(([k, l]) => { const s = S.signaux[k]; para(`${k === 'autre' ? S.autreTxt : l} : ${s.leve === 'oui' ? 'levé · ' + s.note : 'non levé'}`, { size: 8.6 }); });

  /* ===== 8 · observations ===== */
  section(8, 'Observations, mises à jour jusqu’à l’acte');
  if (nv === 'm' && filled(S.risque.moyenNote)) para(`Risque moyen : ${S.risque.moyenNote}`, { size: 8.8 });
  if (filled(S.risque.observations)) para(S.risque.observations, { size: 8.8 });
  if (!(nv === 'm') && !filled(S.risque.observations)) para('Aucune observation à l’établissement de la fiche.', { color: C.muted });
  para('Mises à jour jusqu’à l’acte (substitution, nouveau financement, tiers qui paie…), à compléter à la main, datées et signées :', { size: 7.8, color: C.muted, after: 2 });
  need(80); for (let i = 0; i < 4; i++) { y += 18; line(M, y, M + W, y, C.rule, 0.6); } y += 10;

  /* ===== 9 · risque et décision ===== */
  section(9, 'Risque et décision');
  opts('Niveau :', ['f', 'm', 'e'].map(k => [NIV[k], nv === k]));
  if (risk.e.length || risk.m.length) para(`Éléments retenus : ${[...risk.e, ...risk.m].join(' ; ')}.`, { size: 7.8, color: C.muted });
  if (nv === 'e') {
    const R = S.risque;
    callout('red', 'Vigilance renforcée (§ 9)', `Sources ouvertes : ${R.sourcesNote}\nAnalyse : ${R.analyse}\nJustificatif complémentaire : ${piecesTxt(R.compl)}`);
  }
  const dec = nv === 'e' ? 'vr' : S.risque.decision;
  opts('Décision :', DECISIONS.map(([k, l]) => [l, dec === k]));
  if (nv === 'e') opts('Décision du dirigeant :', GERANT_DEC.map(([k, l]) => [l, S.risque.gerantDecision === k]));
  // signatures
  need(118);
  const sigW = (W - 16) / 2, sy = y + 4;
  const sigBox = async (x, label, name, du) => {
    rect(x, sy, sigW, 100, { borderColor: C.rule, borderWidth: 0.8 });
    T(label, x + 8, sy + 7, { size: 7, font: FT.b, color: C.muted });
    T(name, x + 8, sy + 18, { size: 9, font: FT.m });
    T(`le ${frDate(today())}`, x + sigW - 8 - tw(`le ${frDate(today())}`, FT.r, 8), sy + 18, { size: 8, color: C.muted });
    if (du) { const img = await doc.embedPng(dataUrlBytes(du)); const r = Math.min((sigW - 20) / img.width, 66 / img.height); page.drawImage(img, { x: x + 10, y: PH - sy - 32 - img.height * r, width: img.width * r, height: img.height * r }); }
  };
  await sigBox(M, 'Collaborateur', S.collab, S.risque.collabSig);
  if (nv === 'e') await sigBox(M + sigW + 16, 'Dirigeant (risque élevé)', S.risque.gerant, S.risque.gerantSig);
  else { rect(M + sigW + 16, sy, sigW, 100, { borderColor: C.rule, borderWidth: 0.8 }); T('Dirigeant (si risque élevé)', M + sigW + 24, sy + 7, { size: 7, font: FT.b, color: C.muted }); T('Sans objet', M + sigW + 24, sy + 18, { size: 9, color: C.muted }); }
  y = sy + 112;

  /* ===== index des pièces ===== */
  need(60);
  y += 6; T('Pièces jointes en annexe', M, y, { font: FT.b, size: 10.5, color: C.ink }); line(M, y + 15, M + W, y + 15, C.ink, 1); y += 22;
  const pageOfPiece = {};
  {
    let x; const cols = [0.08, 0.42, 0.3, 0.2].map(f => f * W);
    need(16); x = M; ['N°', 'Pièce', 'Personne', 'Format'].forEach((h, i) => { T(h, x, y, { size: 7, font: FT.b, color: C.muted }); x += cols[i]; }); y += 12;
    ATT.forEach(a => {
      const cells = [String(a.no), a.label, a.who, a.f.kind === 'pdf' ? `PDF, ${a.f.pages} p.` : 'Image'];
      const wr = cells.map((c, i) => wrap(c, FT.r, 8.4, cols[i] - 8)); const h = Math.max(...wr.map(w => w.length)) * 11 + 3;
      need(h + 3); x = M; wr.forEach((ls, i) => { ls.forEach((ln, k) => T(ln, x, y + k * 11, { size: 8.4, font: i < 2 ? FT.m : FT.r })); x += cols[i]; });
      y += h; line(M, y, M + W); y += 4;
    });
  }
  const ficheCount = pages.length;

  /* ===== annexes ===== */
  const label = (pg, a, extra = '') => {
    const { width, height } = pg.getSize();
    const t = clean(`Pièce n° ${a.no} · ${a.label} · ${a.who}${extra}`, FT.b);
    const w = Math.min(width - 24, FT.b.widthOfTextAtSize(t, 8.5) + 16);
    pg.drawRectangle({ x: 12, y: height - 30, width: w, height: 19, color: C.white, borderColor: C.ink, borderWidth: 0.8, opacity: 0.95 });
    pg.drawText(t, { x: 20, y: height - 24, size: 8.5, font: FT.b, color: C.ink });
  };
  for (const a of ATT) {
    if (a.f.kind === 'img') {
      const bytes = a.wm ? await watermarkImage(a.f.bytes, wmText(a)) : a.f.bytes;
      const img = await doc.embedJpg(bytes);
      const pg = doc.addPage([PW, PH]); pages.push({ page: pg, kind: 'annexe' });
      const maxW = PW - 2 * M, maxH = PH - 52 - 50, r = Math.min(maxW / img.width, maxH / img.height, 1.6);
      const w = img.width * r, h = img.height * r;
      pg.drawImage(img, { x: (PW - w) / 2, y: PH - 52 - h, width: w, height: h });
      pg.drawRectangle({ x: (PW - w) / 2, y: PH - 52 - h, width: w, height: h, borderColor: C.rule, borderWidth: 0.6 });
      label(pg, a);
    } else {
      // chaque page du PDF joint est réduite dans une page A4, pour ne rien masquer sous l'en-tête ou le pied de page
      let src;
      try { src = await PDFDocument.load(a.f.bytes); } catch (e) { continue; }
      const n = src.getPageCount();
      const embedded = await doc.embedPdf(src, src.getPageIndices());
      for (let k = 0; k < n; k++) {
        const emb = embedded[k], rot = ((src.getPage(k).getRotation().angle % 360) + 360) % 360;
        const pg = doc.addPage([PW, PH]); pages.push({ page: pg, kind: 'annexe' });
        const bx = M, bw = PW - 2 * M, btop = 52, bh = PH - 52 - 50;
        const side = rot === 90 || rot === 270;
        const dw0 = side ? emb.height : emb.width, dh0 = side ? emb.width : emb.height;
        const r = Math.min(bw / dw0, bh / dh0);
        const dw = dw0 * r, dh = dh0 * r;
        const x0 = bx + (bw - dw) / 2, yb = PH - btop - dh; // coin bas gauche de la zone affichée
        const o = { width: emb.width * r, height: emb.height * r };
        if (rot === 90) pg.drawPage(emb, { ...o, x: x0, y: yb + dh, rotate: degrees(-90) });
        else if (rot === 180) pg.drawPage(emb, { ...o, x: x0 + dw, y: yb + dh, rotate: degrees(180) });
        else if (rot === 270) pg.drawPage(emb, { ...o, x: x0 + dw, y: yb, rotate: degrees(90) });
        else pg.drawPage(emb, { ...o, x: x0, y: yb });
        pg.drawRectangle({ x: x0, y: yb, width: dw, height: dh, borderColor: C.rule, borderWidth: 0.6 });
        if (a.wm) {
          const t = clean(wmText(a), FT.b), fs = Math.max(10, Math.min(dw, dh) / 26), tl = FT.b.widthOfTextAtSize(t, fs);
          const cx = x0 + dw / 2, cy = yb + dh / 2, ang = 26 * Math.PI / 180, diag = Math.hypot(dw, dh);
          for (let off = -diag / 2; off <= diag / 2; off += fs * 4) {
            // ligne de texte centrée, décalée perpendiculairement à sa direction
            const px = cx - Math.sin(ang) * off - Math.cos(ang) * tl / 2, py = cy + Math.cos(ang) * off - Math.sin(ang) * tl / 2;
            pg.drawText(t, { x: px, y: py, size: fs, font: FT.b, color: C.ink, opacity: 0.32, rotate: degrees(26) });
          }
        }
        label(pg, a, n > 1 ? ` · page ${k + 1}/${n}` : '');
      }
    }
  }

  /* ===== pieds de page ===== */
  const total = pages.length;
  pages.forEach(({ page: pg }, i) => {
    const { width } = pg.getSize();
    const left = clean(`ACI Immobilier · ${sc.nom} · Fiche dossier LCB-FT · ${cname} (${roleLabel()}) · ${S.role === 'vendeur' ? 'mandat' : 'dossier'} ${S.dossier}`, FT.r);
    const right = `Page ${i + 1} / ${total}`;
    const l2 = clean(`Établie le ${gen} · outil fiche dossier v${VERSION} · à conserver 5 ans dans le dossier de vente`, FT.r);
    pg.drawRectangle({ x: 0, y: 0, width, height: 34, color: C.white, opacity: i < ficheCount ? 1 : 0.85 });
    if (i < ficheCount) pg.drawRectangle({ x: 20, y: 42, width: 2.4, height: PH - 84, color: C.red });
    pg.drawLine({ start: { x: M, y: 30 }, end: { x: width - M, y: 30 }, thickness: 0.6, color: C.rule });
    pg.drawText(left.length > 130 ? left.slice(0, 128) + '…' : left, { x: M, y: 19, size: 7, font: FT.r, color: C.muted });
    pg.drawText(l2, { x: M, y: 9, size: 6.6, font: FT.r, color: C.muted });
    pg.drawText(right, { x: width - M - FT.b.widthOfTextAtSize(right, 7.5), y: 19, size: 7.5, font: FT.b, color: C.ink });
  });

  doc.setTitle(`Fiche dossier LCB-FT · ${cname} · ${S.dossier}`);
  doc.setAuthor(`${sc.nom} · ${S.collab}`);
  doc.setSubject(`Fiche dossier LCB-FT (${roleLabel()}) · ${sc.nom} · ${S.agence}`);
  doc.setCreator(`Outil fiche dossier LCB-FT v${VERSION}`);
  doc.setProducer('ACI Immobilier');
  doc.setCreationDate(now); doc.setModificationDate(now);
  return await doc.save();
}

async function download(btn) {
  if (issues().length) { render(); return; }
  const old = btn.textContent; btn.disabled = true; btn.textContent = 'Préparation du PDF…';
  try {
    const bytes = await buildPdf();
    const name = fileName();
    const url = URL.createObjectURL(new Blob([bytes], { type: 'application/pdf' }));
    const a = document.createElement('a'); a.href = url; a.download = name; document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 60000);
    DONE = name; DIRTY = false; render();
  } catch (err) {
    console.error(err);
    toast('Le PDF n’a pas pu être créé. Vérifiez les pièces jointes (un fichier abîmé ?) et réessayez.');
    btn.disabled = false; btn.textContent = old;
  }
}

/* ---------- démarrage ---------- */
document.addEventListener('DOMContentLoaded', () => {
  const main = document.getElementById('main'), nav = document.getElementById('steps');
  main.addEventListener('input', onInput);
  main.addEventListener('change', onChange);
  main.addEventListener('click', onClick);
  nav.addEventListener('click', onClick);
  let rz = null, lastW = window.innerWidth;
  window.addEventListener('resize', () => { if (window.innerWidth === lastW) return; lastW = window.innerWidth; clearTimeout(rz); rz = setTimeout(() => { if (document.querySelector('canvas[data-sig]')) { const y = window.scrollY; render(); window.scrollTo(0, y); } }, 250); });
  window.addEventListener('beforeunload', e => { if (DIRTY) { e.preventDefault(); e.returnValue = ''; } });
  document.getElementById('ver').textContent = 'v' + VERSION;
  loadPrefs();
  render();
});
window.APP = { get S() { return S; }, set S(v) { S = v; }, render, buildPdf, issues, attachments, computeRisk, niveau, newPerson, newBE, fileName, addFiles, setStep: s => goStep(s) };
