/**
 * @fileoverview SYSTEME SAV RPI - VERSION ULTIMATE (V17.0)
 * @description V16.5 + Web App BL signable (doGet, saveBLToGoogleDrive, envoyerBLAdmin_)
 *              + Lien BL injecté dans le RDV Google Agenda de Joël
 * @author Assistant Senior & Cyril
 */

// =============================================================
// 🚨 DÉCLENCHEUR PRINCIPAL
// =============================================================
// ⚠️ ATTENTION : La fonction simple "onEdit" est désactivée pour éviter les doublons.
// 👉 Vous DEVEZ installer un déclencheur manuel sur la fonction "processEdit_SAV"
// via le menu "Déclencheurs" (Horloge) > "Lors d'une modification".
// =============================================================
/*
function onEdit(e) {
  if (!e || !e.range) return;
  processEdit_SAV(e);
}
*/
// =============================================================

/****************************************************************
 * 1. CONFIGURATION CENTRALE (ZONE UTILISATEUR)
 * Tout ce qui est susceptible de changer est ici.
 ****************************************************************/
const CONFIG = {
  // NOMS DES ONGLETS
  SHEET_SAV: "SAV diffus",
  SHEET_PROMO: "SAV promo",
  SHEET_BL: "BL SAV",
  SHEET_LISTES: "Listes",
  SHEET_CLIENTS: "Liste Clients",

  // IDENTIFIANTS EXTERNES
  CALENDAR_ID: "joel.pouvereau@rpimenuiserie.com",
  FOLDER_PHOTOS_ID: "1VIIxow-bhEVZk2OhrMNSNsmSRxvHiaC0",
  FOLDER_BL_ID: "1V3p-DHMziTMHLXiYaW7tROe5NBhh9SH0",

  // PARAMÈTRES MÉTIER
  ADMIN_EMAIL: "cyril.chaumeil@rpimenuiserie.com",
  TRANSPORT_NAME: "Fabienne Marquille",

  STATES_READY: ["Prêt pour livraison", "Prêt pour intervention", "Prêt pour enlèvement", "Annulé", "Cloturé", "Clôturé", "Remontée qualité / NC"],
  CHOICES_REDIRECT: ["Livraison sur chantier", "A récupérer \"sauveterre\" par Joel pour intervention", "Livraison en agence pour intervention Joel", "Intervention seule Joel", "Diagnostic Joel", "Livraison sur chantier pour intervention Joel"],

  // MOTS-CLÉS
  KEYWORDS_CLIENT_LOOKUP: ["chez le client", "pas de livraison", "enlevement", "enlèvement"],
  KEYWORDS_AGENCY_LOOKUP: ["agence"],
  LOGO_DRIVE_URL: "https://ssl.gstatic.com/images/branding/product/1x/drive_2020q4_48dp.png",

  // CONFIGURATION SOURCE EXTERNE (POUR DATE LIVRAISON)
  SOURCE_EXTERNE: {
    ID_FICHIER: "1D28BFZ3ptB5wjKvZIthgaf3FZQmWRew2enNJc3KzoVY",
    SOURCES: [
      {
        ONGLET: "Suivi ARC Diffus",
        COL_CMD: 32,
        COL_DATE: [28, 29]
      }
    ]
  },

  // CONFIGURATION EMAILS (Onglet Listes)
  // ⚠️ MISE A JOUR SUITE CHANGEMENT EMPLACEMENT (04/02/2026)
  EMAIL_ZONES: [
    { range: "L22:M32", nameIdx: 0, mailIdx: 1 },
    { range: "L34:M44", nameIdx: 0, mailIdx: 1 },
    { range: "M57:M60", type: "accounting" }
  ],

  // CONFIGURATION BL (Onglet BL SAV)
  BL_CELLS: {
    TITLE_AGENCE: "C6",
    NUM_SAV: "E3",
    CMD_HERCULE: "F7",
    CLIENT: "C7",
    CHANTIER: "C8",
    ADRESSE: "C9",
    TEL: "C10",
    FOURNITURES: "B14",
    INTERVENTION: "B19",
    SIGNATURE_CLI: "C29"
  },

  // MAPPING DIFFUS
  HEADERS_DIFFUS: {
    SAV_NUM: "N°SAV",
    DATE_OUV: "Date ouverture",
    DATE_LIV_ORIGINE: "Date livraison Cde origine",
    OUVREUR: "Qui ouvre le SAV ?",
    CLIENT: "Nom Client",
    CHANTIER: "Ref. Chantier",
    CMD_HERCULE: "# Commande\nHercule",
    REPERE: "Repère",
    DESC_PB: "Description du problème rencontré",
    BESOINS: "Besoins",
    PHOTOS_YN: "Photos ou Docs ?",
    CHOIX_LIV: "Choix livraison",
    ETAT_SAV: "Etat SAV",
    DATE_PRISE: "Date de prise en compte",
    DATE_TRAIT: "Date traitement",
    DATE_CLOT: "Date Clôture",
    DATE_LIV: "Date livraison",
    EDITION_BL: "Edition BL",
    INTERVENTION: "Intervention à réaliser",
    DUREE: "Durée d'intervention prévue",
    DATE_INTER: "Date d'intervention programmée",
    HEURE_INTER: "Heure d'intervention programmée",
    ADR_INTER: "Client final \nAdresse d'intervention \nTéléphone",
    QUITUS: "Photo Quitus SAV signé client",
    FOURNITURES: "Fournitures à livrer",
    AVOIR_REMISE: "Avoir / Remise / Commande / Refab",
    FOURNISSEUR: "Fournisseur",
    DATE_ARC: "Date ARC fournisseur (si commande)",
    DATE_RECEP: "Date réception commande",
    EVENT_ID: "ID_GOOGLE"
  },

  // MAPPING PROMO
  HEADERS_PROMO: {
    SAV_NUM: "N°\ndemande",
    DATE_OUV: "Date demande",
    CONDUC: "CONDUC",
    CMD_HERCULE: "N° commande \nHercule",
    CHANTIER: "Nom chantier",
    REPERE: "Repère",
    STADE: "Stade chantier",
    DEMANDE: "Demande",
    QTE: "Quantité",
    MATERIAU: "PVC / \nALU",
    PROBLEME: "Problème",
    CAUSE: "Cause du problème",
    RACINE: "cause racine",
    COMMENTAIRE: "Commentaire",
    ACTION: "Action",
    DATE_CMD: "Date \ncommande",
    ARC: "ARC",
    DATE_RECEP: "Date réception commande",
    DISPO: "Dispo atelier",
    DATE_LIV: "Date livraison\n chantier",
    TRANSPORT: "Commentaires transport",
    AVOIR_REMISE: "Avoir / Remise / Commande / Refab",
    FOURNISSEUR: "Fournisseur",
    ARCHIVE: "Archive"
  },

  HEADERS_CLIENTS: { NOM: "Nom", TEL: "Tel", ADRESSE: "Adresse + ville" }
};

/****************************************************************
 * 2. NOYAU INTELLIGENT (ROUTEUR)
 ****************************************************************/

function processEdit_SAV(e) {
  const sheet = e.range.getSheet();
  const sheetName = sheet.getName();

  const sName = normalize_(sheetName);
  const isPromo = sName === normalize_(CONFIG.SHEET_PROMO);
  const isDiffus = sName === normalize_(CONFIG.SHEET_SAV);

  if (!isPromo && !isDiffus) return;

  const mapConfig = isPromo ? CONFIG.HEADERS_PROMO : CONFIG.HEADERS_DIFFUS;
  const map = getHeaderMap_(sheet, mapConfig);

  const editedColIdx = e.range.getColumn();
  const row = e.range.getRow();

  const val = e.value === undefined ? sheet.getRange(row, editedColIdx).getValue() : e.value;

  try {
    if (isPromo) {
      handlePromoLogic_(e, sheet, map);
      if (editedColIdx === map.AVOIR_REMISE) handleAccountingAlert_(sheet, row, val, map, true);
      if (editedColIdx === map.DISPO) handleDispoAtelier_(sheet, row, val, map);

    } else {
      if (editedColIdx === map.CMD_HERCULE) {
        handleOrderEdit_(sheet, row, val, map, "-SAV");
        handleExternalDateLookup_(sheet, row, val, map);
      }
      else if (editedColIdx === map.PHOTOS_YN) handlePhotoToggle_(sheet, row, val, map);
      else if (editedColIdx === map.CHOIX_LIV) {
        handleChoixLivraison_(sheet, row, val, map);
        // Si le choix implique Joel, on tente de créer/mettre à jour le RDV
        if (normalize_(val).includes("joel")) {
          handleAgendaEvent_V11_(sheet, row, map);
        }
      }
      else if (editedColIdx === map.ETAT_SAV) handleEtatSAV_(sheet, row, val, map);
      else if (editedColIdx === map.EDITION_BL) handleEditionBL_(sheet, row, val, map);
      else if (editedColIdx === map.QUITUS) handleQuitusUpload_(sheet, row, val, map);
      else if (editedColIdx === map.AVOIR_REMISE) handleAccountingAlert_(sheet, row, val, map, false);
      else if ([map.DATE_INTER, map.HEURE_INTER, map.DUREE].includes(editedColIdx)) {
        handleAgendaEvent_V11_(sheet, row, map);
      }
    }
  } catch (err) {
    console.error("🔥 Crash SAV : " + err.message);
  }
}

/****************************************************************
 * 3. LOGIQUE MÉTIER PROMO
 ****************************************************************/

function handlePromoLogic_(e, sheet, map) {
  const range = e.range;
  const startRow = range.getRow();
  const numRows = range.getNumRows();
  const editedColIdx = range.getColumn();

  const triggers = [map.SAV_NUM, map.CHANTIER, map.CMD_HERCULE, map.CONDUC, map.REPERE, map.DEMANDE];

  if (triggers.includes(editedColIdx)) {
    if (numRows === 1) {
      if (startRow <= 1) return;
      updateDateIfNumExists_(sheet, startRow, map);
    } else {
      const valuesA = sheet.getRange(startRow, map.SAV_NUM, numRows, 1).getValues();
      const rangeDate = sheet.getRange(startRow, map.DATE_OUV, numRows, 1);
      const valuesDate = rangeDate.getValues();
      let changed = false;
      for (let i = 0; i < numRows; i++) {
        if (valuesA[i][0] && String(valuesA[i][0]).trim() !== "" && !valuesDate[i][0]) {
          valuesDate[i][0] = new Date();
          changed = true;
        }
      }
      if (changed) rangeDate.setValues(valuesDate);
    }
  }
}

function updateDateIfNumExists_(sheet, row, map) {
  const valNum = sheet.getRange(row, map.SAV_NUM).getValue();
  if (valNum && String(valNum).trim() !== "") {
    const cellDate = sheet.getRange(row, map.DATE_OUV);
    if (!cellDate.getValue()) {
      cellDate.setValue(new Date());
    }
  }
}

// === ALERTE DISPO ATELIER (PROMO) ===
function handleDispoAtelier_(sheet, row, newVal, map) {
  if (String(newVal).toLowerCase().trim() !== "oui") return;
  const conducName = sheet.getRange(row, map.CONDUC).getValue();
  if (!conducName) return;
  const listSheet = sheet.getParent().getSheetByName(CONFIG.SHEET_LISTES);
  const emailMap = getEmailMap_(listSheet);
  const emailConduc = emailMap[normalize_(conducName)];
  if (emailConduc) {
    const num = sheet.getRange(row, map.SAV_NUM).getValue();
    const chantier = sheet.getRange(row, map.CHANTIER).getValue();
    const demande = sheet.getRange(row, map.DEMANDE).getValue();
    sendMail_(emailConduc,
      `✅ SAV PROMO Disponible : ${chantier} (Dossier ${num})`,
      `Bonjour ${conducName},\n\nLe matériel SAV pour le chantier "${chantier}" est disponible à l'atelier.\n\nDétail :\n- Dossier N° : ${num}\n- Demande : ${demande}\n\nCordialement,\nLe Service Atelier`,
      `<h3>✅ SAV Disponible Atelier</h3><p>Bonjour <strong>${conducName}</strong>,</p><p>Le matériel SAV pour le chantier <strong>${chantier}</strong> est prêt.</p><ul><li>Dossier N° : ${num}</li><li>Demande : ${demande}</li></ul>`
    );
    toast_(`📧 Alerte Dispo envoyée à ${conducName}`);
  } else {
    toast_(`⚠️ Email introuvable pour : ${conducName}`);
  }
}

/****************************************************************
 * 4. MODULES MÉTIER COMMUNS & DIFFUS
 ****************************************************************/

// === RECHERCHE EXTERNE (MULTI-ONGLETS AVEC MAPPING SPÉCIFIQUE & 5 CHIFFRES) ===
function handleExternalDateLookup_(sheet, row, orderNum, map) {
  if (!orderNum || String(orderNum).trim() === "") return;
  if (!CONFIG.SOURCE_EXTERNE.ID_FICHIER || CONFIG.SOURCE_EXTERNE.ID_FICHIER.includes("xxxx")) {
    console.warn("⚠️ Config Source Externe non renseignée");
    return;
  }

  try {
    const extSS = SpreadsheetApp.openById(CONFIG.SOURCE_EXTERNE.ID_FICHIER);
    let foundDate = null;
    let foundSource = "";

    const search = String(orderNum).trim().toLowerCase().substring(0, 5);
    const sources = CONFIG.SOURCE_EXTERNE.SOURCES;

    for (let t = 0; t < sources.length; t++) {
      const sourceConfig = sources[t];
      const nomOnglet = sourceConfig.ONGLET;
      const extSheet = extSS.getSheetByName(nomOnglet);

      if (!extSheet) {
        console.warn("Onglet introuvable : " + nomOnglet);
        continue;
      }

      const data = extSheet.getDataRange().getValues();
      const colCmdIdx = sourceConfig.COL_CMD - 1;
      const colDateConfig = sourceConfig.COL_DATE;
      const colDateIndices = Array.isArray(colDateConfig) ? colDateConfig.map(c => c - 1) : [colDateConfig - 1];

      for (let i = 0; i < data.length; i++) {
        if (data[i][colCmdIdx]) {
          const valCmd = String(data[i][colCmdIdx]).trim().toLowerCase();
          if (valCmd.substring(0, 5) === search) {
            for (let d = 0; d < colDateIndices.length; d++) {
              const dateVal = data[i][colDateIndices[d]];
              if (dateVal && dateVal !== "") {
                foundDate = dateVal;
                foundSource = nomOnglet;
                break;
              }
            }
            if (foundDate) break;
          }
        }
      }
      if (foundDate) break;
    }

    if (foundDate) {
      sheet.getRange(row, map.DATE_LIV_ORIGINE).setValue(foundDate);
      const formattedDate = (foundDate instanceof Date)
        ? Utilities.formatDate(foundDate, Session.getScriptTimeZone(), "dd/MM/yyyy")
        : foundDate;
      toast_(`📅 Date trouvée (${foundSource}) : ${formattedDate}`);
    } else {
      toast_(`⚠️ Commande ${orderNum} introuvable (PVC/ALU/DIFFUS)`);
    }

  } catch(e) {
    console.error("Erreur Recherche Externe: " + e.message);
    toast_("❌ Erreur accès fichier externe (Droits ? ID ?)");
    throw e;
  }
}

// === BL INTELLIGENT (ONGLET BL SAV - VERSION FEUILLE) ===
function handleEditionBL_(sheet, row, newVal, map) {
  const ss = sheet.getParent();
  const blSheet = ss.getSheetByName(CONFIG.SHEET_BL);
  if (!blSheet) { toast_("❌ Onglet 'BL SAV' introuvable"); return; }

  const BL = CONFIG.BL_CELLS;
  const cellsToClear = [BL.TITLE_AGENCE, BL.NUM_SAV, BL.CMD_HERCULE, BL.CLIENT, BL.CHANTIER, BL.ADRESSE, BL.TEL, BL.FOURNITURES, BL.INTERVENTION, BL.SIGNATURE_CLI];
  blSheet.getRangeList(cellsToClear).clearContent();
  blSheet.getRange(BL.TITLE_AGENCE).setFontWeight("normal").setFontColor("black");

  if (String(newVal).toLowerCase() !== "true") { toast_("🗑️ Formulaire BL vidé"); return; }

  const get = (key) => (map[key] && map[key] > 0) ? sheet.getRange(row, map[key]).getValue() : "";

  blSheet.getRange(BL.NUM_SAV).setValue(get("SAV_NUM"));
  blSheet.getRange(BL.CMD_HERCULE).setValue(get("CMD_HERCULE"));
  blSheet.getRange(BL.FOURNITURES).setValue(get("FOURNITURES"));
  blSheet.getRange(BL.INTERVENTION).setValue(get("INTERVENTION"));
  blSheet.getRange(BL.CLIENT).setValue(get("CLIENT"));
  blSheet.getRange(BL.CHANTIER).setValue(get("CHANTIER"));

  const dateLiv = get("DATE_LIV");
  if (dateLiv) { blSheet.getRange(BL.SIGNATURE_CLI).setValue(dateLiv); }

  const choixLiv = normalize_(get("CHOIX_LIV"));
  const clientName = get("CLIENT");
  const openerName = get("OUVREUR");

  const isJoel = choixLiv.includes("intervention joel");
  const isClientLookup = CONFIG.KEYWORDS_CLIENT_LOOKUP.some(k => choixLiv.includes(normalize_(k)));
  const isAgencyLookup = CONFIG.KEYWORDS_AGENCY_LOOKUP.some(k => choixLiv.includes(normalize_(k)));

  if (isJoel) {
    const agencyInfo = fetchAgencyInfo_(ss, openerName);
    const agenceTxt = agencyInfo ? `LIVRAISON AGENCE : ${agencyInfo.address}` : "LIVRAISON AGENCE (Adresse introuvable)";
    blSheet.getRange(BL.TITLE_AGENCE).setValue(agenceTxt).setFontWeight("bold").setFontColor("red");
    const adrInter = get("ADR_INTER");
    fillAddress_(blSheet, BL, adrInter);
    toast_("✅ BL Joel généré");

  } else if (isClientLookup) {
    const clientInfo = fetchClientInfo_(ss, clientName);
    if (clientInfo) {
      blSheet.getRange(BL.ADRESSE).setValue(clientInfo.address);
      blSheet.getRange(BL.TEL).setValue(clientInfo.tel);
      toast_("✅ Adresse CLIENT insérée");
    } else {
      blSheet.getRange(BL.ADRESSE).setValue("⚠️ CLIENT INTROUVABLE : " + clientName);
      toast_("❌ Client introuvable");
    }

  } else if (isAgencyLookup) {
    blSheet.getRange(BL.TITLE_AGENCE).setValue("LIVRAISON EN AGENCE").setFontWeight("bold").setFontColor("red");
    const agencyInfo = fetchAgencyInfo_(ss, openerName);
    if (agencyInfo) {
      blSheet.getRange(BL.ADRESSE).setValue(agencyInfo.address);
      blSheet.getRange(BL.TEL).setValue("Agence RPI");
      toast_("🏢 Adresse AGENCE insérée");
    } else {
      blSheet.getRange(BL.ADRESSE).setValue("⚠️ AGENCE INTROUVABLE pour : " + openerName);
      toast_("❌ Agence introuvable");
    }

  } else {
    const adrInter = get("ADR_INTER");
    fillAddress_(blSheet, BL, adrInter);
    toast_("📍 Adresse MANUELLE insérée");
  }

  blSheet.activate();
  Utilities.sleep(300);
}

function fillAddress_(blSheet, BL, addressRaw) {
  if (addressRaw) {
    const lines = String(addressRaw).split("\n");
    if (lines[0]) blSheet.getRange(BL.CHANTIER).setValue(lines[0]);
    if (lines[1]) blSheet.getRange(BL.ADRESSE).setValue(lines[1]);
    if (lines[2]) blSheet.getRange(BL.TEL).setValue(lines[2]);
  }
}

// === NUMÉROTATION AUTO DIFFUS ===
function handleOrderEdit_(sheet, row, newVal, map, suffix) {
  const cellNum = sheet.getRange(row, map.SAV_NUM);
  const cellDate = sheet.getRange(row, map.DATE_OUV);

  if (!newVal) { cellNum.clearContent(); cellDate.clearContent(); return; }
  if (cellNum.getValue() !== "") return;

  const lock = LockService.getScriptLock();
  if (lock.tryLock(10000)) {
    try {
      SpreadsheetApp.flush();
      if (cellNum.getValue() !== "") return;
      const lastRow = sheet.getLastRow();
      let max = 0;
      if (lastRow > 1) {
        const allIds = sheet.getRange(2, map.SAV_NUM, lastRow - 1, 1).getValues().flat();
        const regex = new RegExp(String(newVal).trim() + suffix + "(\\d+)");
        allIds.forEach(id => {
          const match = String(id).match(regex);
          if (match) max = Math.max(max, parseInt(match[1], 10));
        });
      }
      const prefix = String(newVal).trim() + suffix;
      cellNum.setValue(prefix + (max + 1));
      cellDate.setValue(new Date());
      SpreadsheetApp.flush();
    } catch(err) {
      console.error("Erreur numérotation: " + err);
    } finally {
      lock.releaseLock();
    }
  }
}

// === GESTION MAILS ===
function handleEtatSAV_(sheet, row, newVal, map) {
  const etat = String(newVal).trim();
  const datePrise = sheet.getRange(row, map.DATE_PRISE);
  const dateTrait = sheet.getRange(row, map.DATE_TRAIT);
  if (!datePrise.getValue()) datePrise.setValue(new Date());
  if (CONFIG.STATES_READY.some(s => s.toLowerCase() === etat.toLowerCase())) {
    if (!dateTrait.getValue()) dateTrait.setValue(new Date());
  }
  if (etat.toLowerCase().includes("clôtur")) sheet.getRange(row, map.DATE_CLOT).setValue(new Date());
  sendEmailNotif_(sheet, row, etat, map);
}

function sendEmailNotif_(sheet, row, etat, map) {
  const ouvreur = sheet.getRange(row, map.OUVREUR).getValue();
  const listSheet = sheet.getParent().getSheetByName(CONFIG.SHEET_LISTES);
  if (!listSheet) return;
  const emailMap = getEmailMap_(listSheet);
  const dests = [];
  const ouvreurClean = normalize_(ouvreur).replace(/^sav\s+/i, "").trim();
  if (emailMap[normalize_(ouvreur)]) dests.push(emailMap[normalize_(ouvreur)]);
  else if (emailMap[ouvreurClean]) dests.push(emailMap[ouvreurClean]);
  const etatLower = etat.toLowerCase();
  const needsTransport = etatLower.includes("livraison") || etatLower.includes("enlèvement") || etatLower.includes("enlevement");
  if (needsTransport && emailMap[normalize_(CONFIG.TRANSPORT_NAME)]) {
    dests.push(emailMap[normalize_(CONFIG.TRANSPORT_NAME)]);
  }
  if (dests.length > 0) {
    const num = sheet.getRange(row, map.SAV_NUM).getValue();
    const clt = sheet.getRange(row, map.CLIENT).getValue();
    const chantier = sheet.getRange(row, map.CHANTIER).getValue();
    sendMail_(dests.join(","),
      `RPI SAV [${etat}] : ${num} - ${clt}`,
      `Mise à jour SAV : ${etat}\nDossier : ${num}\nClient : ${clt}\nChantier : ${chantier}`,
      `<h3>Mise à jour SAV : ${etat}</h3><p>Dossier <strong>${num}</strong></p><ul><li>Client: ${clt}</li><li>Chantier: ${chantier}</li></ul>`
    );
    toast_(`📧 Notif envoyée à : ${dests.join(", ")}`);
  }
}

function handleAccountingAlert_(sheet, row, newVal, map, isPromo) {
  const triggers = ["avoir fournisseur en attente", "remise client à déterminer"];
  const action = String(newVal).toLowerCase().trim();
  if (!triggers.includes(action)) return;
  const listSheet = sheet.getParent().getSheetByName(CONFIG.SHEET_LISTES);
  const emailsRange = listSheet.getRange(CONFIG.EMAIL_ZONES[2].range);
  const emails = emailsRange.getValues().flat().filter(e => e && String(e).includes("@"));
  if (emails.length > 0) {
    const num = sheet.getRange(row, map.SAV_NUM).getValue();
    const chantier = sheet.getRange(row, map.CHANTIER).getValue();
    let clt = isPromo ? "Promo (Voir Chantier)" : sheet.getRange(row, map.CLIENT).getValue();
    let supplierHtml = "";
    if (action.includes("avoir fournisseur")) {
      const supplier = sheet.getRange(row, map.FOURNISSEUR).getValue();
      if (supplier) supplierHtml = `<p><strong>Fournisseur :</strong> ${supplier}</p>`;
    }
    sendMail_(emails.join(","),
      `SAV COMPTA : ${num} - ${clt}`,
      `Action requise : ${newVal}\nDossier : ${num}\nClient : ${clt}\nChantier : ${chantier}`,
      `<p>Action requise : <strong>${newVal}</strong></p><p>Dossier ${num}</p><p>Client : ${clt}</p><p>Chantier : ${chantier}</p>${supplierHtml}`
    );
    toast_("💰 Alerte Compta envoyée");
  } else {
    toast_("⚠️ Aucun email compta trouvé dans Listes");
  }
}

// === UTILITAIRES / HELPERS ===
function sendMail_(to, subject, body, htmlBody) {
  try {
    GmailApp.sendEmail(to, subject, body, { htmlBody: htmlBody, name: "RPI Menuiserie", replyTo: CONFIG.ADMIN_EMAIL });
  } catch(e) {
    console.error("Erreur Mail (GmailApp): " + e.message);
    try {
      MailApp.sendEmail({ to: to, subject: subject, body: body, htmlBody: htmlBody, name: "RPI Menuiserie", replyTo: CONFIG.ADMIN_EMAIL });
    } catch(e2) {
      console.error("Erreur Mail (MailApp): " + e2.message);
      toast_("❌ Erreur technique envoi mail");
    }
  }
}

function getEmailMap_(sheet) {
  const map = {};
  if (!sheet) return map;
  CONFIG.EMAIL_ZONES.forEach(zone => {
    if (zone.type === 'accounting') return;
    const range = sheet.getRange(zone.range);
    const vals = range.getValues();
    vals.forEach(row => {
      const name = row[zone.nameIdx];
      const email = row[zone.mailIdx];
      if (name && email && String(email).includes("@")) {
        const n = normalize_(name);
        map[n] = String(email).trim();
        if (n.startsWith("sav")) map[n.replace("sav", "").trim()] = String(email).trim();
      }
    });
  });
  return map;
}

function getHeaderMap_(sheet, configHeaders) {
  const headers = sheet.getRange(1, 1, 1, sheet.getLastColumn()).getValues()[0];
  const map = {};
  const normalize = s => String(s).toLowerCase().replace(/[\n\r]/g, '').replace(/\s+/g, '').normalize("NFD").replace(/[\u0300-\u036f]/g, "");
  for (const [key, searchTitle] of Object.entries(configHeaders)) {
    const target = normalize(searchTitle);
    const index = headers.findIndex(h => normalize(h) === target);
    map[key] = (index === -1) ? -1 : index + 1;
  }
  return map;
}

function fetchClientInfo_(ss, clientName) {
  const sheet = ss.getSheetByName(CONFIG.SHEET_CLIENTS);
  if (!sheet) return null;
  const map = getHeaderMap_(sheet, CONFIG.HEADERS_CLIENTS);
  if (map.NOM < 1) return null;
  const lastRow = sheet.getLastRow();
  const data = sheet.getRange(2, 1, lastRow - 1, sheet.getLastColumn()).getValues();
  const search = normalize_(clientName).replace(/\s+/g, " ");
  for (let i = 0; i < data.length; i++) {
    const row = data[i];
    if (row[map.NOM - 1]) {
      const rowName = normalize_(row[map.NOM - 1]).replace(/\s+/g, " ");
      if (rowName === search || (search.length > 5 && rowName.includes(search))) {
        return { tel: row[map.TEL - 1], address: row[map.ADRESSE - 1] };
      }
    }
  }
  return null;
}

function fetchAgencyInfo_(ss, openerName) {
  const sheet = ss.getSheetByName(CONFIG.SHEET_LISTES);
  if (!sheet) return null;
  const data = sheet.getDataRange().getValues();
  const search = normalize_(openerName).replace(/\s+/g, " ");
  for (let r = 0; r < data.length; r++) {
    const row = data[r];
    const foundIndex = row.findIndex(cell => normalize_(cell).replace(/\s+/g, " ") === search);
    if (foundIndex !== -1) {
      for (let c = 0; c < row.length; c++) {
        const cellVal = String(row[c]);
        const lowerVal = cellVal.toLowerCase();
        if (c !== foundIndex && cellVal.length > 10 && /\d/.test(cellVal) && /rue|avenue|av\.|bd|boulevard|impasse|chemin|route|zi|za/.test(lowerVal)) {
          return { address: cellVal };
        }
      }
      for (let c = 0; c < row.length; c++) {
        const cellVal = String(row[c]);
        if (c !== foundIndex && cellVal.length > 15 && /\d{5}/.test(cellVal) && !/\d{2}\/\d{2}/.test(cellVal)) {
          return { address: cellVal };
        }
      }
    }
  }
  return null;
}

function handlePhotoToggle_(sheet, row, newVal, map) {
  const val = String(newVal).toLowerCase().trim();
  if (!val.includes("televerser") && !val.includes("téléverser")) return;
  if (map.SAV_NUM < 1) return;
  const savNumValue = sheet.getRange(row, map.SAV_NUM).getValue();
  if (!savNumValue || String(savNumValue).trim() === "") {
    SpreadsheetApp.getUi().alert("⚠️ Impossible de créer le dossier Drive : Le N° SAV (Colonne A) est vide.");
    sheet.getRange(row, map.PHOTOS_YN).clearContent();
    return;
  }
  toast_("📂 Création dossier Drive...");
  createDriveFolder_(sheet, row, map.SAV_NUM, map.PHOTOS_YN, CONFIG.FOLDER_PHOTOS_ID, map, null);
}

function handleQuitusUpload_(sheet, row, newVal, map) {
  if (!String(newVal).toLowerCase().includes("téléverser")) return;
  createDriveFolder_(sheet, row, map.SAV_NUM, map.QUITUS, CONFIG.FOLDER_BL_ID, map, "📂 DÉPOSER BL ICI");
}

function createDriveFolder_(sheet, row, colIdSrc, colLinkDest, folderParentId, map, linkText) {
  const cell = sheet.getRange(row, colLinkDest);
  Utilities.sleep(100);
  if (String(cell.getValue()).startsWith("http")) return;
  const name = String(sheet.getRange(row, colIdSrc).getValue()).replace(/[\/]/g, "-");
  let folder = null;
  try {
    const parent = DriveApp.getFolderById(folderParentId);
    folder = parent.getFoldersByName(name).hasNext()
      ? parent.getFoldersByName(name).next()
      : parent.createFolder(name);
  } catch(e) {
    console.error("Erreur Drive: " + e.message);
    toast_("❌ Erreur création Drive");
    return;
  }
  try { folder.setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Permission.EDIT); } catch(e) {}
  if (linkText) {
    cell.setRichTextValue(SpreadsheetApp.newRichTextValue().setText(linkText).setLinkUrl(folder.getUrl()).build());
  } else {
    cell.setFormula(`=HYPERLINK("${folder.getUrl()}"; IMAGE("${CONFIG.LOGO_DRIVE_URL}"))`);
  }
  cell.setHorizontalAlignment("center").setVerticalAlignment("middle");
}

// === AGENDA JOEL — avec lien BL web ===
function handleAgendaEvent_V11_(sheet, row, map) {
  if (!CONFIG.CALENDAR_ID) return;
  const cal = CalendarApp.getCalendarById(CONFIG.CALENDAR_ID);
  const get = (key) => (map[key] && map[key] > 0) ? sheet.getRange(row, map[key]).getValue() : "";
  const numSav = get("SAV_NUM");
  const storedEventId = get("EVENT_ID");
  const dateInter = get("DATE_INTER");
  const heureInter = get("HEURE_INTER");

  if (!dateInter || !heureInter) {
    if (storedEventId) {
      try {
        const ev = cal.getEventById(storedEventId);
        if (ev) ev.deleteEvent();
        sheet.getRange(row, map.EVENT_ID).clearContent();
        toast_("🗑️ RDV supprimé");
      } catch (e) {}
    }
    return;
  }

  let start = new Date(dateInter);
  let h = 0, m = 0;
  try {
    const timeStr = String(heureInter).toLowerCase().replace(/[^0-9:]/g, ":");
    const parts = timeStr.split(":");
    if (parts.length > 0) h = parseInt(parts[0]) || 0;
    if (parts.length > 1) m = parseInt(parts[1]) || 0;
    if (typeof heureInter === 'number' && heureInter < 1) {
      h = Math.floor(heureInter * 24);
      m = Math.round((heureInter * 24 * 60) % 60);
    }
    start.setHours(h, m, 0);
  } catch(e) {}

  let val = parseFloat(String(get("DUREE")).replace(",", ".").replace(/[^\d\.]/g, ""));
  if (!val || isNaN(val)) val = 1;
  let dureeMinutes = (val < 10) ? val * 60 : val;
  if (dureeMinutes < 15) dureeMinutes = 15;
  const end = new Date(start.getTime() + dureeMinutes * 60000);

  const title = `🛠️ ${numSav} - ${get("CLIENT")}`;

  // Lien BL web (injecté dans la description du RDV)
  let blUrl = "";
  try {
    const webAppUrl = ScriptApp.getService().getUrl();
    blUrl = webAppUrl + "?s=" + encodeURIComponent(numSav);
  } catch(e) {}

  const desc = [
    `Chantier: ${get("CHANTIER")}`,
    `Repère: ${get("REPERE")}`,
    `Action: ${get("INTERVENTION")}`,
    "",
    blUrl ? `📋 BON DE LIVRAISON (à signer sur place) :\n${blUrl}` : "",
    "",
    `Lien Sheet: ${sheet.getParent().getUrl()}`
  ].filter(l => l !== undefined).join("\n");

  const loc = get("ADR_INTER") || get("CHANTIER");

  const conflicts = cal.getEvents(start, end).filter(ev =>
    !ev.isAllDayEvent() &&
    (!storedEventId || ev.getId() !== storedEventId) &&
    !ev.getTitle().includes(numSav)
  );
  if (conflicts.length > 0) {
    SpreadsheetApp.getUi().alert(`⛔ CRÉNEAU OCCUPÉ !\nPar : ${conflicts[0].getTitle()}`);
    return;
  }

  try {
    let ev = storedEventId ? cal.getEventById(storedEventId) : null;
    if (ev) {
      ev.setTime(start, end);
      ev.setLocation(loc);
      ev.setDescription(desc);
      ev.setTitle(title);
      toast_("🔄 RDV mis à jour");
    } else {
      ev = cal.createEvent(title, start, end, { location: loc, description: desc });
      sheet.getRange(row, map.EVENT_ID).setValue(ev.getId());
      toast_("📅 RDV Créé");
    }
  } catch(e) {
    toast_("❌ Erreur Agenda");
  }
}

function handleChoixLivraison_(sheet, row, newVal, map) {
  const triggers = CONFIG.CHOICES_REDIRECT.map(s => normalize_(s));
  if (triggers.includes(normalize_(newVal))) {
    sheet.getRange(row, map.ADR_INTER).activate();
    toast_("📍 Merci de renseigner l'adresse d'intervention");
  }
}

function toast_(msg, title="SAV System") { SpreadsheetApp.getActive().toast(msg, title, 5); }
function normalize_(str) { return String(str || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().trim(); }
function getColLetter(colIdx) {
  let temp, letter = '';
  while (colIdx > 0) { temp = (colIdx - 1) % 26; letter = String.fromCharCode(temp + 65) + letter; colIdx = (colIdx - temp - 1) / 26; }
  return letter;
}

function initSystem() {
  getHeaderMap_(SpreadsheetApp.getActiveSpreadsheet().getSheetByName(CONFIG.SHEET_SAV), CONFIG.HEADERS_DIFFUS);
  toast_("✅ OK");
}
function manualAgendaSync() {
  handleAgendaEvent_V11_(
    SpreadsheetApp.getActiveSheet(),
    SpreadsheetApp.getActiveSheet().getActiveRange().getRow(),
    getHeaderMap_(SpreadsheetApp.getActiveSheet(), CONFIG.HEADERS_DIFFUS)
  );
}
function regenerateCurrentBL() {
  const sheet = SpreadsheetApp.getActiveSheet();
  if (sheet.getName() !== CONFIG.SHEET_SAV) { toast_("❌ À utiliser sur l'onglet SAV uniquement"); return; }
  const row = sheet.getActiveRange().getRow();
  const map = getHeaderMap_(sheet, CONFIG.HEADERS_DIFFUS);
  const isBLActive = sheet.getRange(row, map.EDITION_BL).getValue();
  if (String(isBLActive).toLowerCase() !== 'true') { toast_("⚠️ Cochez d'abord la case 'Edition BL'"); return; }
  try { handleEditionBL_(sheet, row, "true", map); } catch(e) { toast_("❌ Erreur : " + e.message); }
}
function manualDriveOpen() {
  const sheet = SpreadsheetApp.getActiveSheet();
  const map = getHeaderMap_(sheet, sheet.getName() === CONFIG.SHEET_PROMO ? CONFIG.HEADERS_PROMO : CONFIG.HEADERS_DIFFUS);
  const url = sheet.getRange(sheet.getActiveRange().getRow(), map.PHOTOS_YN).getValue();
  if (String(url).startsWith("http")) {
    SpreadsheetApp.getUi().showModalDialog(
      HtmlService.createHtmlOutput(`<script>window.open('${url}');google.script.host.close();</script>`).setHeight(50),
      "Ouverture..."
    );
  }
}

function setupPromoFormatting() { setupGenericFormatting_(CONFIG.SHEET_PROMO, CONFIG.HEADERS_PROMO, 'ARC', 'DATE_RECEP'); }
function setupConditionalFormatting() { setupGenericFormatting_(CONFIG.SHEET_SAV, CONFIG.HEADERS_DIFFUS, 'DATE_ARC', 'DATE_RECEP'); }
function setupGenericFormatting_(sheetName, headerConfig, keyDateArc, keyDateRecep) {
  const sheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(sheetName);
  if (!sheet) { toast_("❌ Onglet " + sheetName + " introuvable"); return; }
  const map = getHeaderMap_(sheet, headerConfig);
  const colIdxS = map[keyDateArc];
  let colIdxT = map[keyDateRecep];
  if (colIdxT < 1) colIdxT = colIdxS + 1;
  if (colIdxS < 1) { toast_("⚠️ Colonne Date ARC introuvable."); return; }
  const colS = getColLetter(colIdxS);
  const formula = `=AND($${colS}2 < TODAY(); $${colS}2 <> ""; $${getColLetter(colIdxT)}2 = "")`;
  const range = sheet.getRange(2, 1, sheet.getMaxRows() - 1, sheet.getMaxColumns());
  const newRule = SpreadsheetApp.newConditionalFormatRule()
    .whenFormulaSatisfied(formula)
    .setBackground("#FFAB91")
    .setFontColor("#BF360C")
    .setRanges([range])
    .build();
  const rules = sheet.getConditionalFormatRules();
  const cleanRules = rules.filter(r => {
    const boolCrit = r.getBooleanCondition();
    return !boolCrit || String(boolCrit.getCriteriaValues()[0]) !== String(formula);
  });
  cleanRules.splice(0, 0, newRule);
  sheet.setConditionalFormatRules(cleanRules);
  toast_(`🎨 Alerte Retard ${sheetName} activée`);
}

function TEST_ACCES_EXTERNE() {
  const id = CONFIG.SOURCE_EXTERNE.ID_FICHIER;
  try {
    const extSS = SpreadsheetApp.openById(id);
    SpreadsheetApp.getUi().alert("✅ SUCCÈS : Connexion établie avec le fichier externe : " + extSS.getName());
  } catch(e) {
    SpreadsheetApp.getUi().alert("❌ ÉCHEC : " + e.message + "\n\nVérifiez que l'ID est bon et que vous avez les droits d'accès.");
  }
}

/****************************************************************
 * 5. WEB APP — BL SIGNABLE EN LIGNE
 ****************************************************************/

/**
 * doGet — Sert la page web BL
 * URL d'accès : [URL_WEB_APP]?s=25001-SAV3
 */
function doGet(e) {
  try {
    const savNum = (e && e.parameter && e.parameter.s) ? decodeURIComponent(e.parameter.s) : '';

    const template = HtmlService.createTemplateFromFile('BL_WEB');

    template.logoBase64   = getLogoBase64_SAV();
    template.savNum       = '';
    template.client       = '';
    template.chantier     = '';
    template.cmdHercule   = '';
    template.dateLiv      = '';
    template.repere       = '';
    template.adresse      = '';
    template.tel          = '';
    template.fournitures  = '';
    template.intervention = '';

    if (savNum) {
      const blData = getSAVDataForBL_(savNum);
      if (blData) {
        const clean = (v) => String(v || '').replace(/^"+|"+$/g, '').trim();
        template.savNum       = clean(blData.savNum) || savNum;
        template.client       = clean(blData.client);
        template.chantier     = clean(blData.chantier);
        template.cmdHercule   = clean(blData.cmdHercule);
        template.dateLiv      = clean(blData.dateLiv);
        template.repere       = clean(blData.repere);
        template.adresse      = clean(blData.adresse);
        template.tel          = clean(blData.tel);
        template.fournitures  = clean(blData.fournitures);
        template.intervention = clean(blData.intervention);
      } else {
        template.savNum = savNum;
      }
    }

    return template.evaluate()
      .setTitle('Bon de Livraison — RPI Menuiserie')
      .setXFrameOptionsMode(HtmlService.XFrameOptionsMode.ALLOWALL);

  } catch (err) {
    Logger.log('❌ Erreur doGet BL : ' + err.message);
    return HtmlService.createHtmlOutput('<h2>Erreur</h2><p>' + err.message + '</p>');
  }
}

/**
 * getSAVDataForBL_ — Lit les données de la ligne SAV pour pré-remplir le BL
 */
function getSAVDataForBL_(savNum) {
  try {
    const ss    = SpreadsheetApp.getActiveSpreadsheet();
    const sheet = ss.getSheetByName(CONFIG.SHEET_SAV);
    if (!sheet) return null;

    const map  = getHeaderMap_(sheet, CONFIG.HEADERS_DIFFUS);
    const data = sheet.getDataRange().getValues();

    for (let i = 1; i < data.length; i++) {
      const rowSavNum = String(data[i][map.SAV_NUM - 1] || '').trim();
      if (rowSavNum === savNum.trim()) {
        const get = (key) => (map[key] && map[key] > 0) ? String(data[i][map[key] - 1] || '').trim() : '';

        // Date livraison formatée
        let dateLivRaw = data[i][map.DATE_LIV - 1];
        if (dateLivRaw instanceof Date) {
          try { dateLivRaw = Utilities.formatDate(dateLivRaw, Session.getScriptTimeZone(), 'dd/MM/yyyy'); } catch(e) {}
        } else {
          dateLivRaw = String(dateLivRaw || '');
        }

        // Téléphone : 3ème ligne de ADR_INTER, sinon Liste Clients
        const adrRaw = get('ADR_INTER');
        let tel = '';
        if (adrRaw) {
          const lines = adrRaw.split('\n');
          if (lines.length >= 3) tel = lines[2].trim()
            .replace(/^TEL\s*/i, '')
            .replace(/,/g, '.');
        }
        if (!tel) {
          const clientInfo = fetchClientInfo_(ss, get('CLIENT'));
          if (clientInfo) tel = String(clientInfo.tel || '');
        }

        return {
          savNum:       rowSavNum,
          client:       get('CLIENT'),
          chantier:     get('CHANTIER'),
          cmdHercule:   get('CMD_HERCULE'),
          dateLiv:      dateLivRaw,
          repere:       get('REPERE'),
          adresse:      adrRaw,
          tel:          tel,
          fournitures:  get('FOURNITURES'),
          intervention: get('INTERVENTION')
        };
      }
    }
    return null;
  } catch (err) {
    Logger.log('❌ getSAVDataForBL_ : ' + err.message);
    return null;
  }
}

/**
 * saveBLToGoogleDrive — Appelé depuis le navigateur (Joël) après double signature
 * Sauvegarde le PDF sur Drive et envoie un email à Cyril
 */
function saveBLToGoogleDrive(savNum, blHtml, nomClientSig, observations, savCloture) {
  try {
    Logger.log('💾 Sauvegarde BL signé pour ' + savNum);
    if (!savNum || !blHtml) throw new Error('N° SAV ou HTML manquant');

    // Nettoyage du HTML (supprime scripts et boutons)
    const cleanHtml = blHtml
      .replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, '')
      .replace(/<button[^>]*>.*?<\/button>/gi, '');

    // Conversion en PDF
    const pdfBlob = Utilities.newBlob(cleanHtml, 'text/html', savNum + '.html')
      .getAs('application/pdf');
    pdfBlob.setName(savNum + '_BL_SIGNE.pdf');

    // Dossier Drive du SAV (crée si inexistant)
    const parentFolder = DriveApp.getFolderById(CONFIG.FOLDER_BL_ID);
    let savFolder;
    const existing = parentFolder.getFoldersByName(savNum);
    savFolder = existing.hasNext() ? existing.next() : parentFolder.createFolder(savNum);

    // Supprime l'ancien BL signé s'il existe
    const oldFiles = savFolder.getFilesByName(savNum + '_BL_SIGNE.pdf');
    while (oldFiles.hasNext()) { oldFiles.next().setTrashed(true); }

    // Sauvegarde du PDF
    const pdfFile = savFolder.createFile(pdfBlob);
    Logger.log('✅ PDF BL créé : ' + pdfFile.getUrl());

    // Met à jour le lien dans la colonne QUITUS du sheet
    updateBLLinkInSheet_(savNum, pdfFile.getUrl());

    // Si SAV clôturé, met à jour la date de clôture dans le sheet
    if (savCloture) {
      updateSAVCloture_(savNum);
    }

    // Email à Cyril avec le PDF en PJ
    const pdfBlobEmail = Utilities.newBlob(cleanHtml, 'text/html', savNum + '.html')
      .getAs('application/pdf');
    pdfBlobEmail.setName(savNum + '_BL_SIGNE.pdf');
    envoyerBLAdmin_(savNum, nomClientSig, observations, pdfFile, pdfBlobEmail);

    return { success: true, url: pdfFile.getUrl() };

  } catch (err) {
    Logger.log('❌ saveBLToGoogleDrive : ' + err.message);
    return { success: false, error: err.message };
  }
}

/**
 * updateBLLinkInSheet_ — Met à jour la colonne QUITUS avec le lien Drive du BL signé
 */
function updateBLLinkInSheet_(savNum, pdfUrl) {
  try {
    const ss    = SpreadsheetApp.getActiveSpreadsheet();
    const sheet = ss.getSheetByName(CONFIG.SHEET_SAV);
    if (!sheet) return;
    const map  = getHeaderMap_(sheet, CONFIG.HEADERS_DIFFUS);
    const data = sheet.getDataRange().getValues();
    for (let i = 1; i < data.length; i++) {
      if (String(data[i][map.SAV_NUM - 1] || '').trim() === savNum.trim()) {
        sheet.getRange(i + 1, map.QUITUS).setRichTextValue(
          SpreadsheetApp.newRichTextValue()
            .setText('📄 BL Signé')
            .setLinkUrl(pdfUrl)
            .build()
        );
        Logger.log('✅ Lien BL mis à jour ligne ' + (i + 1));
        return;
      }
    }
  } catch (err) {
    Logger.log('❌ updateBLLinkInSheet_ : ' + err.message);
  }
}

/**
 * updateSAVCloture_ — Met à jour la date de clôture si "SAV Clôturé" coché sur le BL
 */
function updateSAVCloture_(savNum) {
  try {
    const ss    = SpreadsheetApp.getActiveSpreadsheet();
    const sheet = ss.getSheetByName(CONFIG.SHEET_SAV);
    if (!sheet) return;
    const map  = getHeaderMap_(sheet, CONFIG.HEADERS_DIFFUS);
    const data = sheet.getDataRange().getValues();
    for (let i = 1; i < data.length; i++) {
      if (String(data[i][map.SAV_NUM - 1] || '').trim() === savNum.trim()) {
        if (map.DATE_CLOT > 0 && !data[i][map.DATE_CLOT - 1]) {
          sheet.getRange(i + 1, map.DATE_CLOT).setValue(new Date());
          Logger.log('✅ Date clôture mise à jour pour ' + savNum);
        }
        return;
      }
    }
  } catch (err) {
    Logger.log('❌ updateSAVCloture_ : ' + err.message);
  }
}

/**
 * envoyerBLAdmin_ — Envoie le BL signé à Cyril par email avec le PDF en pièce jointe
 */
function envoyerBLAdmin_(savNum, nomClientSig, observations, pdfFile, pdfBlob) {
  try {
    const blData = getSAVDataForBL_(savNum) || {};
    const dateSignature = Utilities.formatDate(new Date(), Session.getScriptTimeZone(), 'dd/MM/yyyy à HH:mm');

    const htmlEmail = `<!DOCTYPE html>
<html lang="fr">
<head><meta charset="utf-8">
<style>
  body{font-family:'Segoe UI',Arial,sans-serif;background:#f4f4f4;padding:20px;margin:0;}
  .container{max-width:580px;margin:0 auto;background:#fff;border-radius:6px;overflow:hidden;box-shadow:0 2px 12px rgba(0,0,0,.1);}
  .top{background:#0f0f0f;padding:26px 32px;border-bottom:3px solid #c8a96e;display:flex;justify-content:space-between;align-items:center;}
  .top h1{color:#fff;font-size:17px;margin:0;}
  .top span{color:#c8a96e;font-size:20px;font-weight:700;}
  .body{padding:28px 32px;}
  .badge{display:inline-block;background:#27ae60;color:#fff;padding:6px 18px;border-radius:30px;font-size:13px;font-weight:600;margin-bottom:18px;}
  .info-row{display:flex;padding:8px 0;border-bottom:1px solid #f0f0f0;font-size:13px;}
  .info-key{width:160px;color:#888;font-weight:500;flex-shrink:0;}
  .info-val{color:#111;font-weight:500;}
  .obs-box{background:#fef9f0;border-left:3px solid #c8a96e;padding:10px 14px;margin-top:14px;font-size:13px;color:#555;}
  .drive-btn{display:inline-block;margin-top:18px;background:#0f0f0f;color:#fff!important;padding:10px 24px;text-decoration:none;border-radius:4px;font-size:13px;font-weight:600;}
  .footer{background:#0f0f0f;color:#666;text-align:center;padding:14px;font-size:11px;}
</style>
</head>
<body>
<div class="container">
  <div class="top"><h1>✅ BL Signé reçu</h1><span>${savNum}</span></div>
  <div class="body">
    <div class="badge">Bon de Livraison validé — double signature</div>
    <div class="info-row"><span class="info-key">N° SAV</span><span class="info-val">${savNum}</span></div>
    <div class="info-row"><span class="info-key">Client</span><span class="info-val">${blData.client || '—'}</span></div>
    <div class="info-row"><span class="info-key">Chantier</span><span class="info-val">${blData.chantier || '—'}</span></div>
    <div class="info-row"><span class="info-key">Commande Hercule</span><span class="info-val">${blData.cmdHercule || '—'}</span></div>
    <div class="info-row"><span class="info-key">Technicien</span><span class="info-val">Joël Pouvereau</span></div>
    <div class="info-row"><span class="info-key">Signataire client</span><span class="info-val">${nomClientSig || '(non renseigné)'}</span></div>
    <div class="info-row"><span class="info-key">Date signature</span><span class="info-val">${dateSignature}</span></div>
    ${observations ? `<div class="obs-box"><strong>Observations / Réserves :</strong><br>${observations}</div>` : ''}
    <a href="${pdfFile.getUrl()}" class="drive-btn">📄 Voir le BL sur Drive</a>
  </div>
  <div class="footer">RPI Menuiserie — Service SAV — Document généré automatiquement</div>
</div>
</body>
</html>`;

    GmailApp.sendEmail(
      CONFIG.ADMIN_EMAIL,
      `✅ BL Signé — ${savNum} — ${blData.client || ''}`,
      `BL signé reçu pour le dossier ${savNum}.\nClient : ${blData.client || '—'}\nChantier : ${blData.chantier || '—'}\nSignataire : ${nomClientSig || '—'}\n${observations ? 'Observations : ' + observations : ''}\n\nDrive : ${pdfFile.getUrl()}`,
      {
        htmlBody:    htmlEmail,
        attachments: [pdfBlob],
        name:        'RPI Menuiserie — SAV',
        replyTo:     CONFIG.ADMIN_EMAIL
      }
    );

    Logger.log('✅ Email BL envoyé à ' + CONFIG.ADMIN_EMAIL);

  } catch (err) {
    Logger.log('❌ envoyerBLAdmin_ : ' + err.message);
    // On ne bloque pas la sauvegarde Drive si l'email échoue
  }
}

/**
 * getLogoBase64_SAV — Charge le logo RPI en base64 pour la web app
 */
function getLogoBase64_SAV() {
  try {
    const file = DriveApp.getFileById("1ciXBuV39Fui1jefSbiWaBt8emP60zFMr");
    const blob = file.getBlob();
    return "data:image/png;base64," + Utilities.base64Encode(blob.getBytes());
  } catch(e) {
    Logger.log("Logo error: " + e.message);
    return "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNkYAAAAAYAAjCB0C8AAAAASUVORK5CYII=";
  }
}

/**
 * ouvrirBLWeb — Ouvre le BL web depuis le menu ou un bouton sur la ligne active
 * Utile pour Joël avant de partir en intervention
 */
function ouvrirBLWeb() {
  const sheet = SpreadsheetApp.getActiveSheet();
  if (sheet.getName() !== CONFIG.SHEET_SAV) {
    toast_("❌ À utiliser sur l'onglet 'SAV diffus' uniquement");
    return;
  }
  const row = sheet.getActiveRange().getRow();
  if (row < 2) { toast_("❌ Sélectionnez une ligne SAV"); return; }
  const map    = getHeaderMap_(sheet, CONFIG.HEADERS_DIFFUS);
  const savNum = sheet.getRange(row, map.SAV_NUM).getValue();
  if (!savNum) { toast_("❌ Pas de N° SAV sur cette ligne"); return; }

  try {
    const webAppUrl = ScriptApp.getService().getUrl();
    const blUrl = webAppUrl + "?s=" + encodeURIComponent(String(savNum));
    SpreadsheetApp.getUi().showModalDialog(
      HtmlService.createHtmlOutput(
        `<p style="font-family:sans-serif;padding:10px;">Lien BL pour <strong>${savNum}</strong> :</p>
         <p style="padding:0 10px;"><a href="${blUrl}" target="_blank" style="color:#1a73e8;">${blUrl}</a></p>
         <script>window.open('${blUrl}','_blank');google.script.host.close();</script>`
      ).setHeight(80),
      "Ouverture du BL Web..."
    );
  } catch(e) {
    SpreadsheetApp.getUi().alert("❌ Déployez d'abord le script comme Web App.");
  }
}