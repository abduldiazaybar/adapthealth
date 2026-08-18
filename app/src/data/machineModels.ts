export interface MachineModelDef {
  id: string;
  manufacturer: string;
  family: string;
  generation: string;
  warehouseGeneration?: string;
  model: string;
  therapyClass: string;
  exteriorGroup: string;
  refs: string[];
  gtins: string[];
  aliases: string[];
  referenceImage?: string;
}

export const PAP_MODELS: MachineModelDef[] = [
  // ============================================================
  // RESMED — AIRSENSE 10
  // ============================================================
  {
    id: "resmed-airsense10-cpap",
    manufacturer: "ResMed",
    family: "AirSense",
    generation: "10",
    warehouseGeneration: "S10",
    model: "AirSense 10 CPAP",
    therapyClass: "CPAP",
    exteriorGroup: "ResMed AirSense 10",
    refs: ["37203", "37204"],
    gtins: [],
    aliases: ["AirSense 10 CPAP", "Airsense 10 CPAP", "S10 CPAP"],
    referenceImage: "/airsense-10-autoset-and-cpap-and-elite.jpg"
  },
  {
    id: "resmed-airsense10-elite",
    manufacturer: "ResMed",
    family: "AirSense",
    generation: "10",
    warehouseGeneration: "S10",
    model: "AirSense 10 Elite",
    therapyClass: "CPAP",
    exteriorGroup: "ResMed AirSense 10",
    refs: ["37205", "37206"],
    gtins: [],
    aliases: ["AirSense 10 Elite", "S10 Elite"],
    referenceImage: "/airsense-10-autoset-and-cpap-and-elite.jpg"
  },
  {
    id: "resmed-airsense10-autoset",
    manufacturer: "ResMed",
    family: "AirSense",
    generation: "10",
    warehouseGeneration: "S10",
    model: "AirSense 10 AutoSet",
    therapyClass: "APAP",
    exteriorGroup: "ResMed AirSense 10",
    refs: ["37160", "37207", "37208"],
    gtins: ["00619498371600"],
    aliases: ["AirSense 10 AutoSet", "A10 AutoSet", "S10 AutoSet"],
    referenceImage: "/airsense-10-autoset-and-cpap-and-elite.jpg"
  },
  {
    id: "resmed-airsense10-autoset-for-her",
    manufacturer: "ResMed",
    family: "AirSense",
    generation: "10",
    warehouseGeneration: "S10",
    model: "AirSense 10 AutoSet for Her",
    therapyClass: "APAP",
    exteriorGroup: "ResMed AirSense 10",
    refs: ["37209", "37210"],
    gtins: [],
    aliases: ["AirSense 10 AutoSet for Her", "AutoSet for Her"],
    referenceImage: "/airsense-10-autoset-and-cpap-and-elite.jpg"
  },

  // ============================================================
  // RESMED — AIRCURVE 10
  // ============================================================
  {
    id: "resmed-aircurve10-vauto",
    manufacturer: "ResMed",
    family: "AirCurve",
    generation: "10",
    warehouseGeneration: "S10",
    model: "AirCurve 10 VAuto",
    therapyClass: "BILEVEL",
    exteriorGroup: "ResMed AirCurve 10",
    refs: ["37211", "37212"],
    gtins: [],
    aliases: ["AirCurve 10 VAuto", "S10 VAuto", "VAuto"],
    referenceImage: "/aircurve-10-st-and-s.jpeg"
  },
  {
    id: "resmed-aircurve10-s",
    manufacturer: "ResMed",
    family: "AirCurve",
    generation: "10",
    warehouseGeneration: "S10",
    model: "AirCurve 10 S",
    therapyClass: "BILEVEL",
    exteriorGroup: "ResMed AirCurve 10",
    refs: ["37213", "37214"],
    gtins: [],
    aliases: ["AirCurve 10 S", "S10 S"],
    referenceImage: "/aircurve-10-st-and-s.jpeg"
  },
  {
    id: "resmed-aircurve10-asv",
    manufacturer: "ResMed",
    family: "AirCurve",
    generation: "10",
    warehouseGeneration: "S10",
    model: "AirCurve 10 ASV",
    therapyClass: "ASV",
    exteriorGroup: "ResMed AirCurve 10",
    refs: ["37215", "37216"],
    gtins: [],
    aliases: ["AirCurve 10 ASV", "S10 ASV"],
    referenceImage: "/aircurve-10-st-a.jpg"
  },
  {
    id: "resmed-aircurve10-st",
    manufacturer: "ResMed",
    family: "AirCurve",
    generation: "10",
    warehouseGeneration: "S10",
    model: "AirCurve 10 ST",
    therapyClass: "BILEVEL_ST",
    exteriorGroup: "ResMed AirCurve 10",
    refs: ["37306", "37307"],
    gtins: [],
    aliases: ["AirCurve 10 ST", "S10 ST"],
    referenceImage: "/aircurve-10-st-a.jpg"
  },
  {
    id: "resmed-aircurve10-sta",
    manufacturer: "ResMed",
    family: "AirCurve",
    generation: "10",
    warehouseGeneration: "S10",
    model: "AirCurve 10 ST-A",
    therapyClass: "NIV",
    exteriorGroup: "ResMed AirCurve 10",
    refs: ["28210", "28211", "28219"],
    gtins: [],
    aliases: ["AirCurve 10 ST-A", "AirCurve 10 STA", "S10 ST-A", "ST-A"],
    referenceImage: "/aircurve-10-st-a.jpg"
  },

  // ============================================================
  // RESMED — AIRSENSE 11
  // ============================================================
  {
    id: "resmed-airsense11-autoset",
    manufacturer: "ResMed",
    family: "AirSense",
    generation: "11",
    warehouseGeneration: "S11",
    model: "AirSense 11 AutoSet",
    therapyClass: "APAP",
    exteriorGroup: "ResMed AirSense 11",
    refs: ["39000", "39001"],
    gtins: ["00619498395170"],
    aliases: ["AirSense 11 AutoSet", "S11 AutoSet"],
    referenceImage: "/resmed-airsense-11.jpg"
  },
  {
    id: "resmed-airsense11-cpap",
    manufacturer: "ResMed",
    family: "AirSense",
    generation: "11",
    warehouseGeneration: "S11",
    model: "AirSense 11 CPAP",
    therapyClass: "CPAP",
    exteriorGroup: "ResMed AirSense 11",
    refs: ["39002", "39003"],
    gtins: [],
    aliases: ["AirSense 11 CPAP", "S11 CPAP"],
    referenceImage: "/resmed-airsense-11.jpg"
  },
  {
    id: "resmed-airsense11-elite",
    manufacturer: "ResMed",
    family: "AirSense",
    generation: "11",
    warehouseGeneration: "S11",
    model: "AirSense 11 Elite",
    therapyClass: "CPAP",
    exteriorGroup: "ResMed AirSense 11",
    refs: ["39004", "39005"],
    gtins: [],
    aliases: ["AirSense 11 Elite", "S11 Elite"],
    referenceImage: "/resmed-airsense-11.jpg"
  },

  // ============================================================
  // RESMED — AIRCURVE 11
  // ============================================================
  {
    id: "resmed-aircurve11-vauto",
    manufacturer: "ResMed",
    family: "AirCurve",
    generation: "11",
    warehouseGeneration: "S11",
    model: "AirCurve 11 VAuto",
    therapyClass: "BILEVEL",
    exteriorGroup: "ResMed AirCurve 11",
    refs: ["39018", "39019"],
    gtins: [],
    aliases: ["AirCurve 11 VAuto", "S11 VAuto"],
    referenceImage: "/aircurve-11-vauto-and-asv.jpg"
  },
  {
    id: "resmed-aircurve11-asv",
    manufacturer: "ResMed",
    family: "AirCurve",
    generation: "11",
    warehouseGeneration: "S11",
    model: "AirCurve 11 ASV",
    therapyClass: "ASV",
    exteriorGroup: "ResMed AirCurve 11",
    refs: [],
    gtins: [],
    aliases: ["AirCurve 11 ASV", "S11 ASV"],
    referenceImage: "/aircurve-11-vauto-and-asv.jpg"
  },
  {
    id: "resmed-aircurve11-st",
    manufacturer: "ResMed",
    family: "AirCurve",
    generation: "11",
    warehouseGeneration: "S11",
    model: "AirCurve 11 ST",
    therapyClass: "BILEVEL_ST",
    exteriorGroup: "ResMed AirCurve 11",
    refs: [],
    gtins: [],
    aliases: ["AirCurve 11 ST", "S11 ST"],
    referenceImage: "/aircurve-11-st-and-st-a.png"
  },
  {
    id: "resmed-aircurve11-sta",
    manufacturer: "ResMed",
    family: "AirCurve",
    generation: "11",
    warehouseGeneration: "S11",
    model: "AirCurve 11 ST-A",
    therapyClass: "NIV",
    exteriorGroup: "ResMed AirCurve 11",
    refs: [],
    gtins: [],
    aliases: ["AirCurve 11 ST-A", "AirCurve 11 STA", "S11 ST-A"],
    referenceImage: "/aircurve-11-st-and-st-a.png"
  },

  // ============================================================
  // REACT HEALTH — LUNA G3
  // ============================================================
  {
    id: "react-lunag3-cpap",
    manufacturer: "React Health",
    family: "Luna G3",
    generation: "G3",
    model: "Luna G3 CPAP",
    therapyClass: "CPAP",
    exteriorGroup: "Luna G3 Black",
    refs: ["LG3500", "LG3500W"],
    gtins: [],
    aliases: ["Luna G3 CPAP", "G3 CPAP", "LG3500"],
    referenceImage: "/luna-g3-cpap-apap.png"
  },
  {
    id: "react-lunag3-apap",
    manufacturer: "React Health",
    family: "Luna G3",
    generation: "G3",
    model: "Luna G3 APAP",
    therapyClass: "APAP",
    exteriorGroup: "Luna G3 Black",
    refs: ["LG3600", "LG36001", "LG36002", "LG3600W"],
    gtins: [],
    aliases: ["Luna G3 APAP", "Luna G3 Auto CPAP", "G3 APAP", "LG3600"],
    referenceImage: "/luna-g3-cpap-apap.png"
  },
  {
    id: "react-lunag3-bilevel25a",
    manufacturer: "React Health",
    family: "Luna G3",
    generation: "G3",
    model: "Luna G3 Bilevel 25A",
    therapyClass: "BILEVEL",
    exteriorGroup: "Luna G3 Ivory",
    refs: ["LG3700", "LG37001", "LG3700W"],
    gtins: [],
    aliases: ["Luna G3 Bilevel 25A", "Luna G3 BPAP 25A", "LG3700"],
    referenceImage: "/luna-g3-bpap.jpg"
  },
  {
    id: "react-lunag3-st30vt",
    manufacturer: "React Health",
    family: "Luna G3",
    generation: "G3",
    model: "Luna G3 Bilevel ST 30Vt",
    therapyClass: "BILEVEL_ST",
    exteriorGroup: "Luna G3 Ivory",
    refs: ["LG3800", "LG38001", "LG3800W"],
    gtins: [],
    aliases: ["Luna G3 Bilevel ST 30Vt", "Luna G3 BPAP 30VT", "Luna G3 S/T 30Vt", "LG3800"],
    referenceImage: "/luna-g3-bpap.jpg"
  }
];

// ============================================================
// INDEXES
// ============================================================

const normalize = (value: string | undefined | null) =>
  String(value ?? "")
    .trim()
    .toUpperCase()
    .replace(/[\s\-_.]/g, "");

export const MODEL_BY_REF = new Map<string, MachineModelDef>();
export const MODEL_BY_GTIN = new Map<string, MachineModelDef>();

for (const model of PAP_MODELS) {
  for (const ref of model.refs) {
    MODEL_BY_REF.set(normalize(ref), model);
  }

  for (const gtin of model.gtins) {
    MODEL_BY_GTIN.set(String(gtin).replace(/\D/g, ""), model);
  }
}

// ============================================================
// GS1 / UDI PARSER
// ============================================================
export interface ParsedGS1 {
  gtin: string | null;
  manufactureDateYYMMDD: string | null;
  serialNumber: string | null;
}

export function parseGS1(text: string | null | undefined): ParsedGS1 {
  const raw = String(text ?? "").trim();

  const result: ParsedGS1 = {
    gtin: null,
    manufactureDateYYMMDD: null,
    serialNumber: null
  };

  const gtin =
    raw.match(/\(01\)\s*(\d{14})/i) ||
    raw.match(/01(\d{14})/);

  if (gtin) result.gtin = gtin[1];

  const date = raw.match(/\(11\)\s*(\d{6})/i);
  if (date) result.manufactureDateYYMMDD = date[1];

  const serial = raw.match(/\(21\)\s*([A-Za-z0-9]+)/i);
  if (serial) result.serialNumber = serial[1];

  return result;
}

// ============================================================
// EXACT LOOKUP
// ============================================================

export interface LookupResult {
  status: 'EMPTY' | 'EXACT' | 'UNKNOWN_GTIN' | 'UNKNOWN';
  matchType?: 'GTIN' | 'REF' | 'REF_IN_TEXT';
  model: MachineModelDef | null;
  gtin?: string | null;
  serialNumber?: string | null;
  manufactureDateYYMMDD?: string | null;
  ref?: string;
  raw?: string;
}

export function lookupPapMachine(scan: string | null | undefined): LookupResult {
  const original = String(scan ?? "").trim();

  if (!original) {
    return {
      status: "EMPTY",
      model: null
    };
  }

  // ---------- GS1 / UDI ----------
  const gs1 = parseGS1(original);

  if (gs1.gtin) {
    const model = MODEL_BY_GTIN.get(gs1.gtin);

    if (model) {
      return {
        status: "EXACT",
        matchType: "GTIN",
        model,
        gtin: gs1.gtin,
        serialNumber: gs1.serialNumber,
        manufactureDateYYMMDD: gs1.manufactureDateYYMMDD
      };
    }

    return {
      status: "UNKNOWN_GTIN",
      matchType: "GTIN",
      gtin: gs1.gtin,
      serialNumber: gs1.serialNumber,
      manufactureDateYYMMDD: gs1.manufactureDateYYMMDD,
      model: null
    };
  }

  // ---------- REF / SKU ----------
  const candidate = normalize(original);

  if (MODEL_BY_REF.has(candidate)) {
    return {
      status: "EXACT",
      matchType: "REF",
      ref: original,
      model: MODEL_BY_REF.get(candidate)!
    };
  }

  /*
    Search a larger OCR/barcode text result for any known REF.
    Use longest codes first so that shorter values do not accidentally
    match inside longer values.
  */
  const knownRefs = [...MODEL_BY_REF.keys()].sort((a, b) => b.length - a.length);

  for (const ref of knownRefs) {
    if (candidate.includes(ref)) {
      return {
        status: "EXACT",
        matchType: "REF_IN_TEXT",
        ref,
        model: MODEL_BY_REF.get(ref)!
      };
    }
  }

  return {
    status: "UNKNOWN",
    model: null,
    raw: original
  };
}

// ============================================================
// SAFETY / RELIABILITY RULE
// ============================================================

export function canClaimExactModel(result: LookupResult | undefined | null) {
  return result?.status === "EXACT" &&
    (
      result.matchType === "REF" ||
      result.matchType === "REF_IN_TEXT" ||
      result.matchType === "GTIN"
    );
}
