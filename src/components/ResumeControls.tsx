import React, { useRef, useState } from 'react';
import {
  AlertCircle,
  ChevronDown,
  ChevronUp,
  Plus,
  Trash2,
  Upload,
  X,
} from 'lucide-react';
import type { ThemeId, ToastNotice } from '../types/print';
import {
  RESUME_LIMITS,
  createItemId,
  extractInitials,
  type EducationItem,
  type ExperienceItem,
  type ReferenceItem,
  type ResumeFormState,
} from '../types/resume';
import { THEME_OPTIONS } from './ResumeCanvas';

const MAX_UPLOAD_BYTES = 8 * 1024 * 1024;
const ALLOWED_IMAGE_TYPES = new Set(['image/jpeg', 'image/png', 'image/webp']);
const AVATAR_OUTPUT_PX = 360;

function cropPhotoToSquareDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Could not read the selected image file.'));
    reader.onload = () => {
      const dataUrl = typeof reader.result === 'string' ? reader.result : '';
      if (!dataUrl) {
        reject(new Error('Could not read the selected image file.'));
        return;
      }

      const img = new Image();
      img.onerror = () => reject(new Error('Unsupported or corrupted image file.'));
      img.onload = () => {
        const minSide = Math.min(img.naturalWidth, img.naturalHeight);
        if (minSide <= 0) {
          reject(new Error('Invalid image dimensions.'));
          return;
        }
        const sx = Math.floor((img.naturalWidth - minSide) / 2);
        const sy = Math.floor((img.naturalHeight - minSide) / 2);

        const surface = document.createElement('canvas');
        surface.width = AVATAR_OUTPUT_PX;
        surface.height = AVATAR_OUTPUT_PX;
        const ctx = surface.getContext('2d');
        if (!ctx) {
          resolve(dataUrl);
          return;
        }
        ctx.fillStyle = '#FFFFFF';
        ctx.fillRect(0, 0, AVATAR_OUTPUT_PX, AVATAR_OUTPUT_PX);
        ctx.drawImage(
          img,
          sx,
          sy,
          minSide,
          minSide,
          0,
          0,
          AVATAR_OUTPUT_PX,
          AVATAR_OUTPUT_PX
        );
        resolve(surface.toDataURL('image/jpeg', 0.88));
      };
      img.src = dataUrl;
    };
    reader.readAsDataURL(file);
  });
}

const INPUT_CLASS =
  'w-full min-h-[40px] px-3 py-2 text-base lg:text-sm text-slate-900 bg-slate-50/70 border border-slate-300 rounded-xl placeholder:text-slate-400 hover:border-slate-400 focus:bg-white focus:border-slate-900 focus:ring-2 focus:ring-slate-900/10 focus:outline-none transition-colors';

const TEXTAREA_CLASS =
  'w-full px-3 py-2 text-base lg:text-sm text-slate-900 bg-slate-50/70 border border-slate-300 rounded-xl placeholder:text-slate-400 hover:border-slate-400 focus:bg-white focus:border-slate-900 focus:ring-2 focus:ring-slate-900/10 focus:outline-none transition-colors resize-y leading-relaxed';

export interface ResumeControlsProps {
  formState: ResumeFormState;
  isOverflowing: boolean;
  onUpdateField: <K extends keyof ResumeFormState>(
    field: K,
    value: ResumeFormState[K]
  ) => void;
  onReset: () => void;
  onNotify: (notice: Omit<ToastNotice, 'id'>) => void;
}

export function ResumeControls({
  formState,
  isOverflowing,
  onUpdateField,
  onReset,
  onNotify,
}: ResumeControlsProps) {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [expandedExpId, setExpandedExpId] = useState<string | null>(
    formState.experiences[0]?.id ?? null
  );
  const [newSkillDraft, setNewSkillDraft] = useState('');
  const [newLanguageDraft, setNewLanguageDraft] = useState('');

  const initials = extractInitials(formState.fullName);

  const handlePhotoFileChange = async (
    event: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) {
      return;
    }

    if (!ALLOWED_IMAGE_TYPES.has(file.type)) {
      onNotify({
        tone: 'error',
        title: 'Unsupported image format',
        detail: 'Please select a JPG, PNG, or WebP headshot image.',
      });
      return;
    }

    if (file.size > MAX_UPLOAD_BYTES) {
      onNotify({
        tone: 'error',
        title: 'Image file too large',
        detail: 'Please choose an image smaller than 8 MB.',
      });
      return;
    }

    try {
      const squareDataUrl = await cropPhotoToSquareDataUrl(file);
      onUpdateField('avatarPhotoDataUrl', squareDataUrl);
      if (!formState.showAvatar) {
        onUpdateField('showAvatar', true);
      }
      onNotify({
        tone: 'success',
        title: 'Profile photo updated',
        detail: 'Centered into the circular vector frame and saved locally.',
      });
    } catch {
      onNotify({
        tone: 'error',
        title: 'Could not load image',
        detail: 'Please try a different JPG, PNG, or WebP file.',
      });
    }
  };

  // --- Experience handlers ---
  const handleUpdateExperience = (
    id: string,
    field: keyof Omit<ExperienceItem, 'id'>,
    value: string
  ) => {
    const next = formState.experiences.map((item) =>
      item.id === id ? { ...item, [field]: value } : item
    );
    onUpdateField('experiences', next);
  };

  const handleAddExperience = () => {
    if (formState.experiences.length >= RESUME_LIMITS.maxExperiences) {
      return;
    }
    const newItem: ExperienceItem = {
      id: createItemId('exp'),
      dateRange: '2023 - Present',
      companyLocation: 'Company Name  |  City, ST',
      roleTitle: 'Role Title',
      description:
        'Describe your key responsibilities, projects, and measurable outcomes in two to four crisp sentences.',
    };
    onUpdateField('experiences', [...formState.experiences, newItem]);
    setExpandedExpId(newItem.id);
  };

  const handleRemoveExperience = (id: string) => {
    const next = formState.experiences.filter((item) => item.id !== id);
    onUpdateField('experiences', next);
    if (expandedExpId === id) {
      setExpandedExpId(next[0]?.id ?? null);
    }
  };

  // --- Education handlers ---
  const handleUpdateEducation = (
    id: string,
    field: keyof Omit<EducationItem, 'id'>,
    value: string
  ) => {
    const next = formState.educations.map((item) =>
      item.id === id ? { ...item, [field]: value } : item
    );
    onUpdateField('educations', next);
  };

  const handleAddEducation = () => {
    if (formState.educations.length >= RESUME_LIMITS.maxEducations) {
      return;
    }
    const newItem: EducationItem = {
      id: createItemId('edu'),
      dateRange: '2019 - 2023',
      degree: 'B.A. in Communications',
      institution: 'State University',
    };
    onUpdateField('educations', [...formState.educations, newItem]);
  };

  const handleRemoveEducation = (id: string) => {
    onUpdateField(
      'educations',
      formState.educations.filter((item) => item.id !== id)
    );
  };

  // --- Skills handlers ---
  const handleUpdateSkill = (index: number, value: string) => {
    const next = formState.skills.map((skill, idx) =>
      idx === index ? value.slice(0, RESUME_LIMITS.skill) : skill
    );
    onUpdateField('skills', next);
  };

  const handleAddSkill = () => {
    const trimmed = newSkillDraft.trim().slice(0, RESUME_LIMITS.skill);
    if (!trimmed || formState.skills.length >= RESUME_LIMITS.maxSkills) {
      return;
    }
    onUpdateField('skills', [...formState.skills, trimmed]);
    setNewSkillDraft('');
  };

  const handleRemoveSkill = (index: number) => {
    onUpdateField(
      'skills',
      formState.skills.filter((_, idx) => idx !== index)
    );
  };

  // --- Language handlers ---
  const handleUpdateLanguage = (index: number, value: string) => {
    const next = formState.languages.map((lang, idx) =>
      idx === index ? value.slice(0, RESUME_LIMITS.language) : lang
    );
    onUpdateField('languages', next);
  };

  const handleAddLanguage = () => {
    const trimmed = newLanguageDraft.trim().slice(0, RESUME_LIMITS.language);
    if (!trimmed || formState.languages.length >= RESUME_LIMITS.maxLanguages) {
      return;
    }
    onUpdateField('languages', [...formState.languages, trimmed]);
    setNewLanguageDraft('');
  };

  const handleRemoveLanguage = (index: number) => {
    onUpdateField(
      'languages',
      formState.languages.filter((_, idx) => idx !== index)
    );
  };

  // --- References handlers ---
  const handleUpdateReference = (
    id: string,
    field: keyof Omit<ReferenceItem, 'id'>,
    value: string
  ) => {
    const next = formState.references.map((item) =>
      item.id === id ? { ...item, [field]: value } : item
    );
    onUpdateField('references', next);
  };

  const handleAddReference = () => {
    if (formState.references.length >= RESUME_LIMITS.maxReferences) {
      return;
    }
    const newItem: ReferenceItem = {
      id: createItemId('ref'),
      name: 'Alex Rivera',
      companyRole: 'Company Name / Director',
      phone: '(555) 555-0199',
      email: 'alex.rivera@example.com',
    };
    onUpdateField('references', [...formState.references, newItem]);
  };

  const handleRemoveReference = (id: string) => {
    onUpdateField(
      'references',
      formState.references.filter((item) => item.id !== id)
    );
  };

  return (
    <>
      {/* Single-page capacity advisory */}
      {isOverflowing ? (
        <div
          role="status"
          className="rounded-xl border border-amber-200 bg-amber-50/90 px-3 py-2.5 flex items-start gap-2.5 text-xs text-amber-950"
        >
          <AlertCircle className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" aria-hidden="true" />
          <p className="leading-relaxed">
            Content exceeds one page. Shorten experience descriptions, trim a sidebar item, or
            hide References for a crisp single-page fit.
          </p>
        </div>
      ) : null}

      {/* 1. Profile & Header */}
      <section aria-labelledby="section-profile" className="space-y-3.5">
        <div className="flex items-center justify-between gap-2">
          <h2 id="section-profile" className="text-xs font-semibold text-slate-900">
            1. Profile &amp; Header
          </h2>
          <button
            type="button"
            onClick={onReset}
            className="text-xs font-medium text-slate-400 hover:text-slate-900 transition-colors whitespace-nowrap cursor-pointer focus-visible:outline-2 focus-visible:outline-slate-900 rounded px-1 py-0.5"
          >
            Reset
          </button>
        </div>

        {/* Circular Profile Avatar Controls */}
        <div className="rounded-xl border border-slate-200 bg-slate-50/60 p-3 space-y-2.5">
          <div className="flex items-center justify-between gap-2">
            <label
              htmlFor="toggle-avatar"
              className="text-xs font-medium text-slate-700 cursor-pointer select-none"
            >
              Sidebar Avatar Circle
            </label>
            <input
              id="toggle-avatar"
              type="checkbox"
              checked={formState.showAvatar}
              onChange={(e) => onUpdateField('showAvatar', e.target.checked)}
              className="w-4 h-4 rounded border-slate-300 text-slate-900 accent-slate-900 cursor-pointer"
            />
          </div>

          {formState.showAvatar ? (
            <div className="flex items-center gap-3 pt-0.5">
              <div className="w-11 h-11 rounded-full border border-slate-300 bg-slate-900 text-white flex items-center justify-center overflow-hidden shrink-0">
                {formState.avatarPhotoDataUrl ? (
                  <img
                    src={formState.avatarPhotoDataUrl}
                    alt="Uploaded resume headshot"
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <span className="text-xs font-bold tracking-wider">{initials}</span>
                )}
              </div>

              <div className="flex-1 min-w-0 flex flex-wrap items-center gap-2">
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/jpeg,image/png,image/webp"
                  onChange={handlePhotoFileChange}
                  className="hidden"
                />
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg border border-slate-300 bg-white text-xs font-medium text-slate-800 hover:bg-slate-50 hover:border-slate-400 transition-colors whitespace-nowrap cursor-pointer focus-visible:outline-2 focus-visible:outline-slate-900"
                >
                  <Upload className="w-3.5 h-3.5 text-slate-500" aria-hidden="true" />
                  <span>{formState.avatarPhotoDataUrl ? 'Replace Photo' : 'Upload Photo'}</span>
                </button>

                {formState.avatarPhotoDataUrl ? (
                  <button
                    type="button"
                    onClick={() => onUpdateField('avatarPhotoDataUrl', null)}
                    className="inline-flex items-center gap-1 px-2 py-1.5 rounded-lg text-xs font-medium text-slate-500 hover:text-slate-900 hover:bg-slate-200/60 transition-colors whitespace-nowrap cursor-pointer focus-visible:outline-2 focus-visible:outline-slate-900"
                  >
                    <X className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Use Initials</span>
                  </button>
                ) : (
                  <span className="text-[11px] text-slate-500 leading-tight">
                    Defaults to vector initials ({initials})
                  </span>
                )}
              </div>
            </div>
          ) : null}
        </div>

        <div className="space-y-1.5">
          <div className="flex items-center justify-between gap-2">
            <label htmlFor="resume-name" className="text-xs font-medium text-slate-700">
              Full Name
            </label>
            <span className="text-[11px] text-slate-400 font-mono font-tabular">
              {formState.fullName.length}/{RESUME_LIMITS.fullName}
            </span>
          </div>
          <input
            id="resume-name"
            type="text"
            value={formState.fullName}
            maxLength={RESUME_LIMITS.fullName}
            onChange={(e) => onUpdateField('fullName', e.target.value)}
            placeholder="Hannah Morgan"
            className={INPUT_CLASS}
          />
        </div>

        <div className="space-y-1.5">
          <div className="flex items-center justify-between gap-2">
            <label htmlFor="resume-title" className="text-xs font-medium text-slate-700">
              Job Title
            </label>
            <span className="text-[11px] text-slate-400 font-mono font-tabular">
              {formState.jobTitle.length}/{RESUME_LIMITS.jobTitle}
            </span>
          </div>
          <input
            id="resume-title"
            type="text"
            value={formState.jobTitle}
            maxLength={RESUME_LIMITS.jobTitle}
            onChange={(e) => onUpdateField('jobTitle', e.target.value)}
            placeholder="Marketing Manager"
            className={INPUT_CLASS}
          />
        </div>

        <div className="space-y-1.5">
          <div className="flex items-center justify-between gap-2">
            <label htmlFor="resume-summary" className="text-xs font-medium text-slate-700">
              Professional Summary
            </label>
            <span className="text-[11px] text-slate-400 font-mono font-tabular">
              {formState.summary.length}/{RESUME_LIMITS.summary}
            </span>
          </div>
          <textarea
            id="resume-summary"
            rows={3}
            value={formState.summary}
            maxLength={RESUME_LIMITS.summary}
            onChange={(e) => onUpdateField('summary', e.target.value)}
            placeholder="Summarize your core strengths, years of experience, and impact..."
            className={TEXTAREA_CLASS}
          />
        </div>
      </section>

      <div className="border-t border-slate-100" />

      {/* 2. Contact Details */}
      <section aria-labelledby="section-contact" className="space-y-3">
        <h2 id="section-contact" className="text-xs font-semibold text-slate-900">
          2. Contact Details
        </h2>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-3">
          <div className="space-y-1.5">
            <label htmlFor="resume-phone" className="text-xs font-medium text-slate-700 block">
              Phone
            </label>
            <input
              id="resume-phone"
              type="text"
              value={formState.phone}
              maxLength={RESUME_LIMITS.phone}
              onChange={(e) => onUpdateField('phone', e.target.value)}
              placeholder="(415) 555-0194"
              className={INPUT_CLASS}
            />
          </div>

          <div className="space-y-1.5">
            <label htmlFor="resume-email" className="text-xs font-medium text-slate-700 block">
              Email
            </label>
            <input
              id="resume-email"
              type="email"
              value={formState.email}
              maxLength={RESUME_LIMITS.email}
              onChange={(e) => onUpdateField('email', e.target.value)}
              placeholder="hello@hannahmorgan.com"
              className={INPUT_CLASS}
            />
          </div>
        </div>

        <div className="space-y-1.5">
          <label htmlFor="resume-address" className="text-xs font-medium text-slate-700 block">
            Address / Location
          </label>
          <input
            id="resume-address"
            type="text"
            value={formState.address}
            maxLength={RESUME_LIMITS.address}
            onChange={(e) => onUpdateField('address', e.target.value)}
            placeholder="742 Oakridge Ave., Austin, TX"
            className={INPUT_CLASS}
          />
        </div>
      </section>

      <div className="border-t border-slate-100" />

      {/* 3. Experience Timeline */}
      <section aria-labelledby="section-experience" className="space-y-3">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <h2 id="section-experience" className="text-xs font-semibold text-slate-900">
              3. Experience Timeline
            </h2>
            <span className="text-[11px] text-slate-400 font-mono font-tabular">
              {formState.experiences.length}/{RESUME_LIMITS.maxExperiences}
            </span>
          </div>
          <button
            type="button"
            onClick={handleAddExperience}
            disabled={formState.experiences.length >= RESUME_LIMITS.maxExperiences}
            className="inline-flex items-center gap-1 text-xs font-medium text-slate-700 hover:text-slate-900 disabled:text-slate-300 disabled:cursor-not-allowed transition-colors whitespace-nowrap cursor-pointer focus-visible:outline-2 focus-visible:outline-slate-900 rounded px-1.5 py-0.5"
          >
            <Plus className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Add Role</span>
          </button>
        </div>

        {formState.experiences.length === 0 ? (
          <p className="text-xs text-slate-500">
            No experience entries yet. Click Add Role to insert a timeline item.
          </p>
        ) : (
          <div className="space-y-2.5">
            {formState.experiences.map((exp, idx) => {
              const isExpanded = expandedExpId === exp.id;
              return (
                <div
                  key={exp.id}
                  className="rounded-xl border border-slate-200 bg-white overflow-hidden"
                >
                  <div className="flex items-center justify-between gap-2 px-3 py-2.5 bg-slate-50/70">
                    <button
                      type="button"
                      onClick={() => setExpandedExpId(isExpanded ? null : exp.id)}
                      aria-expanded={isExpanded}
                      className="flex-1 min-w-0 text-left flex items-center gap-2 cursor-pointer focus-visible:outline-2 focus-visible:outline-slate-900 rounded"
                    >
                      {isExpanded ? (
                        <ChevronUp className="w-3.5 h-3.5 text-slate-400 shrink-0" aria-hidden="true" />
                      ) : (
                        <ChevronDown className="w-3.5 h-3.5 text-slate-400 shrink-0" aria-hidden="true" />
                      )}
                      <span className="text-xs font-semibold text-slate-900 truncate">
                        {exp.roleTitle.trim() || `Role ${idx + 1}`}
                      </span>
                      {exp.dateRange.trim() ? (
                        <span className="text-[11px] text-slate-400 font-tabular whitespace-nowrap shrink-0">
                          · {exp.dateRange.trim()}
                        </span>
                      ) : null}
                    </button>

                    <button
                      type="button"
                      onClick={() => handleRemoveExperience(exp.id)}
                      aria-label={`Remove experience ${exp.roleTitle || idx + 1}`}
                      className="p-1 text-slate-400 hover:text-red-600 rounded transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-slate-900"
                    >
                      <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                    </button>
                  </div>

                  {isExpanded ? (
                    <div className="p-3 space-y-2.5 border-t border-slate-100">
                      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-2.5">
                        <div className="space-y-1">
                          <label
                            htmlFor={`exp-date-${exp.id}`}
                            className="text-[11px] font-medium text-slate-600 block"
                          >
                            Date Range
                          </label>
                          <input
                            id={`exp-date-${exp.id}`}
                            type="text"
                            value={exp.dateRange}
                            maxLength={RESUME_LIMITS.dateRange}
                            onChange={(e) =>
                              handleUpdateExperience(exp.id, 'dateRange', e.target.value)
                            }
                            placeholder="2022 - 2026"
                            className={INPUT_CLASS}
                          />
                        </div>

                        <div className="space-y-1">
                          <label
                            htmlFor={`exp-role-${exp.id}`}
                            className="text-[11px] font-medium text-slate-600 block"
                          >
                            Role Title
                          </label>
                          <input
                            id={`exp-role-${exp.id}`}
                            type="text"
                            value={exp.roleTitle}
                            maxLength={RESUME_LIMITS.roleTitle}
                            onChange={(e) =>
                              handleUpdateExperience(exp.id, 'roleTitle', e.target.value)
                            }
                            placeholder="Marketing Manager"
                            className={INPUT_CLASS}
                          />
                        </div>
                      </div>

                      <div className="space-y-1">
                        <label
                          htmlFor={`exp-company-${exp.id}`}
                          className="text-[11px] font-medium text-slate-600 block"
                        >
                          Company &amp; Location
                        </label>
                        <input
                          id={`exp-company-${exp.id}`}
                          type="text"
                          value={exp.companyLocation}
                          maxLength={RESUME_LIMITS.companyLocation}
                          onChange={(e) =>
                            handleUpdateExperience(exp.id, 'companyLocation', e.target.value)
                          }
                          placeholder="Northstar Commerce Group | Austin, TX"
                          className={INPUT_CLASS}
                        />
                      </div>

                      <div className="space-y-1">
                        <div className="flex items-center justify-between gap-2">
                          <label
                            htmlFor={`exp-desc-${exp.id}`}
                            className="text-[11px] font-medium text-slate-600"
                          >
                            Highlights
                          </label>
                          <span className="text-[11px] text-slate-400 font-mono font-tabular">
                            {exp.description.length}/{RESUME_LIMITS.description}
                          </span>
                        </div>
                        <textarea
                          id={`exp-desc-${exp.id}`}
                          rows={3}
                          value={exp.description}
                          maxLength={RESUME_LIMITS.description}
                          onChange={(e) =>
                            handleUpdateExperience(exp.id, 'description', e.target.value)
                          }
                          placeholder="Summarize achievements and measurable results..."
                          className={TEXTAREA_CLASS}
                        />
                      </div>
                    </div>
                  ) : null}
                </div>
              );
            })}
          </div>
        )}
      </section>

      <div className="border-t border-slate-100" />

      {/* 4. Education */}
      <section aria-labelledby="section-education" className="space-y-3">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <h2 id="section-education" className="text-xs font-semibold text-slate-900">
              4. Education
            </h2>
            <span className="text-[11px] text-slate-400 font-mono font-tabular">
              {formState.educations.length}/{RESUME_LIMITS.maxEducations}
            </span>
          </div>
          <button
            type="button"
            onClick={handleAddEducation}
            disabled={formState.educations.length >= RESUME_LIMITS.maxEducations}
            className="inline-flex items-center gap-1 text-xs font-medium text-slate-700 hover:text-slate-900 disabled:text-slate-300 disabled:cursor-not-allowed transition-colors whitespace-nowrap cursor-pointer focus-visible:outline-2 focus-visible:outline-slate-900 rounded px-1.5 py-0.5"
          >
            <Plus className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Add Degree</span>
          </button>
        </div>

        <div className="space-y-2.5">
          {formState.educations.map((edu, idx) => (
            <div
              key={edu.id}
              className="rounded-xl border border-slate-200 bg-slate-50/40 p-3 space-y-2"
            >
              <div className="flex items-center justify-between gap-2">
                <span className="text-[11px] font-semibold text-slate-600">
                  Degree {idx + 1}
                </span>
                <button
                  type="button"
                  onClick={() => handleRemoveEducation(edu.id)}
                  aria-label={`Remove education ${idx + 1}`}
                  className="p-1 text-slate-400 hover:text-red-600 rounded transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-slate-900"
                >
                  <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                </button>
              </div>
              <input
                type="text"
                aria-label={`Education ${idx + 1} years`}
                value={edu.dateRange}
                maxLength={RESUME_LIMITS.dateRange}
                onChange={(e) => handleUpdateEducation(edu.id, 'dateRange', e.target.value)}
                placeholder="2016 - 2018"
                className={INPUT_CLASS}
              />
              <input
                type="text"
                aria-label={`Education ${idx + 1} degree`}
                value={edu.degree}
                maxLength={RESUME_LIMITS.degree}
                onChange={(e) => handleUpdateEducation(edu.id, 'degree', e.target.value)}
                placeholder="B.B.A. in Business Management"
                className={INPUT_CLASS}
              />
              <input
                type="text"
                aria-label={`Education ${idx + 1} institution`}
                value={edu.institution}
                maxLength={RESUME_LIMITS.institution}
                onChange={(e) =>
                  handleUpdateEducation(edu.id, 'institution', e.target.value)
                }
                placeholder="University of Texas at Austin"
                className={INPUT_CLASS}
              />
            </div>
          ))}
        </div>
      </section>

      <div className="border-t border-slate-100" />

      {/* 5. Expertise & Languages */}
      <section aria-labelledby="section-skills" className="space-y-4">
        <div className="space-y-2.5">
          <div className="flex items-center justify-between gap-2">
            <h2 id="section-skills" className="text-xs font-semibold text-slate-900">
              5. Expertise &amp; Languages
            </h2>
            <span className="text-[11px] text-slate-400 font-mono font-tabular">
              {formState.skills.length}/{RESUME_LIMITS.maxSkills} skills
            </span>
          </div>

          <div className="space-y-1.5">
            {formState.skills.map((skill, idx) => (
              <div key={`skill-input-${idx}`} className="flex items-center gap-1.5">
                <input
                  type="text"
                  aria-label={`Skill ${idx + 1}`}
                  value={skill}
                  maxLength={RESUME_LIMITS.skill}
                  onChange={(e) => handleUpdateSkill(idx, e.target.value)}
                  className={INPUT_CLASS}
                />
                <button
                  type="button"
                  onClick={() => handleRemoveSkill(idx)}
                  aria-label={`Remove skill ${skill || idx + 1}`}
                  className="p-2 text-slate-400 hover:text-red-600 rounded-lg transition-colors cursor-pointer shrink-0 focus-visible:outline-2 focus-visible:outline-slate-900"
                >
                  <X className="w-4 h-4" aria-hidden="true" />
                </button>
              </div>
            ))}
          </div>

          {formState.skills.length < RESUME_LIMITS.maxSkills ? (
            <div className="flex items-center gap-1.5">
              <input
                type="text"
                aria-label="Add a skill"
                value={newSkillDraft}
                maxLength={RESUME_LIMITS.skill}
                onChange={(e) => setNewSkillDraft(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    handleAddSkill();
                  }
                }}
                placeholder="Add expertise (e.g. SEO Strategy)"
                className={INPUT_CLASS}
              />
              <button
                type="button"
                onClick={handleAddSkill}
                disabled={!newSkillDraft.trim()}
                className="min-h-[40px] px-3 rounded-xl border border-slate-300 bg-white text-xs font-semibold text-slate-800 hover:bg-slate-50 disabled:text-slate-300 disabled:border-slate-200 disabled:cursor-not-allowed transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-slate-900"
              >
                Add
              </button>
            </div>
          ) : null}
        </div>

        <div className="space-y-2.5 pt-1">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-medium text-slate-700">Languages</span>
            <span className="text-[11px] text-slate-400 font-mono font-tabular">
              {formState.languages.length}/{RESUME_LIMITS.maxLanguages}
            </span>
          </div>

          <div className="space-y-1.5">
            {formState.languages.map((lang, idx) => (
              <div key={`lang-input-${idx}`} className="flex items-center gap-1.5">
                <input
                  type="text"
                  aria-label={`Language ${idx + 1}`}
                  value={lang}
                  maxLength={RESUME_LIMITS.language}
                  onChange={(e) => handleUpdateLanguage(idx, e.target.value)}
                  className={INPUT_CLASS}
                />
                <button
                  type="button"
                  onClick={() => handleRemoveLanguage(idx)}
                  aria-label={`Remove language ${lang || idx + 1}`}
                  className="p-2 text-slate-400 hover:text-red-600 rounded-lg transition-colors cursor-pointer shrink-0 focus-visible:outline-2 focus-visible:outline-slate-900"
                >
                  <X className="w-4 h-4" aria-hidden="true" />
                </button>
              </div>
            ))}
          </div>

          {formState.languages.length < RESUME_LIMITS.maxLanguages ? (
            <div className="flex items-center gap-1.5">
              <input
                type="text"
                aria-label="Add a language"
                value={newLanguageDraft}
                maxLength={RESUME_LIMITS.language}
                onChange={(e) => setNewLanguageDraft(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    handleAddLanguage();
                  }
                }}
                placeholder="Add language (e.g. French)"
                className={INPUT_CLASS}
              />
              <button
                type="button"
                onClick={handleAddLanguage}
                disabled={!newLanguageDraft.trim()}
                className="min-h-[40px] px-3 rounded-xl border border-slate-300 bg-white text-xs font-semibold text-slate-800 hover:bg-slate-50 disabled:text-slate-300 disabled:border-slate-200 disabled:cursor-not-allowed transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-slate-900"
              >
                Add
              </button>
            </div>
          ) : null}
        </div>
      </section>

      <div className="border-t border-slate-100" />

      {/* 6. References (Toggleable) */}
      <section aria-labelledby="section-references" className="space-y-3">
        <div className="flex items-center justify-between gap-2">
          <h2 id="section-references" className="text-xs font-semibold text-slate-900">
            6. References
          </h2>
          <label className="inline-flex items-center gap-2 text-xs font-medium text-slate-600 cursor-pointer select-none">
            <span>Include</span>
            <input
              type="checkbox"
              checked={formState.showReferences}
              onChange={(e) => onUpdateField('showReferences', e.target.checked)}
              className="w-4 h-4 rounded border-slate-300 text-slate-900 accent-slate-900 cursor-pointer"
            />
          </label>
        </div>

        {formState.showReferences ? (
          <div className="space-y-2.5">
            {formState.references.map((ref, idx) => (
              <div
                key={ref.id}
                className="rounded-xl border border-slate-200 bg-slate-50/40 p-3 space-y-2"
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[11px] font-semibold text-slate-600">
                    Reference {idx + 1}
                  </span>
                  <button
                    type="button"
                    onClick={() => handleRemoveReference(ref.id)}
                    aria-label={`Remove reference ${idx + 1}`}
                    className="p-1 text-slate-400 hover:text-red-600 rounded transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-slate-900"
                  >
                    <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                  </button>
                </div>

                <input
                  type="text"
                  aria-label={`Reference ${idx + 1} name`}
                  value={ref.name}
                  maxLength={RESUME_LIMITS.referenceName}
                  onChange={(e) => handleUpdateReference(ref.id, 'name', e.target.value)}
                  placeholder="David Chen"
                  className={INPUT_CLASS}
                />
                <input
                  type="text"
                  aria-label={`Reference ${idx + 1} company and title`}
                  value={ref.companyRole}
                  maxLength={RESUME_LIMITS.referenceRole}
                  onChange={(e) =>
                    handleUpdateReference(ref.id, 'companyRole', e.target.value)
                  }
                  placeholder="Northstar Commerce / VP of Growth"
                  className={INPUT_CLASS}
                />
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-2">
                  <input
                    type="text"
                    aria-label={`Reference ${idx + 1} phone`}
                    value={ref.phone}
                    maxLength={RESUME_LIMITS.phone}
                    onChange={(e) => handleUpdateReference(ref.id, 'phone', e.target.value)}
                    placeholder="(415) 555-0148"
                    className={INPUT_CLASS}
                  />
                  <input
                    type="email"
                    aria-label={`Reference ${idx + 1} email`}
                    value={ref.email}
                    maxLength={RESUME_LIMITS.email}
                    onChange={(e) => handleUpdateReference(ref.id, 'email', e.target.value)}
                    placeholder="d.chen@northstarcommerce.com"
                    className={INPUT_CLASS}
                  />
                </div>
              </div>
            ))}

            {formState.references.length < RESUME_LIMITS.maxReferences ? (
              <button
                type="button"
                onClick={handleAddReference}
                className="w-full min-h-[38px] px-3 py-2 rounded-xl border border-dashed border-slate-300 text-xs font-medium text-slate-600 hover:text-slate-900 hover:border-slate-400 hover:bg-slate-50 transition-colors inline-flex items-center justify-center gap-1.5 cursor-pointer focus-visible:outline-2 focus-visible:outline-slate-900"
              >
                <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Add Reference</span>
              </button>
            ) : null}
          </div>
        ) : (
          <p className="text-xs text-slate-500">
            References section hidden to give your experience timeline extra breathing room.
          </p>
        )}
      </section>

      <div className="border-t border-slate-100" />

      {/* 7. Print Themes */}
      <section aria-labelledby="section-theme" className="space-y-3">
        <div className="flex items-center justify-between gap-2">
          <h2 id="section-theme" className="text-xs font-semibold text-slate-900">
            7. Print Themes
          </h2>
          <span className="text-[11px] text-slate-500 whitespace-nowrap">
            Live preview
          </span>
        </div>

        <div role="radiogroup" aria-label="Print theme" className="space-y-2.5">
          {THEME_OPTIONS.map((option) => {
            const isSelected = formState.themeId === option.id;
            return (
              <button
                key={option.id}
                type="button"
                role="radio"
                aria-checked={isSelected}
                onClick={() => onUpdateField('themeId', option.id as ThemeId)}
                className={`w-full p-3 rounded-xl border-2 text-left transition-colors flex items-center gap-3 cursor-pointer focus-visible:outline-2 focus-visible:outline-slate-900 ${
                  isSelected
                    ? 'border-slate-900 bg-slate-50/90 shadow-[0_1px_2px_rgba(15,23,42,0.06)]'
                    : 'border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50/50'
                }`}
              >
                <div
                  className="w-10 h-10 rounded-lg border border-slate-200 bg-white flex items-center justify-center shrink-0"
                  aria-hidden="true"
                >
                  <div className="flex items-center gap-1">
                    {option.swatchClasses.map((bgClass, idx) => (
                      <span
                        key={idx}
                        className={`w-2 h-5 rounded-xs border border-slate-900/10 block ${bgClass}`}
                      />
                    ))}
                  </div>
                </div>

                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2 text-xs">
                    <span className="font-semibold text-slate-900 whitespace-nowrap">
                      {option.name}
                    </span>
                    <span aria-hidden="true" className="text-slate-300">
                      ·
                    </span>
                    <span
                      className={`text-[11px] font-medium whitespace-nowrap ${
                        option.isPro ? 'text-slate-700' : 'text-slate-500'
                      }`}
                    >
                      {option.isPro ? 'Pro' : 'Free'}
                    </span>
                  </div>
                  <p className="mt-0.5 text-[11px] text-slate-500 leading-snug">
                    {option.description}
                  </p>
                </div>
              </button>
            );
          })}
        </div>
      </section>
    </>
  );
}
