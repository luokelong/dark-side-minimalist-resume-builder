import React from 'react';
import type { HostTier, PaperConfig, ThemeId, ThemeOption } from '../types/print';
import { extractInitials, type ResumeFormState } from '../types/resume';
import type { ResumeLayoutPlan } from '../utils/resumeLayout';

export const THEME_OPTIONS: ThemeOption[] = [
  {
    id: 'ink-saver',
    name: 'Ink Saver',
    description: 'Clean monochrome split layout for low-ink home printing',
    isPro: false,
    swatchClasses: ['bg-[#FFFFFF]', 'bg-[#111111]', 'bg-[#94A3B8]'],
  },
  {
    id: 'midnight-slate',
    name: 'Midnight Slate',
    description: 'Signature deep slate-navy sidebar with crisp white rules',
    isPro: true,
    swatchClasses: ['bg-[#323B4C]', 'bg-[#FFFFFF]', 'bg-[#64748B]'],
  },
  {
    id: 'forest-pine',
    name: 'Forest Pine',
    description: 'Deep evergreen sidebar with sage accents and modern contrast',
    isPro: true,
    swatchClasses: ['bg-[#1F3630]', 'bg-[#FFFFFF]', 'bg-[#7A998E]'],
  },
  {
    id: 'warm-espresso',
    name: 'Warm Espresso',
    description: 'Rich espresso-charcoal sidebar with warm sand hairline rules',
    isPro: true,
    swatchClasses: ['bg-[#362B26]', 'bg-[#FFFFFF]', 'bg-[#B99A82]'],
  },
];

interface ResumeVectorPalette {
  pageFill: string;
  sidebarFill: string;
  sidebarDividerStroke: string | null;
  sidebarTitleFill: string;
  sidebarRuleStroke: string;
  sidebarPrimaryText: string;
  sidebarSecondaryText: string;
  sidebarMutedText: string;
  avatarBgFill: string;
  avatarRingStroke: string;
  avatarInnerRingStroke: string;
  avatarInitialsFill: string;
  mainNameFill: string;
  mainTitleFill: string;
  mainSectionTitleFill: string;
  mainRuleStroke: string;
  timelineStroke: string;
  expMetaFill: string;
  expRoleFill: string;
  bodyTextFill: string;
}

const FONT_SANS = '"Helvetica", Arial, sans-serif';

const THEME_PALETTES: Record<ThemeId, ResumeVectorPalette> = {
  'ink-saver': {
    pageFill: '#FFFFFF',
    sidebarFill: '#FFFFFF',
    sidebarDividerStroke: '#CBD5E1',
    sidebarTitleFill: '#111111',
    sidebarRuleStroke: '#111111',
    sidebarPrimaryText: '#111111',
    sidebarSecondaryText: '#333333',
    sidebarMutedText: '#555555',
    avatarBgFill: '#F8FAFC',
    avatarRingStroke: '#111111',
    avatarInnerRingStroke: '#CBD5E1',
    avatarInitialsFill: '#111111',
    mainNameFill: '#111111',
    mainTitleFill: '#333333',
    mainSectionTitleFill: '#111111',
    mainRuleStroke: '#111111',
    timelineStroke: '#111111',
    expMetaFill: '#555555',
    expRoleFill: '#111111',
    bodyTextFill: '#333333',
  },
  'midnight-slate': {
    pageFill: '#FFFFFF',
    sidebarFill: '#323B4C',
    sidebarDividerStroke: null,
    sidebarTitleFill: '#FFFFFF',
    sidebarRuleStroke: '#DCE3EC',
    sidebarPrimaryText: '#FFFFFF',
    sidebarSecondaryText: '#E2E8F0',
    sidebarMutedText: '#CBD5E1',
    avatarBgFill: '#3E495E',
    avatarRingStroke: '#CBD5E1',
    avatarInnerRingStroke: '#64748B',
    avatarInitialsFill: '#FFFFFF',
    mainNameFill: '#2D3748',
    mainTitleFill: '#3D485A',
    mainSectionTitleFill: '#2D3748',
    mainRuleStroke: '#475569',
    timelineStroke: '#323B4C',
    expMetaFill: '#64748B',
    expRoleFill: '#2D3748',
    bodyTextFill: '#4A5568',
  },
  'forest-pine': {
    pageFill: '#FFFFFF',
    sidebarFill: '#1F3630',
    sidebarDividerStroke: null,
    sidebarTitleFill: '#FFFFFF',
    sidebarRuleStroke: '#C5D9D1',
    sidebarPrimaryText: '#FFFFFF',
    sidebarSecondaryText: '#DCECE5',
    sidebarMutedText: '#BBD3C9',
    avatarBgFill: '#2B4740',
    avatarRingStroke: '#BBD3C9',
    avatarInnerRingStroke: '#55776C',
    avatarInitialsFill: '#FFFFFF',
    mainNameFill: '#1A2E29',
    mainTitleFill: '#345148',
    mainSectionTitleFill: '#1A2E29',
    mainRuleStroke: '#426359',
    timelineStroke: '#1F3630',
    expMetaFill: '#526E65',
    expRoleFill: '#1A2E29',
    bodyTextFill: '#3F524C',
  },
  'warm-espresso': {
    pageFill: '#FFFFFF',
    sidebarFill: '#362B26',
    sidebarDividerStroke: null,
    sidebarTitleFill: '#FAF7F4',
    sidebarRuleStroke: '#CBB3A0',
    sidebarPrimaryText: '#FAF7F4',
    sidebarSecondaryText: '#E8DFD7',
    sidebarMutedText: '#CFC0B4',
    avatarBgFill: '#473932',
    avatarRingStroke: '#CBB3A0',
    avatarInnerRingStroke: '#7C6658',
    avatarInitialsFill: '#FAF7F4',
    mainNameFill: '#2C221E',
    mainTitleFill: '#57463E',
    mainSectionTitleFill: '#2C221E',
    mainRuleStroke: '#6B574D',
    timelineStroke: '#362B26',
    expMetaFill: '#6F5D54',
    expRoleFill: '#2C221E',
    bodyTextFill: '#4D4039',
  },
};

/**
 * Pure SVG even-odd rectangle-minus-circle path so square uploaded photos
 * display inside a crisp vector circle without CSS clip-path or filters.
 */
function buildCircularCutoutPath(cx: number, cy: number, r: number): string {
  const pad = 2;
  const x0 = cx - r - pad;
  const y0 = cy - r - pad;
  const x1 = cx + r + pad;
  const y1 = cy + r + pad;
  return [
    `M ${x0} ${y0} H ${x1} V ${y1} H ${x0} Z`,
    `M ${cx} ${cy - r}`,
    `A ${r} ${r} 0 1 0 ${cx} ${cy + r}`,
    `A ${r} ${r} 0 1 0 ${cx} ${cy - r} Z`,
  ].join(' ');
}

export interface ResumeCanvasProps {
  data: ResumeFormState;
  layout: ResumeLayoutPlan;
  paper: PaperConfig;
  themeId: ThemeId;
  hostTier?: HostTier;
  sheetWidthClass?: string;
  onRegisterSvg: (pageIndex: number, el: SVGSVGElement | null) => void;
}

export function ResumeCanvas({
  data,
  layout,
  paper,
  themeId,
  hostTier = 'free',
  sheetWidthClass = 'sheet-fit-letter',
  onRegisterSvg,
}: ResumeCanvasProps) {
  const palette = THEME_PALETTES[themeId];
  const activeTheme =
    THEME_OPTIONS.find((option) => option.id === themeId) ?? THEME_OPTIONS[0];
  const showFreeWatermark = hostTier !== 'pro' && !activeTheme.isPro;

  const { widthPt, heightPt, sidebarW, sidebarPadLeft, mainX, mainW, timelineX, expTextX } =
    layout;
  const sidebarRuleEndX =
    palette.sidebarDividerStroke !== null ? sidebarW - 14 : sidebarW;
  const initials = extractInitials(data.fullName);
  const aspectClass =
    paper.id === 'a4' ? 'aspect-[595.28/841.89]' : 'aspect-[612/792]';
  const ariaName = data.fullName.trim() || 'Minimalist Resume';

  return (
    <div
      key={paper.id}
      className={`print-sheet-frame mx-auto shrink-0 overflow-hidden ${aspectClass} ${sheetWidthClass} bg-white shadow-[0_12px_32px_rgba(15,23,42,0.12),0_2px_6px_rgba(15,23,42,0.06)] ring-1 ring-slate-900/8`}
    >
      <svg
        ref={(el) => onRegisterSvg(0, el)}
        xmlns="http://www.w3.org/2000/svg"
        width={widthPt}
        height={heightPt}
        viewBox={`0 0 ${widthPt} ${heightPt}`}
        preserveAspectRatio="xMidYMid meet"
        className="w-full h-auto block"
        role="img"
        aria-label={`${ariaName} — Resume Page 1 of 1`}
      >
        {/* Full-sheet crisp white background */}
        <rect x={0} y={0} width={widthPt} height={heightPt} fill={palette.pageFill} />

        {/* Left Sidebar Full-Height Column */}
        <rect x={0} y={0} width={sidebarW} height={heightPt} fill={palette.sidebarFill} />

        {/* Ink Saver vertical column separator */}
        {palette.sidebarDividerStroke ? (
          <line
            x1={sidebarW}
            y1={34}
            x2={sidebarW}
            y2={heightPt - 34}
            stroke={palette.sidebarDividerStroke}
            strokeWidth={0.85}
          />
        ) : null}

        {/* LEFT SIDEBAR: Profile Avatar (Uploaded Photo or Pure-Vector Initials Monogram) */}
        {layout.avatar.visible ? (
          <g>
            {data.avatarPhotoDataUrl ? (
              <>
                <image
                  x={layout.avatar.cx - layout.avatar.radius}
                  y={layout.avatar.cy - layout.avatar.radius}
                  width={layout.avatar.radius * 2}
                  height={layout.avatar.radius * 2}
                  href={data.avatarPhotoDataUrl}
                  preserveAspectRatio="xMidYMid slice"
                />
                <path
                  d={buildCircularCutoutPath(
                    layout.avatar.cx,
                    layout.avatar.cy,
                    layout.avatar.radius
                  )}
                  fill={palette.sidebarFill}
                  fillRule="evenodd"
                />
                <circle
                  cx={layout.avatar.cx}
                  cy={layout.avatar.cy}
                  r={layout.avatar.radius}
                  fill="none"
                  stroke={palette.avatarRingStroke}
                  strokeWidth={1.1}
                />
              </>
            ) : (
              <>
                <circle
                  cx={layout.avatar.cx}
                  cy={layout.avatar.cy}
                  r={layout.avatar.radius}
                  fill={palette.avatarBgFill}
                  stroke={palette.avatarRingStroke}
                  strokeWidth={1.2}
                />
                <circle
                  cx={layout.avatar.cx}
                  cy={layout.avatar.cy}
                  r={layout.avatar.radius - 5.5}
                  fill="none"
                  stroke={palette.avatarInnerRingStroke}
                  strokeWidth={0.65}
                />
                <text
                  x={layout.avatar.cx}
                  y={layout.avatar.cy + layout.avatar.radius * 0.2}
                  fill={palette.avatarInitialsFill}
                  fontFamily={FONT_SANS}
                  fontSize={layout.avatar.radius * 0.54}
                  fontWeight={700}
                  letterSpacing={2}
                  textAnchor="middle"
                  dominantBaseline="alphabetic"
                >
                  {initials}
                </text>
              </>
            )}
          </g>
        ) : null}

        {/* LEFT SIDEBAR: Contact */}
        {layout.sidebar.contactTitleY !== null && layout.sidebar.contactRuleY !== null ? (
          <g>
            <text
              x={sidebarPadLeft}
              y={layout.sidebar.contactTitleY}
              fill={palette.sidebarTitleFill}
              fontFamily={FONT_SANS}
              fontSize={layout.sidebar.sectionTitleSize}
              fontWeight={700}
              dominantBaseline="alphabetic"
            >
              Contact
            </text>
            <line
              x1={sidebarPadLeft}
              y1={layout.sidebar.contactRuleY}
              x2={sidebarRuleEndX}
              y2={layout.sidebar.contactRuleY}
              stroke={palette.sidebarRuleStroke}
              strokeWidth={0.85}
            />
            {layout.sidebar.contacts.map((contact) => (
              <g key={contact.label}>
                <text
                  x={sidebarPadLeft}
                  y={contact.labelY}
                  fill={palette.sidebarPrimaryText}
                  fontFamily={FONT_SANS}
                  fontSize={layout.sidebar.labelFontSize}
                  fontWeight={700}
                  dominantBaseline="alphabetic"
                >
                  {contact.label}
                </text>
                {contact.lines.map((line, idx) => (
                  <text
                    key={idx}
                    x={sidebarPadLeft}
                    y={contact.firstLineY + idx * contact.lineHeight}
                    fill={palette.sidebarSecondaryText}
                    fontFamily={FONT_SANS}
                    fontSize={layout.sidebar.bodyFontSize}
                    fontWeight={400}
                    dominantBaseline="alphabetic"
                  >
                    {line}
                  </text>
                ))}
              </g>
            ))}
          </g>
        ) : null}

        {/* LEFT SIDEBAR: Education */}
        {layout.sidebar.educationTitleY !== null && layout.sidebar.educationRuleY !== null ? (
          <g>
            <text
              x={sidebarPadLeft}
              y={layout.sidebar.educationTitleY}
              fill={palette.sidebarTitleFill}
              fontFamily={FONT_SANS}
              fontSize={layout.sidebar.sectionTitleSize}
              fontWeight={700}
              dominantBaseline="alphabetic"
            >
              Education
            </text>
            <line
              x1={sidebarPadLeft}
              y1={layout.sidebar.educationRuleY}
              x2={sidebarRuleEndX}
              y2={layout.sidebar.educationRuleY}
              stroke={palette.sidebarRuleStroke}
              strokeWidth={0.85}
            />
            {layout.sidebar.educations.map((edu) => (
              <g key={edu.id}>
                {edu.dateRange ? (
                  <text
                    x={sidebarPadLeft}
                    y={edu.dateY}
                    fill={palette.sidebarMutedText}
                    fontFamily={FONT_SANS}
                    fontSize={layout.sidebar.bodyFontSize}
                    fontWeight={400}
                    dominantBaseline="alphabetic"
                  >
                    {edu.dateRange}
                  </text>
                ) : null}
                {edu.degreeLines.map((line, idx) => (
                  <text
                    key={`deg-${idx}`}
                    x={sidebarPadLeft}
                    y={edu.degreeStartY + idx * edu.degreeLineHeight}
                    fill={palette.sidebarPrimaryText}
                    fontFamily={FONT_SANS}
                    fontSize={layout.sidebar.labelFontSize}
                    fontWeight={700}
                    dominantBaseline="alphabetic"
                  >
                    {line}
                  </text>
                ))}
                {edu.institutionLines.map((line, idx) => (
                  <text
                    key={`inst-${idx}`}
                    x={sidebarPadLeft}
                    y={edu.institutionStartY + idx * edu.institutionLineHeight}
                    fill={palette.sidebarSecondaryText}
                    fontFamily={FONT_SANS}
                    fontSize={layout.sidebar.bodyFontSize}
                    fontWeight={400}
                    dominantBaseline="alphabetic"
                  >
                    {line}
                  </text>
                ))}
              </g>
            ))}
          </g>
        ) : null}

        {/* LEFT SIDEBAR: Expertise */}
        {layout.sidebar.expertiseTitleY !== null && layout.sidebar.expertiseRuleY !== null ? (
          <g>
            <text
              x={sidebarPadLeft}
              y={layout.sidebar.expertiseTitleY}
              fill={palette.sidebarTitleFill}
              fontFamily={FONT_SANS}
              fontSize={layout.sidebar.sectionTitleSize}
              fontWeight={700}
              dominantBaseline="alphabetic"
            >
              Expertise
            </text>
            <line
              x1={sidebarPadLeft}
              y1={layout.sidebar.expertiseRuleY}
              x2={sidebarRuleEndX}
              y2={layout.sidebar.expertiseRuleY}
              stroke={palette.sidebarRuleStroke}
              strokeWidth={0.85}
            />
            {layout.sidebar.skills.map((skill, sIdx) => (
              <g key={`skill-${sIdx}`}>
                <circle
                  cx={sidebarPadLeft + 2.5}
                  cy={skill.bulletY}
                  r={1.55}
                  fill={palette.sidebarPrimaryText}
                />
                {skill.textLines.map((line, lIdx) => (
                  <text
                    key={`sl-${lIdx}`}
                    x={sidebarPadLeft + 11}
                    y={skill.startY + lIdx * skill.lineHeight}
                    fill={palette.sidebarSecondaryText}
                    fontFamily={FONT_SANS}
                    fontSize={layout.sidebar.bodyFontSize + 0.2}
                    fontWeight={400}
                    dominantBaseline="alphabetic"
                  >
                    {line}
                  </text>
                ))}
              </g>
            ))}
          </g>
        ) : null}

        {/* LEFT SIDEBAR: Language */}
        {layout.sidebar.languageTitleY !== null && layout.sidebar.languageRuleY !== null ? (
          <g>
            <text
              x={sidebarPadLeft}
              y={layout.sidebar.languageTitleY}
              fill={palette.sidebarTitleFill}
              fontFamily={FONT_SANS}
              fontSize={layout.sidebar.sectionTitleSize}
              fontWeight={700}
              dominantBaseline="alphabetic"
            >
              Language
            </text>
            <line
              x1={sidebarPadLeft}
              y1={layout.sidebar.languageRuleY}
              x2={sidebarRuleEndX}
              y2={layout.sidebar.languageRuleY}
              stroke={palette.sidebarRuleStroke}
              strokeWidth={0.85}
            />
            {layout.sidebar.languages.map((lang, idx) => (
              <text
                key={`lang-${idx}`}
                x={sidebarPadLeft}
                y={lang.y}
                fill={palette.sidebarPrimaryText}
                fontFamily={FONT_SANS}
                fontSize={layout.sidebar.labelFontSize}
                fontWeight={700}
                dominantBaseline="alphabetic"
              >
                {lang.text}
              </text>
            ))}
          </g>
        ) : null}

        {/* RIGHT MAIN COLUMN: Name, Job Title & Professional Summary */}
        <g>
          {layout.main.nameLines.map((line, idx) => (
            <text
              key={`name-${idx}`}
              x={mainX}
              y={layout.main.nameStartY + idx * layout.main.nameLineHeight}
              fill={palette.mainNameFill}
              fontFamily={FONT_SANS}
              fontSize={layout.main.nameFontSize}
              fontWeight={700}
              dominantBaseline="alphabetic"
            >
              {line}
            </text>
          ))}

          {layout.main.jobTitleLines.map((line, idx) => (
            <text
              key={`role-hdr-${idx}`}
              x={mainX}
              y={layout.main.jobTitleStartY + idx * layout.main.jobTitleLineHeight}
              fill={palette.mainTitleFill}
              fontFamily={FONT_SANS}
              fontSize={layout.main.jobTitleFontSize}
              fontWeight={400}
              letterSpacing={layout.main.jobTitleLetterSpacing}
              dominantBaseline="alphabetic"
            >
              {line}
            </text>
          ))}

          {layout.main.summaryLines.map((line, idx) => (
            <text
              key={`sum-${idx}`}
              x={mainX}
              y={layout.main.summaryStartY + idx * layout.main.summaryLineHeight}
              fill={palette.bodyTextFill}
              fontFamily={FONT_SANS}
              fontSize={layout.main.summaryFontSize}
              fontWeight={400}
              dominantBaseline="alphabetic"
            >
              {line}
            </text>
          ))}
        </g>

        {/* RIGHT MAIN COLUMN: Experience with Vertical Timeline */}
        {layout.main.experienceTitleY !== null && layout.main.experienceRuleY !== null ? (
          <g>
            <text
              x={mainX}
              y={layout.main.experienceTitleY}
              fill={palette.mainSectionTitleFill}
              fontFamily={FONT_SANS}
              fontSize={layout.main.sectionTitleSize}
              fontWeight={700}
              dominantBaseline="alphabetic"
            >
              Experience
            </text>
            <line
              x1={mainX}
              y1={layout.main.experienceRuleY}
              x2={mainX + mainW}
              y2={layout.main.experienceRuleY}
              stroke={palette.mainRuleStroke}
              strokeWidth={0.85}
            />

            {/* Vertical Timeline Rail */}
            {layout.main.timelineStartY !== null && layout.main.timelineEndY !== null ? (
              <line
                x1={timelineX}
                y1={layout.main.timelineStartY}
                x2={timelineX}
                y2={layout.main.timelineEndY}
                stroke={palette.timelineStroke}
                strokeWidth={0.9}
              />
            ) : null}

            {/* Timeline Entries & Hollow Circle Nodes */}
            {layout.main.experiences.map((exp) => (
              <g key={exp.id}>
                <circle
                  cx={timelineX}
                  cy={exp.nodeY}
                  r={3.5}
                  fill={palette.pageFill}
                  stroke={palette.timelineStroke}
                  strokeWidth={1.3}
                />

                {exp.dateRange ? (
                  <text
                    x={expTextX}
                    y={exp.dateY}
                    fill={palette.expMetaFill}
                    fontFamily={FONT_SANS}
                    fontSize={layout.main.dateFontSize}
                    fontWeight={700}
                    dominantBaseline="alphabetic"
                  >
                    {exp.dateRange}
                  </text>
                ) : null}

                {exp.companyLines.map((line, idx) => (
                  <text
                    key={`comp-${idx}`}
                    x={expTextX}
                    y={exp.companyStartY + idx * exp.companyLineHeight}
                    fill={palette.expMetaFill}
                    fontFamily={FONT_SANS}
                    fontSize={layout.main.companyFontSize}
                    fontWeight={400}
                    dominantBaseline="alphabetic"
                  >
                    {line}
                  </text>
                ))}

                {exp.roleLines.map((line, idx) => (
                  <text
                    key={`role-${idx}`}
                    x={expTextX}
                    y={exp.roleStartY + idx * exp.roleLineHeight}
                    fill={palette.expRoleFill}
                    fontFamily={FONT_SANS}
                    fontSize={layout.main.roleFontSize}
                    fontWeight={700}
                    dominantBaseline="alphabetic"
                  >
                    {line}
                  </text>
                ))}

                {exp.descriptionLines.map((line, idx) => (
                  <text
                    key={`desc-${idx}`}
                    x={expTextX}
                    y={exp.descriptionStartY + idx * exp.descriptionLineHeight}
                    fill={palette.bodyTextFill}
                    fontFamily={FONT_SANS}
                    fontSize={layout.main.bodyFontSize}
                    fontWeight={400}
                    dominantBaseline="alphabetic"
                  >
                    {line}
                  </text>
                ))}
              </g>
            ))}
          </g>
        ) : null}

        {/* RIGHT MAIN COLUMN: Reference (Two-Column Grid) */}
        {layout.main.referenceTitleY !== null && layout.main.referenceRuleY !== null ? (
          <g>
            <text
              x={mainX}
              y={layout.main.referenceTitleY}
              fill={palette.mainSectionTitleFill}
              fontFamily={FONT_SANS}
              fontSize={layout.main.sectionTitleSize}
              fontWeight={700}
              dominantBaseline="alphabetic"
            >
              Reference
            </text>
            <line
              x1={mainX}
              y1={layout.main.referenceRuleY}
              x2={mainX + mainW}
              y2={layout.main.referenceRuleY}
              stroke={palette.mainRuleStroke}
              strokeWidth={0.85}
            />

            {layout.main.references.map((ref) => (
              <g key={ref.id}>
                {ref.nameLines.map((line, idx) => (
                  <text
                    key={`rn-${idx}`}
                    x={ref.x}
                    y={ref.nameStartY + idx * ref.nameLineHeight}
                    fill={palette.mainNameFill}
                    fontFamily={FONT_SANS}
                    fontSize={layout.main.refNameFontSize}
                    fontWeight={700}
                    dominantBaseline="alphabetic"
                  >
                    {line}
                  </text>
                ))}

                {ref.roleLines.map((line, idx) => (
                  <text
                    key={`rr-${idx}`}
                    x={ref.x}
                    y={ref.roleStartY + idx * ref.roleLineHeight}
                    fill={palette.bodyTextFill}
                    fontFamily={FONT_SANS}
                    fontSize={layout.main.refMetaFontSize + 0.5}
                    fontWeight={400}
                    dominantBaseline="alphabetic"
                  >
                    {line}
                  </text>
                ))}

                {ref.phone ? (
                  <g>
                    <text
                      x={ref.x}
                      y={ref.phoneY}
                      fill={palette.mainNameFill}
                      fontFamily={FONT_SANS}
                      fontSize={layout.main.refMetaFontSize}
                      fontWeight={700}
                      dominantBaseline="alphabetic"
                    >
                      Phone:
                    </text>
                    <text
                      x={ref.x + 34}
                      y={ref.phoneY}
                      fill={palette.bodyTextFill}
                      fontFamily={FONT_SANS}
                      fontSize={layout.main.refMetaFontSize}
                      fontWeight={400}
                      dominantBaseline="alphabetic"
                    >
                      {ref.phone}
                    </text>
                  </g>
                ) : null}

                {ref.emailLines.length > 0 ? (
                  <g>
                    <text
                      x={ref.x}
                      y={ref.emailStartY}
                      fill={palette.mainNameFill}
                      fontFamily={FONT_SANS}
                      fontSize={layout.main.refMetaFontSize}
                      fontWeight={700}
                      dominantBaseline="alphabetic"
                    >
                      Email:
                    </text>
                    {ref.emailLines.map((line, idx) => (
                      <text
                        key={`re-${idx}`}
                        x={ref.x + 34}
                        y={ref.emailStartY + idx * ref.emailLineHeight}
                        fill={palette.bodyTextFill}
                        fontFamily={FONT_SANS}
                        fontSize={layout.main.refMetaFontSize}
                        fontWeight={400}
                        dominantBaseline="alphabetic"
                      >
                        {line}
                      </text>
                    ))}
                  </g>
                ) : null}
              </g>
            ))}
          </g>
        ) : null}

        {/* Conditional Free-Theme Centered Footer Credit (NEVER on Pro themes or Pro tier) */}
        {showFreeWatermark ? (
          <text
            x={widthPt / 2}
            y={heightPt - 12}
            fill="#999999"
            fontFamily={FONT_SANS}
            fontSize={7.8}
            fontWeight={400}
            letterSpacing={0.4}
            textAnchor="middle"
            dominantBaseline="alphabetic"
          >
            PrintReadyTool.com
          </text>
        ) : null}
      </svg>
    </div>
  );
}
