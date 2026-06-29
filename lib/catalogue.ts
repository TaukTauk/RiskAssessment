// Asset / Threat / Vulnerability catalogue adapted from ISO/IEC 27005:2018,
// Annexes B (asset identification), C (typical threats), and D (vulnerability
// examples paired with the threats that exploit them).
//
// This is guidance, transcribed and organized for this tool — not a verbatim
// reproduction of the full standard. Per-threat D/A/E origin codes in the
// source table were attached at the threat-TYPE level here (not individually
// verified per threat) because the source PDF's table layout did not survive
// text extraction cleanly enough to trust column-by-column origin codes.

import {
  AssetCategory,
  AssetCategoryDef,
  Threat,
  ThreatOrigin,
  ThreatType,
  Vulnerability,
  VulnGroup,
} from "./types";

export const ASSET_CATEGORY_TO_VULN_GROUP: Record<AssetCategory, VulnGroup> = {
  Hardware: "HardwareSoftware",
  Software: "HardwareSoftware",
  Network: "NetworkPersonnelSite",
  Personnel: "NetworkPersonnelSite",
  Site: "NetworkPersonnelSite",
  Organization: "Organization",
};

export const ASSET_CATEGORIES: AssetCategoryDef[] = [
  {
    category: "Hardware",
    subTypes: [
      { name: "Transportable equipment", examples: ["Laptop computer", "Personal Digital Assistant (PDA)"] },
      { name: "Fixed equipment", examples: ["Server", "Microcomputer used as a workstation"] },
      { name: "Processing peripherals", examples: ["Printer", "Removable disc drive"] },
      { name: "Electronic medium", examples: ["Floppy disc", "CD-ROM", "Back-up cartridge", "Removable hard disc", "Memory key", "Tape"] },
      { name: "Other media", examples: ["Paper", "Slide", "Transparency", "Documentation", "Fax"] },
    ],
  },
  {
    category: "Software",
    subTypes: [
      { name: "Operating system", examples: ["Operating system"] },
      { name: "Service, maintenance or administration software", examples: ["Service software", "Maintenance software", "Administration software"] },
      { name: "Package or standard software", examples: ["Database management software", "Electronic messaging software", "Groupware", "Directory software", "Web server software"] },
      { name: "Standard business application", examples: ["Accounts software", "Machine tool control software", "Customer care software", "Personnel competency management software", "Administrative software"] },
      { name: "Specific business application", examples: ["Invoice management application", "Real-time monitoring application"] },
    ],
  },
  {
    category: "Network",
    subTypes: [
      { name: "Medium and supports", examples: ["PSTN", "Ethernet", "Gigabit Ethernet", "ADSL", "WiFi (802.11)", "Bluetooth", "FireWire"] },
      { name: "Passive or active relay", examples: ["Bridge", "Router", "Hub", "Switch", "Automatic exchange"] },
      { name: "Communication interface", examples: ["GPRS", "Ethernet adaptor"] },
    ],
  },
  {
    category: "Personnel",
    subTypes: [
      { name: "Decision-maker", examples: ["Top management", "Project leader"] },
      { name: "Users", examples: ["Human resources management", "Financial management", "Risk manager"] },
      { name: "Operation/maintenance staff", examples: ["System administrator", "Data administrator", "Back-up operator", "Help desk", "Application deployment operator", "Security officer"] },
      { name: "Developers", examples: ["Business application developer"] },
    ],
  },
  {
    category: "Site",
    subTypes: [
      { name: "External environment", examples: ["Home of personnel", "Premises of another organization", "Environment outside the site"] },
      { name: "Premises", examples: ["Establishment", "Building"] },
      { name: "Zone", examples: ["Office", "Reserved access zone", "Secure zone"] },
      { name: "Communication (essential service)", examples: ["Telephone line", "PABX", "Internal telephone network"] },
      { name: "Utilities (essential service)", examples: ["Low-voltage power supply", "Inverter", "Electrical circuit head-end", "Water supply", "Waste disposal", "Chilled water pipes / air-conditioner"] },
    ],
  },
  {
    category: "Organization",
    subTypes: [
      { name: "Authorities", examples: ["Administrating body", "Head office of an organization"] },
      { name: "Structure of the organization", examples: ["Human resources management", "IT management", "Purchasing management", "Business unit management", "Building safety service", "Fire service", "Audit management"] },
      { name: "Project or system organization", examples: ["New application development project", "Information system migration project"] },
      { name: "Subcontractors/suppliers/manufacturers", examples: ["Facilities management company", "Outsourcing company", "Consultancy company"] },
    ],
  },
];

function threatTypeOrigin(type: ThreatType): ThreatOrigin[] {
  const map: Record<ThreatType, ThreatOrigin[]> = {
    "Physical damage": ["A", "D", "E"],
    "Natural events": ["E"],
    "Loss of essential services": ["A", "D"],
    "Disturbance due to radiation": ["A", "D", "E"],
    "Compromise of information": ["D", "A"],
    "Technical failures": ["A", "D"],
    "Unauthorized actions": ["A", "D"],
    "Compromise of functions": ["A", "D"],
  };
  return map[type];
}

const THREAT_NAMES_BY_TYPE: Record<ThreatType, string[]> = {
  "Physical damage": ["Fire", "Water damage", "Pollution", "Major accident", "Destruction of equipment or media", "Dust, corrosion, freezing"],
  "Natural events": ["Climatic phenomenon", "Seismic phenomenon", "Volcanic phenomenon", "Meteorological phenomenon", "Flood"],
  "Loss of essential services": ["Failure of air-conditioning or water supply system", "Loss of power supply", "Failure of telecommunication equipment"],
  "Disturbance due to radiation": ["Electromagnetic radiation", "Thermal radiation", "Electromagnetic pulses"],
  "Compromise of information": [
    "Interception of compromising interference signals",
    "Remote spying",
    "Eavesdropping",
    "Theft of media or documents",
    "Theft of equipment",
    "Retrieval of recycled or discarded media",
    "Disclosure",
    "Data from untrustworthy sources",
    "Tampering with hardware",
    "Tampering with software",
    "Position detection",
  ],
  "Technical failures": ["Equipment failure", "Equipment malfunction", "Saturation of the information system", "Software malfunction", "Breach of information system maintainability"],
  "Unauthorized actions": ["Unauthorized use of equipment", "Fraudulent copying of software", "Use of counterfeit or copied software", "Corruption of data", "Illegal processing of data"],
  "Compromise of functions": ["Error in use", "Abuse of rights", "Forging of rights", "Denial of actions", "Breach of personnel availability"],
};

export const THREATS: Threat[] = Object.entries(THREAT_NAMES_BY_TYPE).flatMap(
  ([type, names], typeIdx) =>
    names.map((name, idx) => ({
      id: `T-${typeIdx + 1}-${idx + 1}`,
      type: type as ThreatType,
      name,
      origin: threatTypeOrigin(type as ThreatType),
    }))
);

function findThreatByName(name: string): Threat | undefined {
  return THREATS.find((t) => t.name.toLowerCase() === name.toLowerCase());
}

export { findThreatByName };

interface RawVuln {
  group: VulnGroup;
  text: string;
  threatName: string;
}

const RAW_VULNERABILITIES: RawVuln[] = [
  // Hardware / Software
  { group: "HardwareSoftware", text: "Insufficient maintenance / faulty installation of storage media", threatName: "Breach of information system maintainability" },
  { group: "HardwareSoftware", text: "Lack of periodic replacement schemes", threatName: "Destruction of equipment or media" },
  { group: "HardwareSoftware", text: "Susceptibility to humidity, dust, soiling", threatName: "Dust, corrosion, freezing" },
  { group: "HardwareSoftware", text: "Sensitivity to electromagnetic radiation", threatName: "Electromagnetic radiation" },
  { group: "HardwareSoftware", text: "Lack of efficient configuration change control", threatName: "Error in use" },
  { group: "HardwareSoftware", text: "Susceptibility to voltage variations", threatName: "Loss of power supply" },
  { group: "HardwareSoftware", text: "Susceptibility to temperature variations", threatName: "Meteorological phenomenon" },
  { group: "HardwareSoftware", text: "Unprotected storage", threatName: "Theft of media or documents" },
  { group: "HardwareSoftware", text: "Lack of care at disposal", threatName: "Theft of media or documents" },
  { group: "HardwareSoftware", text: "Uncontrolled copying", threatName: "Theft of media or documents" },
  { group: "HardwareSoftware", text: "No or insufficient software testing", threatName: "Abuse of rights" },
  { group: "HardwareSoftware", text: "Well-known flaws in the software", threatName: "Abuse of rights" },
  { group: "HardwareSoftware", text: 'No "logout" when leaving the workstation', threatName: "Abuse of rights" },
  { group: "HardwareSoftware", text: "Disposal or reuse of storage media without proper erasure", threatName: "Abuse of rights" },
  { group: "HardwareSoftware", text: "Lack of audit trail", threatName: "Abuse of rights" },
  { group: "HardwareSoftware", text: "Wrong allocation of access rights", threatName: "Abuse of rights" },
  { group: "HardwareSoftware", text: "Widely-distributed software", threatName: "Corruption of data" },
  { group: "HardwareSoftware", text: "Applying application programs to the wrong data in terms of time", threatName: "Corruption of data" },
  { group: "HardwareSoftware", text: "Complicated user interface", threatName: "Error in use" },
  { group: "HardwareSoftware", text: "Lack of documentation", threatName: "Error in use" },
  { group: "HardwareSoftware", text: "Incorrect parameter set up", threatName: "Error in use" },
  { group: "HardwareSoftware", text: "Incorrect dates", threatName: "Error in use" },

  // Network / Personnel / Site
  { group: "NetworkPersonnelSite", text: "Lack of identification and authentication mechanisms like user authentication", threatName: "Forging of rights" },
  { group: "NetworkPersonnelSite", text: "Unprotected password tables", threatName: "Forging of rights" },
  { group: "NetworkPersonnelSite", text: "Poor password management", threatName: "Forging of rights" },
  { group: "NetworkPersonnelSite", text: "Unnecessary services enabled", threatName: "Illegal processing of data" },
  { group: "NetworkPersonnelSite", text: "Immature or new software", threatName: "Software malfunction" },
  { group: "NetworkPersonnelSite", text: "Unclear or incomplete specifications for developers", threatName: "Software malfunction" },
  { group: "NetworkPersonnelSite", text: "Lack of effective change control", threatName: "Software malfunction" },
  { group: "NetworkPersonnelSite", text: "Uncontrolled downloading and use of software", threatName: "Tampering with software" },
  { group: "NetworkPersonnelSite", text: "Lack of back-up copies", threatName: "Tampering with software" },
  { group: "NetworkPersonnelSite", text: "Lack of physical protection of the building, doors and windows", threatName: "Theft of media or documents" },
  { group: "NetworkPersonnelSite", text: "Failure to produce management reports", threatName: "Unauthorized use of equipment" },
  { group: "NetworkPersonnelSite", text: "Lack of proof of sending or receiving a message", threatName: "Denial of actions" },
  { group: "NetworkPersonnelSite", text: "Unprotected communication lines", threatName: "Eavesdropping" },
  { group: "NetworkPersonnelSite", text: "Unprotected sensitive traffic", threatName: "Eavesdropping" },
  { group: "NetworkPersonnelSite", text: "Poor joint cabling", threatName: "Failure of telecommunication equipment" },
  { group: "NetworkPersonnelSite", text: "Single point of failure", threatName: "Failure of telecommunication equipment" },
  { group: "NetworkPersonnelSite", text: "Lack of identification and authentication of sender and receiver", threatName: "Forging of rights" },
  { group: "NetworkPersonnelSite", text: "Insecure network architecture", threatName: "Remote spying" },
  { group: "NetworkPersonnelSite", text: "Transfer of passwords in clear", threatName: "Remote spying" },
  { group: "NetworkPersonnelSite", text: "Inadequate network management (resilience of routing)", threatName: "Saturation of the information system" },
  { group: "NetworkPersonnelSite", text: "Unprotected public network connections", threatName: "Unauthorized use of equipment" },
  { group: "NetworkPersonnelSite", text: "Absence of personnel", threatName: "Breach of personnel availability" },
  { group: "NetworkPersonnelSite", text: "Inadequate recruitment procedures", threatName: "Destruction of equipment or media" },
  { group: "NetworkPersonnelSite", text: "Insufficient security training", threatName: "Error in use" },
  { group: "NetworkPersonnelSite", text: "Incorrect use of software and hardware", threatName: "Error in use" },
  { group: "NetworkPersonnelSite", text: "Lack of security awareness", threatName: "Error in use" },
  { group: "NetworkPersonnelSite", text: "Lack of monitoring mechanisms", threatName: "Illegal processing of data" },
  { group: "NetworkPersonnelSite", text: "Unsupervised work by outside or cleaning staff", threatName: "Theft of media or documents" },
  { group: "NetworkPersonnelSite", text: "Lack of policies for the correct use of telecommunications media and messaging", threatName: "Unauthorized use of equipment" },
  { group: "NetworkPersonnelSite", text: "Inadequate or careless use of physical access control to buildings and rooms", threatName: "Destruction of equipment or media" },
  { group: "NetworkPersonnelSite", text: "Location in an area susceptible to flood", threatName: "Flood" },
  { group: "NetworkPersonnelSite", text: "Unstable power grid", threatName: "Loss of power supply" },
  { group: "NetworkPersonnelSite", text: "Lack of physical protection of the building, doors and windows", threatName: "Theft of equipment" },
  { group: "NetworkPersonnelSite", text: "Lack of formal procedure for user registration and de-registration", threatName: "Abuse of rights" },
  { group: "NetworkPersonnelSite", text: "Lack of formal process for access right review (supervision)", threatName: "Abuse of rights" },
  { group: "NetworkPersonnelSite", text: "Lack or insufficient provisions (concerning security) in contracts with customers and/or third parties", threatName: "Abuse of rights" },
  { group: "NetworkPersonnelSite", text: "Lack of procedure of monitoring of information processing facilities", threatName: "Abuse of rights" },

  // Organization
  { group: "Organization", text: "Lack of regular audits (supervision)", threatName: "Abuse of rights" },
  { group: "Organization", text: "Lack of procedures of risk identification and assessment", threatName: "Abuse of rights" },
  { group: "Organization", text: "Lack of fault reports recorded in administrator and operator logs", threatName: "Abuse of rights" },
  { group: "Organization", text: "Inadequate service maintenance response", threatName: "Breach of information system maintainability" },
  { group: "Organization", text: "Lack or insufficient Service Level Agreement", threatName: "Breach of information system maintainability" },
  { group: "Organization", text: "Lack of change control procedure", threatName: "Breach of information system maintainability" },
  { group: "Organization", text: "Lack of formal procedure for ISMS documentation control", threatName: "Corruption of data" },
  { group: "Organization", text: "Lack of formal procedure for ISMS record supervision", threatName: "Corruption of data" },
  { group: "Organization", text: "Lack of formal process for authorization of publicly available information", threatName: "Data from untrustworthy sources" },
  { group: "Organization", text: "Lack of proper allocation of information security responsibilities", threatName: "Denial of actions" },
  { group: "Organization", text: "Lack of continuity plans", threatName: "Equipment failure" },
  { group: "Organization", text: "Lack of e-mail usage policy", threatName: "Error in use" },
  { group: "Organization", text: "Lack of procedures for introducing software into operational systems", threatName: "Error in use" },
  { group: "Organization", text: "Lack of records in administrator and operator logs", threatName: "Error in use" },
  { group: "Organization", text: "Lack of procedures for classified information handling", threatName: "Error in use" },
  { group: "Organization", text: "Lack of information security responsibilities in job descriptions", threatName: "Error in use" },
  { group: "Organization", text: "Lack or insufficient provisions (concerning information security) in contracts with employees", threatName: "Illegal processing of data" },
  { group: "Organization", text: "Lack of defined disciplinary process in case of information security incident", threatName: "Theft of equipment" },
  { group: "Organization", text: "Lack of formal policy on mobile computer usage", threatName: "Theft of equipment" },
  { group: "Organization", text: "Lack of control of off-premise assets", threatName: "Theft of equipment" },
  { group: "Organization", text: 'Lack or insufficient "clear desk and clear screen" policy', threatName: "Theft of media or documents" },
  { group: "Organization", text: "Lack of information processing facilities authorization", threatName: "Theft of media or documents" },
  { group: "Organization", text: "Lack of established monitoring mechanisms for security breaches", threatName: "Theft of media or documents" },
  { group: "Organization", text: "Lack of regular management reviews", threatName: "Unauthorized use of equipment" },
  { group: "Organization", text: "Lack of procedures for reporting security weaknesses", threatName: "Unauthorized use of equipment" },
  { group: "Organization", text: "Lack of procedures of provisions compliance with intellectual rights", threatName: "Use of counterfeit or copied software" },
];

export const VULNERABILITIES: Vulnerability[] = RAW_VULNERABILITIES.map((v, idx) => ({
  id: `V-${idx + 1}`,
  group: v.group,
  text: v.text,
  threatName: v.threatName,
}));

export function vulnerabilitiesForCategory(category: AssetCategory): Vulnerability[] {
  const group = ASSET_CATEGORY_TO_VULN_GROUP[category];
  return VULNERABILITIES.filter((v) => v.group === group);
}

export interface AssetOption {
  value: string;
  category: AssetCategory;
  subType: string;
  example: string;
}

export function allAssetOptions(): AssetOption[] {
  return ASSET_CATEGORIES.flatMap((def) =>
    def.subTypes.flatMap((sub) =>
      sub.examples.map((example) => ({
        value: `${sub.name} — ${example}`,
        category: def.category,
        subType: sub.name,
        example,
      }))
    )
  );
}

function groupsForCategories(categories: AssetCategory[]): VulnGroup[] {
  const groups = new Set(categories.map((c) => ASSET_CATEGORY_TO_VULN_GROUP[c]));
  return Array.from(groups);
}

/** Threats relevant to the given asset categories, derived from which
 * threats ISO/IEC 27005 Annex D pairs with vulnerabilities in those
 * categories' vulnerability groups. */
export function threatsForCategories(categories: AssetCategory[]): Threat[] {
  const groups = groupsForCategories(categories);
  const threatNames = new Set(
    VULNERABILITIES.filter((v) => groups.includes(v.group)).map((v) => v.threatName.toLowerCase())
  );
  return THREATS.filter((t) => threatNames.has(t.name.toLowerCase()));
}

/** Vulnerabilities relevant to the given asset categories AND whose paired
 * threat is among the given threat names. */
export function vulnerabilitiesForCategoriesAndThreats(
  categories: AssetCategory[],
  threatNames: string[]
): Vulnerability[] {
  const groups = groupsForCategories(categories);
  const lowerThreatNames = new Set(threatNames.map((n) => n.toLowerCase()));
  return VULNERABILITIES.filter(
    (v) => groups.includes(v.group) && lowerThreatNames.has(v.threatName.toLowerCase())
  );
}

/** Vulnerabilities relevant to one specific asset category and one
 * specific threat, e.g. for a per-asset, per-threat selection step. */
export function vulnerabilitiesForCategoryAndThreat(
  category: AssetCategory,
  threatName: string
): Vulnerability[] {
  const group = ASSET_CATEGORY_TO_VULN_GROUP[category];
  return VULNERABILITIES.filter(
    (v) => v.group === group && v.threatName.toLowerCase() === threatName.toLowerCase()
  );
}
