import React, { useEffect, useState } from 'react';
import {
  ArrowDown,
  ArrowUp,
  CheckCircle2,
  Eye,
  EyeOff,
  History,
  Loader2,
  RotateCcw,
  Save,
  Send,
} from 'lucide-react';
import {
  fetchCmsRevisions,
  fetchCmsSections,
  reorderCmsSections,
  restoreCmsRevision,
  saveCmsSection,
  toggleCmsSection,
} from '@/services/adminV2Service';
import type { CmsRevisionRecord, CmsSectionRecord } from '@/types/adminDashboard';

interface WebsiteContentManagerProps {
  activePage: string;
  onSelectPage: (page: string) => void;
}

const CMS_PAGES = [
  { key: 'home', label: 'Homepage', previewPath: '/' },
  { key: 'about', label: 'About Us', previewPath: '/about' },
  { key: 'school-uniforms', label: 'School Uniforms', previewPath: '/school-uniforms' },
  { key: 'corporate', label: 'Corporate Uniforms', previewPath: '/category/corporate-uniforms' },
  { key: 'contact', label: 'Contact Us', previewPath: '/contact' },
  { key: 'footer', label: 'Footer & Nav', previewPath: '/' },
];

const DEFAULT_BLUEPRINTS: Record<string, { sectionKey: string; title: string; fields: Record<string, string> }[]> = {
  home: [
    {
      sectionKey: 'hero',
      title: 'Hero Banner Section',
      fields: {
        heading: 'Custom Corporate Polo T-Shirts & Uniforms',
        description: 'Direct Tiruppur manufacturer for businesses, institutions, and events.',
        ctaLabel: 'Request a Bulk Quote',
        ctaLink: '/contact',
        heroImage: '/assets/images/home/hero-banner.webp',
      },
    },
    {
      sectionKey: 'about_preview',
      title: 'About Preview (More Than Just T-Shirts)',
      fields: {
        heading: 'More Than Just T-Shirts',
        description: 'Precision apparel manufacturing with consistent GSM, fabric quality, and on-time delivery.',
        ctaLabel: 'Our Story',
        ctaLink: '/about',
      },
    },
    {
      sectionKey: 'why_choose',
      title: 'Why Choose TeesZone',
      fields: {
        heading: 'Why Leading Brands Choose TeesZone',
        description: 'In-house knitting, dyeing, embroidery, and strict quality control.',
      },
    },
    {
      sectionKey: 'bottom_cta',
      title: 'Bottom Quote Banner',
      fields: {
        heading: "Let's Create Your Custom T-Shirts",
        description: 'Partner with TeesZone for high-quality, stylish and affordable T-shirts, uniforms and custom apparel.',
        ctaLabel: 'Get Instant Quote',
      },
    },
  ],
  about: [
    {
      sectionKey: 'hero',
      title: 'About Hero Section',
      fields: {
        heading: 'Corporate Apparel & Uniform Specialist',
        description: 'TeesZone Clothing Private Limited — crafted in Tiruppur & Erode, Tamil Nadu.',
        ctaLabel: 'Explore Products',
      },
    },
    {
      sectionKey: 'vision_mission',
      title: 'Vision & Mission',
      fields: {
        visionTitle: 'Our Vision',
        visionText: 'To be India’s most trusted custom apparel & institutional uniform partner.',
        missionTitle: 'Our Mission',
        missionText: 'Deliver consistent fabric quality, custom branding, and reliable timelines.',
      },
    },
    {
      sectionKey: 'stats',
      title: 'Company Statistics',
      fields: {
        clientsCount: '500+',
        clientsLabel: 'Corporate & Institutional Clients',
        yearsCount: '10+',
        yearsLabel: 'Years Manufacturing Excellence',
      },
    },
  ],
  'school-uniforms': [
    {
      sectionKey: 'hero',
      title: 'School Uniforms Hero',
      fields: {
        academicYear: 'SCHOOL UNIFORMS 2027–28',
        heading: 'Customised School Uniforms Built for Daily Comfort',
        description: 'Regular uniforms, sports & house T-shirts, and event apparel for schools.',
        ctaLabel: 'Request School Proposal',
        ctaLink: '/school-uniform-enquiry',
      },
    },
    {
      sectionKey: 'how_it_works',
      title: 'How It Works',
      fields: {
        heading: 'Simple 4-Step School Uniform Process',
        description: 'From fabric sampling and size trials to planned pre-reopening delivery.',
      },
    },
    {
      sectionKey: 'why_teeszone',
      title: 'Why Choose TeesZone (Schools)',
      fields: {
        heading: 'Why Schools Trust TeesZone',
        description: 'Consistent fabric batches, zero colour fading, and dedicated institutional support.',
      },
    },
  ],
  corporate: [
    {
      sectionKey: 'hero',
      title: 'Corporate Uniforms Hero',
      fields: {
        heading: 'Custom Corporate Uniforms & Polo T-Shirts',
        description: 'Tailored workplace apparel with logo embroidery, screen, and DTF printing.',
        ctaLabel: 'Request Corporate Quote',
      },
    },
    {
      sectionKey: 'customization',
      title: 'Customization & Branding Info',
      fields: {
        heading: 'Precision Logo Embroidery & Printing',
        description: 'High-density embroidery, breathable pique polos, and brand-matched Pantone shades.',
      },
    },
  ],
  contact: [
    {
      sectionKey: 'contact_details',
      title: 'Contact Page Details',
      fields: {
        heading: 'Contact TeesZone',
        phone: '+91 75500 67704',
        email: 'info@teeszone.in',
        address: '#2155, Fortune City, Global Market – Texvalley, Chithode, Erode – 638 102, Tamil Nadu, India.',
        hours: 'Monday – Saturday, 9:00 AM – 7:00 PM IST',
      },
    },
  ],
  footer: [
    {
      sectionKey: 'footer_main',
      title: 'Footer Company & Socials',
      fields: {
        companyName: 'TEESZONE CLOTHING PRIVATE LIMITED',
        copyright: '© 2026 TeesZone Clothing Private Limited. All rights reserved.',
        instagram: 'https://www.instagram.com/teeszoneindia',
        facebook: 'https://www.facebook.com/teeszoneindia',
        youtube: 'https://youtube.com/@teeszoneindia',
        linkedin: 'https://www.linkedin.com/company/teeszone/',
      },
    },
  ],
};

function prettifyFieldLabel(key: string): string {
  return key
    .replace(/([A-Z])/g, ' $1')
    .replace(/_/g, ' ')
    .replace(/^\w/, (c) => c.toUpperCase());
}

export const WebsiteContentManager: React.FC<WebsiteContentManagerProps> = ({
  activePage,
  onSelectPage,
}) => {
  const [sections, setSections] = useState<CmsSectionRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedKey, setSelectedKey] = useState<string>('');
  const [formFields, setFormFields] = useState<Record<string, string>>({});
  const [sectionTitle, setSectionTitle] = useState('');
  const [isEnabled, setIsEnabled] = useState(true);
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);
  const [revisions, setRevisions] = useState<CmsRevisionRecord[]>([]);
  const [showRevisions, setShowRevisions] = useState(false);

  const loadPage = async () => {
    setLoading(true);
    setFeedback(null);
    try {
      const res = await fetchCmsSections(activePage);
      const dbSections = res.sections;
      const blueprints = DEFAULT_BLUEPRINTS[activePage] || [];

      const merged: CmsSectionRecord[] = [...dbSections];
      blueprints.forEach((bp, idx) => {
        if (!merged.some((s) => s.section_key === bp.sectionKey)) {
          merged.push({
            id: -(idx + 1),
            page_key: activePage,
            section_key: bp.sectionKey,
            title: bp.title,
            content: bp.fields,
            draft: null,
            is_enabled: true,
            sort_order: idx + 1,
            published_at: null,
            updated_at: '',
          });
        }
      });

      setSections(merged);
      if (merged.length > 0) {
        selectSection(merged[0]);
      } else {
        setSelectedKey('');
        setFormFields({});
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void loadPage();
  }, [activePage]);

  const selectSection = (sec: CmsSectionRecord) => {
    setSelectedKey(sec.section_key);
    setSectionTitle(sec.title);
    setIsEnabled(sec.is_enabled);
    const source = sec.draft || sec.content || {};
    const flat: Record<string, string> = {};
    Object.entries(source).forEach(([k, v]) => {
      flat[k] = typeof v === 'string' ? v : JSON.stringify(v);
    });
    setFormFields(flat);
    setShowRevisions(false);
  };

  const currentSection = sections.find((s) => s.section_key === selectedKey);

  const handleSave = async (action: 'save_draft' | 'publish') => {
    if (!currentSection) return;
    setSaving(true);
    setFeedback(null);
    try {
      const res = await saveCmsSection({
        action,
        pageKey: activePage,
        sectionKey: currentSection.section_key,
        title: sectionTitle,
        content: formFields,
        isEnabled,
        sortOrder: currentSection.sort_order,
      });
      setFeedback(res.message);
      await loadPage();
    } finally {
      setSaving(false);
    }
  };

  const handleMove = async (idx: number, dir: -1 | 1) => {
    const target = idx + dir;
    if (target < 0 || target >= sections.length) return;
    const copy = [...sections];
    const [moved] = copy.splice(idx, 1);
    copy.splice(target, 0, moved);
    setSections(copy);
    const realIds = copy.filter((s) => s.id > 0).map((s) => s.id);
    if (realIds.length > 0) {
      await reorderCmsSections(realIds);
    }
  };

  const handleLoadRevisions = async () => {
    if (!currentSection || currentSection.id <= 0) return;
    const res = await fetchCmsRevisions(currentSection.id);
    setRevisions(res.revisions);
    setShowRevisions(true);
  };

  const pageMeta = CMS_PAGES.find((p) => p.key === activePage) || CMS_PAGES[0];

  return (
    <div className="space-y-4">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="font-heading text-xl font-semibold text-[#0F172A]">Website Content Editor</h1>
          <p className="text-[13px] text-slate-500">
            Edit website headings, descriptions, CTAs, and images without touching code.
          </p>
        </div>
        <a
          href={pageMeta.previewPath}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-2 rounded-xl border border-[#E8DCD0] bg-white px-4 py-2 text-[13px] font-medium text-[#59061A] hover:bg-[#FDF9F3]"
        >
          <Eye className="h-4 w-4" />
          Preview {pageMeta.label}
        </a>
      </div>

      {/* Page Selector */}
      <div className="flex flex-wrap gap-1.5 rounded-2xl border border-[#E8DCD0] bg-white p-1.5">
        {CMS_PAGES.map((p) => (
          <button
            key={p.key}
            type="button"
            onClick={() => onSelectPage(p.key)}
            className={`rounded-xl px-3.5 py-1.5 text-[12.5px] font-medium ${
              activePage === p.key ? 'bg-[#800020] text-white' : 'text-slate-600 hover:bg-[#FDF9F3]'
            }`}
          >
            {p.label}
          </button>
        ))}
      </div>

      {feedback && (
        <div className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-2.5 text-[13px] text-emerald-800">
          <CheckCircle2 className="h-4 w-4" />
          <span>{feedback}</span>
        </div>
      )}

      {loading ? (
        <div className="flex justify-center py-16">
          <Loader2 className="h-7 w-7 animate-spin text-[#800020]" />
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
          {/* Left: Section List */}
          <div className="space-y-2 rounded-2xl border border-[#E8DCD0] bg-white p-4 lg:col-span-4">
            <div className="mb-2 text-xs font-semibold uppercase tracking-wider text-[#800020]">
              Page Sections
            </div>
            {sections.map((sec, idx) => (
              <div
                key={sec.section_key}
                onClick={() => selectSection(sec)}
                className={`flex cursor-pointer items-center justify-between gap-2 rounded-xl border p-3 transition-colors ${
                  selectedKey === sec.section_key
                    ? 'border-[#800020] bg-[#FDF2F4]'
                    : 'border-[#F1E7DC] hover:bg-[#FFFDF9]'
                }`}
              >
                <div className="min-w-0">
                  <div className="truncate text-[13px] font-medium text-[#0F172A]">{sec.title}</div>
                  <div className="flex items-center gap-2 text-[11px] text-slate-500">
                    <span>{sec.is_enabled ? 'Visible' : 'Hidden'}</span>
                    {sec.draft && <span className="text-amber-700 font-medium">• Draft</span>}
                  </div>
                </div>
                <div className="flex items-center gap-1" onClick={(e) => e.stopPropagation()}>
                  <button
                    type="button"
                    onClick={() => void handleMove(idx, -1)}
                    className="rounded p-1 text-slate-400 hover:bg-white hover:text-[#59061A]"
                    title="Move Up"
                  >
                    <ArrowUp className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => void handleMove(idx, 1)}
                    className="rounded p-1 text-slate-400 hover:bg-white hover:text-[#59061A]"
                    title="Move Down"
                  >
                    <ArrowDown className="h-3.5 w-3.5" />
                  </button>
                  {sec.id > 0 && (
                    <button
                      type="button"
                      onClick={async () => {
                        await toggleCmsSection(sec.id, !sec.is_enabled);
                        await loadPage();
                      }}
                      className="rounded p-1 text-slate-400 hover:bg-white hover:text-[#59061A]"
                      title={sec.is_enabled ? 'Hide Section' : 'Show Section'}
                    >
                      {sec.is_enabled ? <Eye className="h-3.5 w-3.5" /> : <EyeOff className="h-3.5 w-3.5" />}
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>

          {/* Right: Visual Form Editor */}
          <div className="rounded-2xl border border-[#E8DCD0] bg-white p-5 lg:col-span-8">
            {currentSection ? (
              <div className="space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#F1E7DC] pb-3">
                  <div>
                    <h2 className="text-[16px] font-semibold text-[#0F172A]">{sectionTitle}</h2>
                    <span className="text-[11.5px] text-slate-500">
                      Section ID: {currentSection.section_key}
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    {currentSection.id > 0 && (
                      <button
                        type="button"
                        onClick={() => void handleLoadRevisions()}
                        className="inline-flex items-center gap-1.5 rounded-xl border border-[#E8DCD0] px-3 py-1.5 text-[12px] text-[#59061A] hover:bg-[#FDF9F3]"
                      >
                        <History className="h-3.5 w-3.5" />
                        Version History
                      </button>
                    )}
                    <label className="flex items-center gap-2 text-[12.5px] text-[#0F172A]">
                      <input
                        type="checkbox"
                        checked={isEnabled}
                        onChange={(e) => setIsEnabled(e.target.checked)}
                      />
                      Enabled on Website
                    </label>
                  </div>
                </div>

                <div className="space-y-3.5">
                  {Object.entries(formFields).map(([key, val]) => {
                    const isLong = val.length > 90 || key.toLowerCase().includes('description') || key.toLowerCase().includes('text');
                    return (
                      <div key={key}>
                        <label className="mb-1 block text-xs font-medium text-slate-600">
                          {prettifyFieldLabel(key)}
                        </label>
                        {isLong ? (
                          <textarea
                            rows={3}
                            value={val}
                            onChange={(e) => setFormFields({ ...formFields, [key]: e.target.value })}
                            className="w-full rounded-xl border border-[#E8DCD0] bg-[#FFFDF9] px-3.5 py-2 text-[13.5px] focus:border-[#800020] focus:bg-white focus:outline-none"
                          />
                        ) : (
                          <input
                            type="text"
                            value={val}
                            onChange={(e) => setFormFields({ ...formFields, [key]: e.target.value })}
                            className="w-full rounded-xl border border-[#E8DCD0] bg-[#FFFDF9] px-3.5 py-2 text-[13.5px] focus:border-[#800020] focus:bg-white focus:outline-none"
                          />
                        )}
                      </div>
                    );
                  })}
                </div>

                <div className="flex flex-wrap items-center justify-end gap-2.5 border-t border-[#F1E7DC] pt-4">
                  <button
                    type="button"
                    disabled={saving}
                    onClick={() => void handleSave('save_draft')}
                    className="inline-flex items-center gap-2 rounded-xl border border-[#E8DCD0] bg-white px-4 py-2 text-[13px] font-medium text-[#0F172A] hover:bg-[#FDF9F3] disabled:opacity-50"
                  >
                    <Save className="h-4 w-4 text-[#800020]" />
                    Save Draft
                  </button>
                  <button
                    type="button"
                    disabled={saving}
                    onClick={() => void handleSave('publish')}
                    className="inline-flex items-center gap-2 rounded-xl bg-[#800020] px-5 py-2 text-[13px] font-medium text-white hover:bg-[#59061A] disabled:opacity-50"
                  >
                    <Send className="h-4 w-4" />
                    {saving ? 'Publishing...' : 'Publish Changes'}
                  </button>
                </div>

                {showRevisions && (
                  <div className="mt-4 rounded-xl border border-[#E8DCD0] bg-[#FFFDF9] p-4">
                    <div className="mb-2 text-xs font-semibold uppercase text-[#800020]">
                      Saved Versions
                    </div>
                    {revisions.length === 0 ? (
                      <p className="text-[12.5px] text-slate-500">No previous versions found.</p>
                    ) : (
                      <div className="space-y-2">
                        {revisions.map((rev) => (
                          <div
                            key={rev.id}
                            className="flex items-center justify-between rounded-lg border border-[#F1E7DC] bg-white px-3 py-2 text-[12px]"
                          >
                            <div>
                              <span className="font-medium capitalize text-[#0F172A]">{rev.action}</span>{' '}
                              by {rev.created_by_name || 'Admin'} • {rev.created_at}
                            </div>
                            <button
                              type="button"
                              onClick={async () => {
                                await restoreCmsRevision(rev.id);
                                setFeedback('Previous version restored and published.');
                                await loadPage();
                              }}
                              className="inline-flex items-center gap-1 rounded-lg border border-[#E8DCD0] px-2.5 py-1 text-[#800020] hover:bg-[#FDF2F4]"
                            >
                              <RotateCcw className="h-3 w-3" /> Restore
                            </button>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}
              </div>
            ) : (
              <p className="py-12 text-center text-[13px] text-slate-400">Select a section to edit.</p>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
