import type { PaperConfig } from '../types/print';
import type {
  EducationItem,
  ExperienceItem,
  ReferenceItem,
  ResumeFormState,
} from '../types/resume';

/**
 * Calibrated Helvetica character width factors relative to fontSize (in pt).
 * Deterministic across browsers and svg2pdf.js so SVG line breaks stay exact.
 */
function estimateCharWidth(char: string, fontSize: number, bold: boolean): number {
  const boldFactor = bold ? 1.045 : 1;
  if (char === ' ') return fontSize * 0.278 * boldFactor;
  if ('iIlj1!|.,:;\'"`'.includes(char)) return fontSize * 0.275 * boldFactor;
  if ('frt()[]{}-/\\'.includes(char)) return fontSize * 0.345 * boldFactor;
  if ('mwMW@#%&'.includes(char)) return fontSize * 0.86 * boldFactor;
  if (char >= 'A' && char <= 'Z') return fontSize * 0.68 * boldFactor;
  if (char >= '0' && char <= '9') return fontSize * 0.56 * boldFactor;
  return fontSize * 0.535 * boldFactor;
}

export function estimateTextWidth(
  text: string,
  fontSize: number,
  bold = false,
  letterSpacing = 0
): number {
  if (!text) return 0;
  let width = 0;
  for (let i = 0; i < text.length; i += 1) {
    width += estimateCharWidth(text[i], fontSize, bold);
    if (i < text.length - 1 && letterSpacing > 0) {
      width += letterSpacing;
    }
  }
  return width;
}

export function wrapTextLines(
  rawText: string,
  maxWidth: number,
  fontSize: number,
  bold = false,
  maxLines = 24,
  letterSpacing = 0
): string[] {
  const cleaned = rawText.replace(/\r\n/g, '\n').trim();
  if (!cleaned) {
    return [];
  }

  const paragraphs = cleaned.split('\n');
  const result: string[] = [];

  for (const paragraph of paragraphs) {
    const words = paragraph.trim().split(/\s+/).filter(Boolean);
    if (words.length === 0) {
      continue;
    }

    let currentLine = '';

    const pushLine = (line: string) => {
      if (result.length < maxLines) {
        result.push(line);
      }
    };

    for (const word of words) {
      if (result.length >= maxLines) {
        break;
      }

      const candidate = currentLine ? `${currentLine} ${word}` : word;
      if (estimateTextWidth(candidate, fontSize, bold, letterSpacing) <= maxWidth) {
        currentLine = candidate;
        continue;
      }

      if (currentLine) {
        pushLine(currentLine);
        currentLine = '';
      }

      // Handle very long unbroken tokens (such as email addresses or URLs)
      if (estimateTextWidth(word, fontSize, bold, letterSpacing) > maxWidth) {
        let chunk = '';
        for (const ch of word) {
          const nextChunk = chunk + ch;
          if (
            chunk.length > 0 &&
            estimateTextWidth(nextChunk, fontSize, bold, letterSpacing) > maxWidth
          ) {
            pushLine(chunk);
            if (result.length >= maxLines) {
              chunk = '';
              break;
            }
            chunk = ch;
          } else {
            chunk = nextChunk;
          }
        }
        currentLine = chunk;
      } else {
        currentLine = word;
      }
    }

    if (currentLine && result.length < maxLines) {
      pushLine(currentLine);
    }
  }

  return result;
}

export interface SidebarContactEntry {
  label: string;
  labelY: number;
  lines: string[];
  firstLineY: number;
  lineHeight: number;
}

export interface SidebarEducationBlock {
  id: string;
  dateY: number;
  dateRange: string;
  degreeLines: string[];
  degreeStartY: number;
  degreeLineHeight: number;
  institutionLines: string[];
  institutionStartY: number;
  institutionLineHeight: number;
}

export interface SidebarSkillBlock {
  textLines: string[];
  bulletY: number;
  startY: number;
  lineHeight: number;
}

export interface SidebarLanguageBlock {
  text: string;
  y: number;
}

export interface MainExperienceBlock {
  id: string;
  nodeY: number;
  dateRange: string;
  dateY: number;
  companyLines: string[];
  companyStartY: number;
  companyLineHeight: number;
  roleLines: string[];
  roleStartY: number;
  roleLineHeight: number;
  descriptionLines: string[];
  descriptionStartY: number;
  descriptionLineHeight: number;
  bottomY: number;
}

export interface MainReferenceBlock {
  id: string;
  x: number;
  width: number;
  nameLines: string[];
  nameStartY: number;
  nameLineHeight: number;
  roleLines: string[];
  roleStartY: number;
  roleLineHeight: number;
  phone: string;
  phoneY: number;
  emailLines: string[];
  emailStartY: number;
  emailLineHeight: number;
  bottomY: number;
}

export interface ResumeLayoutPlan {
  widthPt: number;
  heightPt: number;
  sidebarW: number;
  sidebarPadLeft: number;
  sidebarTextW: number;
  mainX: number;
  mainW: number;
  timelineX: number;
  expTextX: number;
  expTextW: number;
  isCompact: boolean;
  isSidebarOverflowing: boolean;
  isMainOverflowing: boolean;
  avatar: {
    visible: boolean;
    cx: number;
    cy: number;
    radius: number;
  };
  sidebar: {
    contactTitleY: number | null;
    contactRuleY: number | null;
    contacts: SidebarContactEntry[];
    educationTitleY: number | null;
    educationRuleY: number | null;
    educations: SidebarEducationBlock[];
    expertiseTitleY: number | null;
    expertiseRuleY: number | null;
    skills: SidebarSkillBlock[];
    languageTitleY: number | null;
    languageRuleY: number | null;
    languages: SidebarLanguageBlock[];
    sectionTitleSize: number;
    bodyFontSize: number;
    labelFontSize: number;
    endY: number;
  };
  main: {
    nameLines: string[];
    nameStartY: number;
    nameFontSize: number;
    nameLineHeight: number;
    jobTitleLines: string[];
    jobTitleStartY: number;
    jobTitleFontSize: number;
    jobTitleLetterSpacing: number;
    jobTitleLineHeight: number;
    summaryLines: string[];
    summaryStartY: number;
    summaryFontSize: number;
    summaryLineHeight: number;
    experienceTitleY: number | null;
    experienceRuleY: number | null;
    experiences: MainExperienceBlock[];
    timelineStartY: number | null;
    timelineEndY: number | null;
    referenceTitleY: number | null;
    referenceRuleY: number | null;
    references: MainReferenceBlock[];
    sectionTitleSize: number;
    dateFontSize: number;
    companyFontSize: number;
    roleFontSize: number;
    bodyFontSize: number;
    refNameFontSize: number;
    refMetaFontSize: number;
    endY: number;
  };
}

interface LayoutDensity {
  compact: boolean;
  avatarRadius: number;
  avatarTopOffset: number;
  sidebarSectionGap: number;
  sidebarTitleSize: number;
  sidebarLabelSize: number;
  sidebarBodySize: number;
  sidebarLineHeight: number;
  sidebarItemGap: number;
  skillGap: number;
  languageGap: number;
  nameSize: number;
  nameLineHeight: number;
  jobTitleSize: number;
  summarySize: number;
  summaryLineHeight: number;
  mainSectionGap: number;
  mainTitleSize: number;
  expDateSize: number;
  expCompanySize: number;
  expRoleSize: number;
  expBodySize: number;
  expBodyLineHeight: number;
  expItemGap: number;
  refNameSize: number;
  refMetaSize: number;
  refLineHeight: number;
}

const NORMAL_DENSITY: LayoutDensity = {
  compact: false,
  avatarRadius: 54,
  avatarTopOffset: 38,
  sidebarSectionGap: 24,
  sidebarTitleSize: 14.5,
  sidebarLabelSize: 9.1,
  sidebarBodySize: 8.5,
  sidebarLineHeight: 11.8,
  sidebarItemGap: 13,
  skillGap: 6.5,
  languageGap: 15,
  nameSize: 27,
  nameLineHeight: 30,
  jobTitleSize: 11.5,
  summarySize: 8.5,
  summaryLineHeight: 12.2,
  mainSectionGap: 24,
  mainTitleSize: 14.5,
  expDateSize: 9,
  expCompanySize: 9.2,
  expRoleSize: 9.8,
  expBodySize: 8.35,
  expBodyLineHeight: 11.9,
  expItemGap: 18,
  refNameSize: 10.5,
  refMetaSize: 8.2,
  refLineHeight: 11.4,
};

const COMPACT_DENSITY: LayoutDensity = {
  compact: true,
  avatarRadius: 46,
  avatarTopOffset: 34,
  sidebarSectionGap: 18,
  sidebarTitleSize: 13.5,
  sidebarLabelSize: 8.6,
  sidebarBodySize: 8.1,
  sidebarLineHeight: 10.9,
  sidebarItemGap: 9.5,
  skillGap: 4.5,
  languageGap: 13,
  nameSize: 24.5,
  nameLineHeight: 27,
  jobTitleSize: 10.8,
  summarySize: 8.1,
  summaryLineHeight: 11.1,
  mainSectionGap: 18,
  mainTitleSize: 13.5,
  expDateSize: 8.5,
  expCompanySize: 8.7,
  expRoleSize: 9.2,
  expBodySize: 7.9,
  expBodyLineHeight: 10.8,
  expItemGap: 12.5,
  refNameSize: 9.8,
  refMetaSize: 7.8,
  refLineHeight: 10.5,
};

function buildLayoutWithDensity(
  data: ResumeFormState,
  paper: PaperConfig,
  density: LayoutDensity,
  reserveBottomWatermark: boolean
): ResumeLayoutPlan {
  const { widthPt, heightPt } = paper;
  const sidebarW = Math.round(widthPt * 0.343);
  const sidebarPadLeft = 34;
  const sidebarPadRight = 22;
  const sidebarTextW = sidebarW - sidebarPadLeft - sidebarPadRight;

  const mainX = sidebarW + 26;
  const mainRightMargin = 34;
  const mainW = widthPt - mainX - mainRightMargin;
  const timelineX = mainX + 4.5;
  const expTextX = mainX + 20;
  const expTextW = mainW - 20;

  const maxBottomY = heightPt - (reserveBottomWatermark ? 30 : 24);

  // --- LEFT SIDEBAR ---
  const avatarCx = sidebarW / 2;
  const avatarCy = density.avatarTopOffset + density.avatarRadius;
  let sideY = data.showAvatar
    ? avatarCy + density.avatarRadius + (density.compact ? 24 : 30)
    : 58;

  // Contact
  const contactItems: Array<{ label: string; value: string }> = [
    { label: 'Phone', value: data.phone.trim() },
    { label: 'Email', value: data.email.trim() },
    { label: 'Address', value: data.address.trim() },
  ].filter((item) => item.value.length > 0);

  let contactTitleY: number | null = null;
  let contactRuleY: number | null = null;
  const contacts: SidebarContactEntry[] = [];

  if (contactItems.length > 0) {
    contactTitleY = sideY;
    contactRuleY = sideY + 7;
    sideY = contactRuleY + (density.compact ? 17 : 20);

    for (let i = 0; i < contactItems.length; i += 1) {
      const item = contactItems[i];
      const labelY = sideY;
      const lines = wrapTextLines(
        item.value,
        sidebarTextW,
        density.sidebarBodySize,
        false,
        3
      );
      const firstLineY = labelY + density.sidebarLineHeight;
      contacts.push({
        label: item.label,
        labelY,
        lines,
        firstLineY,
        lineHeight: density.sidebarLineHeight,
      });
      sideY =
        firstLineY +
        Math.max(0, lines.length - 1) * density.sidebarLineHeight +
        (i < contactItems.length - 1 ? density.sidebarItemGap + 3 : 0);
    }
    sideY += density.sidebarSectionGap + 6;
  }

  // Education
  const activeEducations = data.educations.filter(
    (edu: EducationItem) =>
      edu.dateRange.trim() || edu.degree.trim() || edu.institution.trim()
  );
  let educationTitleY: number | null = null;
  let educationRuleY: number | null = null;
  const educations: SidebarEducationBlock[] = [];

  if (activeEducations.length > 0) {
    educationTitleY = sideY;
    educationRuleY = sideY + 7;
    sideY = educationRuleY + (density.compact ? 17 : 20);

    for (let i = 0; i < activeEducations.length; i += 1) {
      const edu = activeEducations[i];
      const dateY = sideY;
      const degreeLines = wrapTextLines(
        edu.degree,
        sidebarTextW,
        density.sidebarLabelSize,
        true,
        3
      );
      const degreeStartY = edu.dateRange.trim()
        ? dateY + density.sidebarLineHeight + 1
        : dateY;
      const afterDegreeY =
        degreeLines.length > 0
          ? degreeStartY +
            (degreeLines.length - 1) * density.sidebarLineHeight +
            density.sidebarLineHeight +
            2
          : degreeStartY;
      const institutionLines = wrapTextLines(
        edu.institution,
        sidebarTextW,
        density.sidebarBodySize,
        false,
        2
      );
      const institutionStartY = afterDegreeY;

      educations.push({
        id: edu.id,
        dateY,
        dateRange: edu.dateRange.trim(),
        degreeLines,
        degreeStartY,
        degreeLineHeight: density.sidebarLineHeight,
        institutionLines,
        institutionStartY,
        institutionLineHeight: density.sidebarLineHeight,
      });

      const blockEndY =
        institutionLines.length > 0
          ? institutionStartY + (institutionLines.length - 1) * density.sidebarLineHeight
          : afterDegreeY - density.sidebarLineHeight;
      sideY =
        blockEndY + (i < activeEducations.length - 1 ? density.sidebarItemGap + 5 : 0);
    }
    sideY += density.sidebarSectionGap + 6;
  }

  // Expertise (Skills)
  const activeSkills = data.skills.map((s) => s.trim()).filter(Boolean);
  let expertiseTitleY: number | null = null;
  let expertiseRuleY: number | null = null;
  const skills: SidebarSkillBlock[] = [];

  if (activeSkills.length > 0) {
    expertiseTitleY = sideY;
    expertiseRuleY = sideY + 7;
    sideY = expertiseRuleY + (density.compact ? 17 : 20);

    for (let i = 0; i < activeSkills.length; i += 1) {
      const lines = wrapTextLines(
        activeSkills[i],
        sidebarTextW - 12,
        density.sidebarBodySize + 0.2,
        false,
        2
      );
      const startY = sideY;
      skills.push({
        textLines: lines,
        bulletY: startY - 2.8,
        startY,
        lineHeight: density.sidebarLineHeight,
      });
      sideY =
        startY +
        (Math.max(1, lines.length) - 1) * density.sidebarLineHeight +
        (i < activeSkills.length - 1 ? density.sidebarLineHeight + density.skillGap : 0);
    }
    sideY += density.sidebarSectionGap + 8;
  }

  // Languages
  const activeLanguages = data.languages.map((l) => l.trim()).filter(Boolean);
  let languageTitleY: number | null = null;
  let languageRuleY: number | null = null;
  const languages: SidebarLanguageBlock[] = [];

  if (activeLanguages.length > 0) {
    languageTitleY = sideY;
    languageRuleY = sideY + 7;
    sideY = languageRuleY + (density.compact ? 18 : 21);

    for (let i = 0; i < activeLanguages.length; i += 1) {
      languages.push({
        text: activeLanguages[i],
        y: sideY,
      });
      if (i < activeLanguages.length - 1) {
        sideY += density.languageGap;
      }
    }
  }

  const sidebarEndY = sideY;

  // --- RIGHT MAIN COLUMN ---
  let mainY = density.compact ? 58 : 66;
  const displayName = data.fullName.trim() || 'Your Full Name';
  const nameLines = wrapTextLines(displayName, mainW, density.nameSize, true, 2);
  const nameStartY = mainY;
  mainY = nameStartY + (Math.max(1, nameLines.length) - 1) * density.nameLineHeight;

  const jobTitleLetterSpacing = density.compact ? 2.1 : 2.6;
  const jobTitleLines = wrapTextLines(
    data.jobTitle.trim(),
    mainW,
    density.jobTitleSize,
    false,
    2,
    jobTitleLetterSpacing
  );
  const jobTitleStartY = mainY + (density.compact ? 19 : 22);
  const jobTitleLineHeight = density.jobTitleSize + 4;
  if (jobTitleLines.length > 0) {
    mainY = jobTitleStartY + (jobTitleLines.length - 1) * jobTitleLineHeight;
  }

  const summaryLines = wrapTextLines(
    data.summary,
    mainW,
    density.summarySize,
    false,
    6
  );
  const summaryStartY = mainY + (density.compact ? 15 : 18);
  if (summaryLines.length > 0) {
    mainY = summaryStartY + (summaryLines.length - 1) * density.summaryLineHeight;
  }

  // Experience Timeline
  const activeExperiences = data.experiences.filter(
    (exp: ExperienceItem) =>
      exp.dateRange.trim() ||
      exp.companyLocation.trim() ||
      exp.roleTitle.trim() ||
      exp.description.trim()
  );

  let experienceTitleY: number | null = null;
  let experienceRuleY: number | null = null;
  const experiences: MainExperienceBlock[] = [];
  let timelineStartY: number | null = null;
  let timelineEndY: number | null = null;

  if (activeExperiences.length > 0) {
    mainY += density.mainSectionGap + (density.compact ? 10 : 14);
    experienceTitleY = mainY;
    experienceRuleY = mainY + 7;
    mainY = experienceRuleY + (density.compact ? 19 : 23);

    for (let i = 0; i < activeExperiences.length; i += 1) {
      const exp = activeExperiences[i];
      const dateY = mainY;
      const nodeY = dateY - 3;
      if (timelineStartY === null) {
        timelineStartY = nodeY;
      }

      let cursorY = dateY;
      if (exp.dateRange.trim()) {
        cursorY += density.compact ? 12.5 : 13.5;
      }

      const companyLines = wrapTextLines(
        exp.companyLocation,
        expTextW,
        density.expCompanySize,
        false,
        2
      );
      const companyStartY = cursorY;
      const companyLineHeight = density.expCompanySize + 3.2;
      if (companyLines.length > 0) {
        cursorY =
          companyStartY +
          (companyLines.length - 1) * companyLineHeight +
          (density.compact ? 13 : 14.2);
      }

      const roleLines = wrapTextLines(exp.roleTitle, expTextW, density.expRoleSize, true, 2);
      const roleStartY = cursorY;
      const roleLineHeight = density.expRoleSize + 3.2;
      if (roleLines.length > 0) {
        cursorY =
          roleStartY +
          (roleLines.length - 1) * roleLineHeight +
          (density.compact ? 13.5 : 15);
      }

      const descriptionLines = wrapTextLines(
        exp.description,
        expTextW,
        density.expBodySize,
        false,
        10
      );
      const descriptionStartY = cursorY;
      const bottomY =
        descriptionLines.length > 0
          ? descriptionStartY +
            (descriptionLines.length - 1) * density.expBodyLineHeight
          : cursorY - 10;

      experiences.push({
        id: exp.id,
        nodeY,
        dateRange: exp.dateRange.trim(),
        dateY,
        companyLines,
        companyStartY,
        companyLineHeight,
        roleLines,
        roleStartY,
        roleLineHeight,
        descriptionLines,
        descriptionStartY,
        descriptionLineHeight: density.expBodyLineHeight,
        bottomY,
      });

      timelineEndY = bottomY + 3;
      mainY = bottomY + (i < activeExperiences.length - 1 ? density.expItemGap + 7 : 0);
    }
  }

  // References (2-column grid)
  const activeReferences = data.showReferences
    ? data.references.filter(
        (ref: ReferenceItem) =>
          ref.name.trim() ||
          ref.companyRole.trim() ||
          ref.phone.trim() ||
          ref.email.trim()
      )
    : [];

  let referenceTitleY: number | null = null;
  let referenceRuleY: number | null = null;
  const references: MainReferenceBlock[] = [];

  if (activeReferences.length > 0) {
    mainY += density.mainSectionGap + (density.compact ? 10 : 14);
    referenceTitleY = mainY;
    referenceRuleY = mainY + 7;
    let rowTopY = referenceRuleY + (density.compact ? 19 : 22);

    const colGap = 18;
    const colW = (mainW - colGap) / 2;

    for (let rowIndex = 0; rowIndex < activeReferences.length; rowIndex += 2) {
      const pair = activeReferences.slice(rowIndex, rowIndex + 2);
      let rowBottomY = rowTopY;

      pair.forEach((ref, colIndex) => {
        const colX = mainX + colIndex * (colW + colGap);
        let y = rowTopY;

        const nameLines = wrapTextLines(ref.name, colW, density.refNameSize, true, 2);
        const nameStartY = y;
        const nameLineHeight = density.refNameSize + 2.6;
        if (nameLines.length > 0) {
          y = nameStartY + (nameLines.length - 1) * nameLineHeight + 13;
        }

        const roleLines = wrapTextLines(
          ref.companyRole,
          colW,
          density.refMetaSize + 0.5,
          false,
          2
        );
        const roleStartY = y;
        const roleLineHeight = density.refLineHeight;
        if (roleLines.length > 0) {
          y = roleStartY + (roleLines.length - 1) * roleLineHeight + 14;
        }

        const phone = ref.phone.trim();
        const phoneY = y;
        if (phone) {
          y += density.refLineHeight + 1.5;
        }

        const emailLines = wrapTextLines(
          ref.email.trim(),
          colW - 34,
          density.refMetaSize,
          false,
          2
        );
        const emailStartY = y;
        const emailBottomY =
          emailLines.length > 0
            ? emailStartY + (emailLines.length - 1) * density.refLineHeight
            : phone
              ? phoneY
              : y - density.refLineHeight;

        references.push({
          id: ref.id,
          x: colX,
          width: colW,
          nameLines,
          nameStartY,
          nameLineHeight,
          roleLines,
          roleStartY,
          roleLineHeight,
          phone,
          phoneY,
          emailLines,
          emailStartY,
          emailLineHeight: density.refLineHeight,
          bottomY: emailBottomY,
        });

        rowBottomY = Math.max(rowBottomY, emailBottomY);
      });

      rowTopY = rowBottomY + (density.compact ? 16 : 20);
      mainY = rowBottomY;
    }
  }

  return {
    widthPt,
    heightPt,
    sidebarW,
    sidebarPadLeft,
    sidebarTextW,
    mainX,
    mainW,
    timelineX,
    expTextX,
    expTextW,
    isCompact: density.compact,
    isSidebarOverflowing: sidebarEndY > maxBottomY,
    isMainOverflowing: mainY > maxBottomY,
    avatar: {
      visible: data.showAvatar,
      cx: avatarCx,
      cy: avatarCy,
      radius: density.avatarRadius,
    },
    sidebar: {
      contactTitleY,
      contactRuleY,
      contacts,
      educationTitleY,
      educationRuleY,
      educations,
      expertiseTitleY,
      expertiseRuleY,
      skills,
      languageTitleY,
      languageRuleY,
      languages,
      sectionTitleSize: density.sidebarTitleSize,
      bodyFontSize: density.sidebarBodySize,
      labelFontSize: density.sidebarLabelSize,
      endY: sidebarEndY,
    },
    main: {
      nameLines,
      nameStartY,
      nameFontSize: density.nameSize,
      nameLineHeight: density.nameLineHeight,
      jobTitleLines,
      jobTitleStartY,
      jobTitleFontSize: density.jobTitleSize,
      jobTitleLetterSpacing,
      jobTitleLineHeight,
      summaryLines,
      summaryStartY,
      summaryFontSize: density.summarySize,
      summaryLineHeight: density.summaryLineHeight,
      experienceTitleY,
      experienceRuleY,
      experiences,
      timelineStartY,
      timelineEndY,
      referenceTitleY,
      referenceRuleY,
      references,
      sectionTitleSize: density.mainTitleSize,
      dateFontSize: density.expDateSize,
      companyFontSize: density.expCompanySize,
      roleFontSize: density.expRoleSize,
      bodyFontSize: density.expBodySize,
      refNameFontSize: density.refNameSize,
      refMetaFontSize: density.refMetaSize,
      endY: mainY,
    },
  };
}

export function computeResumeLayout(
  data: ResumeFormState,
  paper: PaperConfig,
  reserveBottomWatermark: boolean
): ResumeLayoutPlan {
  const normal = buildLayoutWithDensity(
    data,
    paper,
    NORMAL_DENSITY,
    reserveBottomWatermark
  );
  if (!normal.isSidebarOverflowing && !normal.isMainOverflowing) {
    return normal;
  }
  return buildLayoutWithDensity(
    data,
    paper,
    COMPACT_DENSITY,
    reserveBottomWatermark
  );
}
