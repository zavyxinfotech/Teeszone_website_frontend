import React, { useEffect, useState } from 'react';
import { CheckCircle2, Loader2, Save } from 'lucide-react';
import { fetchFormConfigs, saveFormConfig } from '@/services/adminV2Service';
import type { FormConfigRecord } from '@/types/adminDashboard';

const DEFAULT_FORMS: FormConfigRecord[] = [
  {
    form_key: 'school_uniform_enquiry',
    form_name: 'School Uniform Proposal Enquiry',
    page_path: '/school-uniform-enquiry',
    description: '2027–28 academic year institutional uniform proposal request form.',
    confirmation_message: 'Thank you! Your school uniform proposal request has been saved. Our institutional team will reach out shortly.',
    notify_emails: 'teeszoneoffice@gmail.com',
    is_active: true,
    fields: [
      { name: 'schoolName', label: 'School Name', type: 'text', required: true, enabled: true },
      { name: 'contactPerson', label: 'Contact Person & Designation', type: 'text', required: true, enabled: true },
      { name: 'mobileNumber', label: 'Mobile Number', type: 'tel', required: true, enabled: true },
      { name: 'cityDistrict', label: 'City / District', type: 'text', required: true, enabled: true },
      { name: 'uniformRequirements', label: 'Uniform Requirements', type: 'checkbox', required: true, enabled: true },
      { name: 'studentStrength', label: 'Student Strength', type: 'radio', required: true, enabled: true },
      { name: 'currentChallenges', label: 'Current Challenges', type: 'checkbox', required: false, enabled: true },
      { name: 'deliveryRequirement', label: 'Delivery Requirement', type: 'radio', required: true, enabled: true },
    ],
  },
  {
    form_key: 'contact_enquiry',
    form_name: 'Corporate & General Contact Form',
    page_path: '/contact',
    description: 'Corporate uniform, polo, blank apparel, and general bulk quotation form.',
    confirmation_message: 'Thank you! Your enquiry has been received by the TeesZone team.',
    notify_emails: 'teeszoneoffice@gmail.com',
    is_active: true,
    fields: [
      { name: 'name', label: 'Name', type: 'text', required: true, enabled: true },
      { name: 'phone', label: 'Mobile / WhatsApp', type: 'tel', required: true, enabled: true },
      { name: 'email', label: 'Email', type: 'email', required: true, enabled: true },
      { name: 'company', label: 'Company / Organisation', type: 'text', required: false, enabled: true },
      { name: 'requirementType', label: 'Requirement Type', type: 'select', required: true, enabled: true },
      { name: 'quantity', label: 'Approx. Quantity', type: 'number', required: true, enabled: true },
      { name: 'preferredContact', label: 'Preferred Contact', type: 'select', required: false, enabled: true },
      { name: 'message', label: 'Message', type: 'textarea', required: true, enabled: true },
    ],
  },
  {
    form_key: 'quick_quote_modal',
    form_name: 'Instant Factory Quote Modal',
    page_path: 'Global Modal (All Pages)',
    description: 'Quick quote popup triggered from Home, Products, and Category CTAs.',
    confirmation_message: 'Quote request received! Our team will reach out shortly.',
    notify_emails: 'teeszoneoffice@gmail.com',
    is_active: true,
    fields: [
      { name: 'name', label: 'Your Name', type: 'text', required: true, enabled: true },
      { name: 'phone', label: 'Phone Number', type: 'tel', required: true, enabled: true },
      { name: 'email', label: 'Email Address', type: 'email', required: true, enabled: true },
      { name: 'quantity', label: 'Estimated Order Quantity', type: 'select', required: false, enabled: true },
      { name: 'notes', label: 'Requirements / Notes', type: 'textarea', required: false, enabled: true },
    ],
  },
];

export const FormManagement: React.FC = () => {
  const [forms, setForms] = useState<FormConfigRecord[]>(DEFAULT_FORMS);
  const [selectedKey, setSelectedKey] = useState<string>('school_uniform_enquiry');
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState<string | null>(null);

  useEffect(() => {
    (async () => {
      try {
        const res = await fetchFormConfigs();
        if (res.forms.length > 0) {
          const merged = DEFAULT_FORMS.map((df) => res.forms.find((f) => f.form_key === df.form_key) || df);
          setForms(merged);
        }
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  const current = forms.find((f) => f.form_key === selectedKey) || forms[0];

  const updateCurrent = (patch: Partial<FormConfigRecord>) => {
    setForms((prev) => prev.map((f) => (f.form_key === current.form_key ? { ...f, ...patch } : f)));
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setFeedback(null);
    try {
      const res = await saveFormConfig({
        formKey: current.form_key,
        formName: current.form_name,
        pagePath: current.page_path,
        description: current.description,
        confirmationMessage: current.confirmation_message,
        notifyEmails: current.notify_emails,
        fields: current.fields,
        isActive: current.is_active,
      });
      setFeedback(res.message);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-4">
      <div>
        <h1 className="font-heading text-xl font-semibold text-[#0F172A]">Form Management</h1>
        <p className="text-[13px] text-slate-500">
          Configure form labels, mandatory/optional rules, field visibility, notification recipients, and confirmation messages.
        </p>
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
          <div className="space-y-2 rounded-2xl border border-[#E8DCD0] bg-white p-4 lg:col-span-4">
            {forms.map((f) => (
              <button
                key={f.form_key}
                type="button"
                onClick={() => setSelectedKey(f.form_key)}
                className={`w-full rounded-xl border p-3 text-left transition-colors ${
                  selectedKey === f.form_key
                    ? 'border-[#800020] bg-[#FDF2F4]'
                    : 'border-[#F1E7DC] hover:bg-[#FFFDF9]'
                }`}
              >
                <div className="text-[13.5px] font-medium text-[#0F172A]">{f.form_name}</div>
                <div className="text-[11.5px] text-slate-500">{f.page_path}</div>
              </button>
            ))}
          </div>

          <form onSubmit={handleSave} className="space-y-4 rounded-2xl border border-[#E8DCD0] bg-white p-5 lg:col-span-8">
            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-medium text-slate-600">Form Title</label>
                <input
                  type="text"
                  value={current.form_name}
                  onChange={(e) => updateCurrent({ form_name: e.target.value })}
                  className="w-full rounded-xl border border-[#E8DCD0] px-3 py-2 text-[13px]"
                />
              </div>
              <div>
                <label className="mb-1 block text-xs font-medium text-slate-600">Notification Emails</label>
                <input
                  type="text"
                  value={current.notify_emails}
                  onChange={(e) => updateCurrent({ notify_emails: e.target.value })}
                  className="w-full rounded-xl border border-[#E8DCD0] px-3 py-2 text-[13px]"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="mb-1 block text-xs font-medium text-slate-600">Confirmation Message</label>
                <textarea
                  rows={2}
                  value={current.confirmation_message}
                  onChange={(e) => updateCurrent({ confirmation_message: e.target.value })}
                  className="w-full rounded-xl border border-[#E8DCD0] px-3 py-2 text-[13px]"
                />
              </div>
            </div>

            <div>
              <div className="mb-2 text-xs font-semibold uppercase text-[#800020]">Form Fields Configuration</div>
              <div className="divide-y divide-[#F1E7DC] rounded-xl border border-[#E8DCD0]">
                {current.fields.map((field, idx) => (
                  <div key={field.name} className="flex flex-wrap items-center justify-between gap-3 px-3.5 py-2.5 text-[13px]">
                    <div className="flex-1 min-w-[160px]">
                      <input
                        type="text"
                        value={field.label}
                        onChange={(e) => {
                          const next = [...current.fields];
                          next[idx] = { ...field, label: e.target.value };
                          updateCurrent({ fields: next });
                        }}
                        className="w-full rounded-lg border border-[#E8DCD0] px-2.5 py-1 text-[13px]"
                      />
                    </div>
                    <span className="rounded bg-[#FDF9F3] px-2 py-0.5 text-[11px] text-slate-500">
                      {field.type}
                    </span>
                    <label className="flex items-center gap-1.5 text-[12px]">
                      <input
                        type="checkbox"
                        checked={field.required}
                        onChange={(e) => {
                          const next = [...current.fields];
                          next[idx] = { ...field, required: e.target.checked };
                          updateCurrent({ fields: next });
                        }}
                      />
                      Required
                    </label>
                    <label className="flex items-center gap-1.5 text-[12px]">
                      <input
                        type="checkbox"
                        checked={field.enabled}
                        onChange={(e) => {
                          const next = [...current.fields];
                          next[idx] = { ...field, enabled: e.target.checked };
                          updateCurrent({ fields: next });
                        }}
                      />
                      Enabled
                    </label>
                  </div>
                ))}
              </div>
            </div>

            <div className="flex justify-end">
              <button
                type="submit"
                disabled={saving}
                className="inline-flex items-center gap-2 rounded-xl bg-[#800020] px-5 py-2 text-[13px] font-medium text-white hover:bg-[#59061A]"
              >
                <Save className="h-4 w-4" />
                {saving ? 'Saving...' : 'Save Form Configuration'}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
