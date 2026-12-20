/**
 * CampusConnect — Multi-Institution Configuration Boundary
 * Provides clean tenant/institution resolution without hardcoding a single college.
 */

// Known institution registry (can be expanded via API / tenant context)
export const INSTITUTIONS = {
  tcsc: {
    id: "tcsc",
    name: "Thakur College of Science and Commerce",
    shortName: "TCSC Autonomous",
    domain: "tcsc.edu.in",
    accreditation: "Autonomous · Grade 'A' Accredited",
    location: "Kandivali East, Mumbai",
    session: "2026 – 2027",
  },
  mit: {
    id: "mit",
    name: "MIT World Peace University",
    shortName: "MIT-WPU",
    domain: "mitwpu.edu.in",
    accreditation: "State Private University",
    location: "Kothrud, Pune",
    session: "2026 – 2027",
  },
  generic: {
    id: "generic",
    name: "Institutional Workspace",
    shortName: "CampusConnect",
    domain: null,
    accreditation: "Multi-Campus Platform",
    location: "Institutional Network",
    session: "Academic Year 2026 – 2027",
  },
};

/**
 * Resolves the active institution from email, user profile, or tenant setting.
 * Institution-neutral by default; institution-aware when context is available.
 */
export function resolveInstitution(emailOrUser) {
  if (!emailOrUser) return INSTITUTIONS.generic;

  const email = typeof emailOrUser === "string" ? emailOrUser : emailOrUser.email || "";
  const domain = email.split("@")[1]?.toLowerCase();

  if (!domain) {
    if (typeof emailOrUser === "object" && emailOrUser.institution) {
      return emailOrUser.institution;
    }
    return INSTITUTIONS.generic;
  }

  for (const inst of Object.values(INSTITUTIONS)) {
    if (inst.domain && domain === inst.domain) {
      return inst;
    }
  }

  // Derive a clean fallback institution from the domain name
  const domainPart = domain.split(".")[0];
  const derivedShortName = domainPart ? domainPart.toUpperCase() : "Campus";

  return {
    id: domainPart || "custom",
    name: `${derivedShortName} University & Colleges`,
    shortName: derivedShortName,
    domain: domain,
    accreditation: "Verified Institutional Domain",
    location: "Campus Network",
    session: "Academic Year 2026 – 2027",
  };
}

export const DEFAULT_INSTITUTION = INSTITUTIONS.generic;
