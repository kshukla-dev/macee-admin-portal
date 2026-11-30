'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { Topbar } from '@/components/Topbar';
import { ImagePicker } from '@/components/ImagePicker';
import { CustomSelect, SelectOption } from '@/components/CustomSelect';
import {
  Award,
  ArrowLeft,
  Check,
  AlertCircle,
  Loader2,
  Plus,
  X,
} from 'lucide-react';

export interface TestimonialItem {
  id: string;
  tag: string;
  title: string;
  text: string;
  image?: string;
  accent?: boolean;
  order?: number;
}

const DEFAULT_TAG_OPTIONS = [
  'Compliance Certification',
  'Industry Accreditation',
  'Quality & Safety Standard',
  'SNA NEN 4400-1',
  'Tech Sector Certification',
  'Client Certificate',
];

const ADD_CUSTOM_TAG_VALUE = '__ADD_CUSTOM_TAG__';

function formatTagTitleCase(value: string): string {
  return value.replace(/(^|\s|[&/\-])([a-z])/g, (_, sep, char) => sep + char.toUpperCase());
}

interface TestimonialFormProps {
  initialData?: TestimonialItem | null;
  isEdit?: boolean;
}

export function TestimonialForm({ initialData, isEdit = false }: TestimonialFormProps) {
  const router = useRouter();
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [clientsData, setClientsData] = useState<any>(null);

  // Form Fields
  const [title, setTitle] = useState(initialData?.title || '');
  const [tag, setTag] = useState(initialData?.tag || 'Compliance Certification');
  const [tagOptions, setTagOptions] = useState<string[]>(() => {
    const initial = [...DEFAULT_TAG_OPTIONS];
    if (
      initialData?.tag &&
      !initial.some((opt) => opt.toLowerCase() === initialData.tag!.toLowerCase())
    ) {
      initial.push(initialData.tag);
    }
    return initial;
  });
  const [isAddingCustomTag, setIsAddingCustomTag] = useState(false);
  const [editingTagOriginal, setEditingTagOriginal] = useState<string | null>(null);
  const [customTagInput, setCustomTagInput] = useState('');
  const [text, setText] = useState(initialData?.text || '');
  const [image, setImage] = useState(
    typeof initialData?.image === 'string'
      ? initialData.image
      : (initialData?.image as any)?.src || ''
  );

  // Load clients data and persisted certificate tags
  useEffect(() => {
    fetch('/api/clients')
      .then((res) => res.json())
      .then((data) => setClientsData(data.clients || {}))
      .catch((e) => console.error(e));

    fetch('/api/certificate-tags')
      .then((res) => res.json())
      .then((data) => {
        if (!Array.isArray(data.tags)) return;
        const loaded: string[] = [...data.tags];
        if (
          initialData?.tag &&
          !loaded.some((opt) => opt.toLowerCase() === initialData.tag!.toLowerCase())
        ) {
          loaded.push(initialData.tag);
        }
        setTagOptions(loaded);
      })
      .catch(() => {});
  }, [initialData?.tag]);

  const isDefaultTag = (opt: string) =>
    DEFAULT_TAG_OPTIONS.some((def) => def.toLowerCase() === opt.toLowerCase());

  const handleSaveCustomTag = async () => {
    const formatted = formatTagTitleCase(customTagInput.trim());
    if (!formatted) return;

    if (editingTagOriginal) {
      const oldName = editingTagOriginal;
      const hasNewAlready = tagOptions.some(
        (opt) => opt.toLowerCase() === formatted.toLowerCase() && opt.toLowerCase() !== oldName.toLowerCase()
      );
      const updated = tagOptions
        .map((opt) => (opt.toLowerCase() === oldName.toLowerCase() ? (hasNewAlready ? null : formatted) : opt))
        .filter((opt): opt is string => Boolean(opt));

      setTagOptions(updated);
      if (tag.toLowerCase() === oldName.toLowerCase()) {
        setTag(formatted);
      }

      try {
        await fetch('/api/certificate-tags', {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ oldName, newName: formatted }),
        });
      } catch {}
    } else {
      const existing = tagOptions.find(
        (opt) => opt.toLowerCase() === formatted.toLowerCase()
      );
      if (existing) {
        setTag(existing);
      } else {
        setTagOptions((prev) => [...prev, formatted]);
        setTag(formatted);
        try {
          await fetch('/api/certificate-tags', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ name: formatted }),
          });
        } catch {}
      }
    }

    setCustomTagInput('');
    setEditingTagOriginal(null);
    setIsAddingCustomTag(false);
  };

  const handleEditTagOption = (value: string) => {
    setEditingTagOriginal(value);
    setCustomTagInput(value);
    setIsAddingCustomTag(true);
  };

  const handleDeleteTagOption = async (value: string) => {
    const updated = tagOptions.filter((opt) => opt.toLowerCase() !== value.toLowerCase());
    setTagOptions(updated);
    if (tag.toLowerCase() === value.toLowerCase()) {
      setTag(updated[0] || '');
    }
    try {
      await fetch(`/api/certificate-tags?name=${encodeURIComponent(value)}`, {
        method: 'DELETE',
      });
    } catch {}
  };

  const selectTagOptions: SelectOption[] = [
    ...tagOptions.map((opt) => ({
      value: opt,
      label: opt,
      hideActions: isDefaultTag(opt),
    })),
    {
      value: ADD_CUSTOM_TAG_VALUE,
      label: 'Add New Category Tag...',
      icon: <Plus className="w-3.5 h-3.5 text-[#E30613]" />,
      hideActions: true,
    },
  ];

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!title.trim()) {
      setError('Please provide the certificate or company name.');
      return;
    }
    if (!text.trim()) {
      setError('Please provide the certificate description or details.');
      return;
    }

    try {
      setSaving(true);
      const existingList: TestimonialItem[] = Array.isArray(clientsData?.certifications)
        ? [...clientsData.certifications]
        : [];

      const resolvedTag =
        isAddingCustomTag && customTagInput.trim()
          ? formatTagTitleCase(customTagInput.trim())
          : tag.trim() || 'Compliance Certification';

      const newItem: TestimonialItem = {
        id: initialData?.id || `cert-${Date.now()}`,
        title: title.trim(),
        tag: resolvedTag,
        text: text.trim(),
        image: image.trim(),
        accent: false,
        order: initialData?.order || 1,
      };

      let updatedList: TestimonialItem[];
      if (isEdit && initialData?.id) {
        const idx = existingList.findIndex((i) => i.id === initialData.id);
        if (idx >= 0) {
          existingList[idx] = newItem;
          updatedList = existingList;
        } else {
          updatedList = [newItem, ...existingList];
        }
      } else {
        // New item placed at the very top
        updatedList = [newItem, ...existingList];
      }

      const updatedPayload = {
        ...clientsData,
        certifications: updatedList,
      };

      const res = await fetch('/api/clients', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updatedPayload),
      });

      const data = await res.json();
      if (res.ok && data.success) {
        router.push('/dashboard/clients');
        router.refresh();
      } else {
        setError(data.error || 'Failed to save testimonial.');
      }
    } catch (err) {
      setError('An error occurred while saving.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F0F2F5]">
      <Topbar backHref="/dashboard/clients" />

      <div className="p-4 sm:p-6 lg:p-10 max-w-[1440px] mx-auto space-y-6">
        {/* Page Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-4 border-b border-slate-200">
          <div>
            <h1 className="text-2xl sm:text-3xl font-serif text-[#111827] tracking-tight">
              {isEdit ? 'Edit Certificate' : 'Add New Certificate'}
            </h1>
            <p className="text-xs text-slate-500 mt-0.5">
              Official certificates, verified accreditations, and compliance standards on macee.com.
            </p>
          </div>

          <div className="flex items-center space-x-2.5">
            <Link
              href="/dashboard/clients"
              className="inline-flex items-center space-x-1.5 px-4 py-2.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-700 text-xs font-semibold shadow-2xs transition-all"
            >
              <span>Cancel</span>
            </Link>

            <button
              type="button"
              disabled={saving}
              onClick={handleSubmit}
              className="inline-flex items-center space-x-1.5 px-5 py-2.5 rounded-xl bg-[#E30613] hover:bg-[#b80510] text-white text-xs font-semibold shadow-xs transition-all disabled:opacity-50"
            >
              {saving ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <Check className="w-4 h-4" />
              )}
              <span>{saving ? 'Saving...' : isEdit ? 'Save Changes' : 'Save Certificate'}</span>
            </button>
          </div>
        </div>

        {error && (
          <div className="p-4 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs flex items-center space-x-2 animate-fadeIn">
            <AlertCircle className="w-4 h-4 shrink-0 text-rose-500" />
            <span className="font-semibold">{error}</span>
          </div>
        )}

        {/* Main Form Body */}
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {/* Left 2 Cols: Content Info */}
            <div className="md:col-span-2 bg-white rounded-2xl border border-slate-100 shadow-2xs p-6 sm:p-7 space-y-5">
              <h3 className="text-sm font-bold text-slate-900 border-b border-slate-100 pb-3">
                Certificate Details
              </h3>

              <div>
                <label className="block text-xs font-bold text-slate-800 mb-1.5">
                  Certificate / Standard / Company Name *
                </label>
                <input
                  type="text"
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g. SNA NEN 4400-1 / ISO 9001 / ASML Certified Partner"
                  className="w-full p-3 text-xs rounded-xl border border-slate-200 focus:outline-none focus:border-[#E30613] shadow-2xs"
                />
              </div>

              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="block text-xs font-bold text-slate-800">
                    Category Tag
                  </label>
                  {!isAddingCustomTag && (
                    <button
                      type="button"
                      onClick={() => {
                        setEditingTagOriginal(null);
                        setIsAddingCustomTag(true);
                        setCustomTagInput('');
                      }}
                      className="inline-flex items-center space-x-1 text-[11px] font-semibold text-[#E30613] hover:text-[#b80510] transition-colors cursor-pointer"
                    >
                      <Plus className="w-3 h-3" />
                      <span>Add New</span>
                    </button>
                  )}
                </div>

                {isAddingCustomTag ? (
                  <div className="flex items-center space-x-2">
                    <input
                      type="text"
                      autoFocus
                      value={customTagInput}
                      onChange={(e) =>
                        setCustomTagInput(formatTagTitleCase(e.target.value))
                      }
                      onKeyDown={(e) => {
                        if (e.key === 'Enter') {
                          e.preventDefault();
                          handleSaveCustomTag();
                        } else if (e.key === 'Escape') {
                          e.preventDefault();
                          setIsAddingCustomTag(false);
                          setEditingTagOriginal(null);
                          setCustomTagInput('');
                        }
                      }}
                      placeholder={
                        editingTagOriginal ? 'Rename category tag...' : 'e.g. ISO 27001 Certified'
                      }
                      className="flex-1 p-2.5 text-xs rounded-xl border border-[#E30613] focus:outline-none focus:ring-2 focus:ring-[#E30613]/25 shadow-2xs"
                    />
                    <button
                      type="button"
                      onClick={handleSaveCustomTag}
                      disabled={!customTagInput.trim()}
                      className="px-3 py-2.5 rounded-xl bg-[#E30613] hover:bg-[#b80510] text-white text-xs font-semibold shadow-2xs transition-all disabled:opacity-40 cursor-pointer shrink-0"
                    >
                      {editingTagOriginal ? 'Save' : 'Add'}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setIsAddingCustomTag(false);
                        setEditingTagOriginal(null);
                        setCustomTagInput('');
                      }}
                      title="Cancel"
                      aria-label="Cancel tag edit"
                      className="p-2.5 rounded-xl border border-slate-200 bg-white hover:bg-slate-50 text-slate-500 hover:text-slate-700 transition-all cursor-pointer shrink-0"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ) : (
                  <CustomSelect
                    value={tag}
                    onChange={(val) => {
                      if (val === ADD_CUSTOM_TAG_VALUE) {
                        setEditingTagOriginal(null);
                        setIsAddingCustomTag(true);
                        setCustomTagInput('');
                      } else {
                        setTag(val);
                      }
                    }}
                    options={selectTagOptions}
                    onEditOption={handleEditTagOption}
                    onDeleteOption={handleDeleteTagOption}
                  />
                )}
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-800 mb-1.5">
                  Certificate Description / Scope *
                </label>
                <textarea
                  rows={6}
                  required
                  value={text}
                  onChange={(e) => setText(e.target.value)}
                  placeholder="Paste the verified certificate details, scope, or accreditation description..."
                  className="w-full p-3.5 text-xs rounded-xl border border-slate-200 text-slate-800 focus:outline-none focus:border-[#E30613] shadow-2xs leading-relaxed"
                />
              </div>
            </div>

            {/* Right 1 Col: Logo / Image & Live Preview */}
            <div className="bg-white rounded-2xl border border-slate-100 shadow-2xs p-6 space-y-5 flex flex-col justify-between">
              <div>
                <h3 className="text-sm font-bold text-slate-900 border-b border-slate-100 pb-3 mb-4">
                  Certificate Logo / Badge
                </h3>

                {/* Preview Box */}
                <div className="flex flex-col items-center justify-center p-4 bg-slate-50 rounded-xl border border-slate-100 mb-4 h-32">
                  {image ? (
                    <img
                      src={image}
                      alt={title || 'Logo'}
                      className="max-h-20 max-w-full object-contain"
                      onError={(e) => {
                        (e.currentTarget as HTMLImageElement).src = '/uploads/favicon-96x96.png';
                      }}
                    />
                  ) : (
                    <div className="text-center text-slate-400">
                      <Award className="w-8 h-8 mx-auto mb-1 opacity-50" />
                      <span className="text-[11px]">No logo / badge uploaded</span>
                    </div>
                  )}
                </div>

                <div>
                  <ImagePicker
                    value={image}
                    onChange={(val) => setImage(val)}
                    hideLabel={true}
                    hidePreviewThumbnail={true}
                    helperText=""
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Form Actions Footer */}
          <div className="flex items-center justify-between pt-2">
            <button
              type="button"
              onClick={() => router.back()}
              className="inline-flex items-center space-x-1.5 px-6 py-2.5 rounded-xl bg-[#ffffff] text-xs font-bold shadow-xs transition-all disabled:opacity-50 cursor-pointer"
            >
              <span>Back</span>
            </button>

            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center space-x-1.5 px-6 py-2.5 rounded-xl bg-[#E30613] hover:bg-[#b80510] text-white text-xs font-bold shadow-xs transition-all disabled:opacity-50"
            >
              {saving ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <Check className="w-4 h-4" />
              )}
              <span>{saving ? 'Saving...' : isEdit ? 'Save Changes' : 'Save Certificate'}</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
