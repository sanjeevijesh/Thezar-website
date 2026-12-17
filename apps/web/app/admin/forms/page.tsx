'use client';

import React, { useEffect, useState } from 'react';
import { Plus, Trash2, ArrowUp, ArrowDown, CheckCircle2 } from 'lucide-react';
import { AdminShell } from '@/components/AdminShell';
import type { FormFieldDefinition, FormFieldType, ThezarEvent } from '@/lib/types';

const FIELD_TYPES: FormFieldType[] = [
  'SHORT_TEXT',
  'PARAGRAPH',
  'FULL_NAME',
  'EMAIL',
  'MOBILE',
  'NUMBER',
  'DATE',
  'DROPDOWN',
  'RADIO',
  'MULTI_CHOICE',
  'CHECKBOXES',
  'ADDRESS',
  'STATE',
  'DISTRICT',
  'FILE_UPLOAD',
  'TEAM_MEMBERS',
  'CONSENT',
  'INFO_HEADING',
  'SECTION_DIVIDER',
];

export default function AdminFormBuilderPage() {
  const [events, setEvents] = useState<ThezarEvent[]>([]);
  const [selectedEventId, setSelectedEventId] = useState('');
  const [formName, setFormName] = useState('');
  const [allowTeam, setAllowTeam] = useState(false);
  const [versionNum, setVersionNum] = useState(1);
  const [fields, setFields] = useState<FormFieldDefinition[]>([]);
  const [saving, setSaving] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const paramEvt = params.get('eventId');
    fetch('/api/events?scope=admin')
      .then((r) => r.json())
      .then((d) => {
        if (d?.events?.length) {
          setEvents(d.events);
          setSelectedEventId(paramEvt || d.events[0].id);
        }
      });
  }, []);

  useEffect(() => {
    if (!selectedEventId) return;
    fetch(`/api/forms/${selectedEventId}`)
      .then((r) => r.json())
      .then((d) => {
        if (d?.form) {
          setFormName(d.form.name);
          setAllowTeam(Boolean(d.form.allowTeam));
          setVersionNum(d.form.activeVersionNumber || 1);
          setFields(d.form.fields || []);
        } else {
          const evt = events.find((e) => e.id === selectedEventId);
          setFormName(`${evt?.name || 'Event'} Registration Form`);
          setVersionNum(1);
          setFields([]);
        }
      });
  }, [selectedEventId, events]);

  const addField = () => {
    const idx = fields.length + 1;
    setFields([
      ...fields,
      {
        id: `fld-${Date.now()}`,
        fieldKey: `custom_field_${idx}`,
        fieldType: 'SHORT_TEXT',
        label: `Question ${idx}`,
        tamilLabel: '',
        placeholder: '',
        isRequired: false,
        options: [],
        stepNumber: 2,
        displayOrder: idx,
      },
    ]);
  };

  const moveField = (idx: number, dir: -1 | 1) => {
    const target = idx + dir;
    if (target < 0 || target >= fields.length) return;
    const next = [...fields];
    const [item] = next.splice(idx, 1);
    next.splice(target, 0, item);
    setFields(next);
  };

  const saveForm = async () => {
    if (!selectedEventId) return;
    setSaving(true);
    setNotice(null);
    const res = await fetch(`/api/forms/${selectedEventId}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        name: formName,
        allowTeam,
        fields,
      }),
    });
    const d = await res.json();
    setSaving(false);
    if (d?.success) {
      setVersionNum(d.form.activeVersionNumber);
      setNotice(`Registration form published as Version ${d.form.activeVersionNumber}. Existing submissions remain preserved.`);
    }
  };

  return (
    <AdminShell>
      <div className="w-full space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <span className="inline-flex items-center px-2.5 py-0.5 rounded-[6px] bg-[#FCF1D9] text-[#805A12] text-[11px] font-bold uppercase tracking-[0.12em]">
              DYNAMIC FORM BUILDER
            </span>
            <h1 className="font-heading text-2xl sm:text-3xl font-bold text-[#171717] tracking-tight mt-1.5">
              Event Registration Form Builder
            </h1>
          </div>
          <select
            value={selectedEventId}
            onChange={(e) => setSelectedEventId(e.target.value)}
            className="px-3.5 py-2.5 rounded-[8px] bg-white border border-[#E2E8F0] focus:border-[#292929] focus:outline-none text-sm font-medium text-[#171717]"
          >
            {events.map((e) => (
              <option key={e.id} value={e.id}>
                {e.name} ({e.code})
              </option>
            ))}
          </select>
        </div>

        {notice && (
          <div className="p-3.5 rounded-[8px] bg-[#DCFCE7] border border-[#15803D]/30 text-[#15803D] text-sm flex gap-2">
            <CheckCircle2 className="w-4 h-4 shrink-0 mt-0.5" />
            <span>{notice}</span>
          </div>
        )}

        <div className="bg-white rounded-[12px] p-6 border border-[#E2E8F0] shadow-[0_1px_3px_rgba(0,0,0,0.04)] space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex-1 min-w-[220px] space-y-1">
              <label className="text-xs font-semibold text-[#171717]">Form Title (Active Version v{versionNum})</label>
              <input
                value={formName}
                onChange={(e) => setFormName(e.target.value)}
                className="w-full px-3.5 py-2 rounded-[8px] border border-[#E2E8F0] focus:border-[#292929] focus:outline-none text-sm"
              />
            </div>
            <label className="inline-flex items-center gap-2 text-sm text-[#171717] cursor-pointer pt-5">
              <input type="checkbox" checked={allowTeam} onChange={(e) => setAllowTeam(e.target.checked)} className="accent-[#292929]" />
              <span>Enable Team Details</span>
            </label>
          </div>

          <div className="space-y-3 pt-2">
            {fields.length === 0 ? (
              <p className="text-sm text-[#64748B] py-6 text-center bg-[#FAFAFA] border border-[#E2E8F0] rounded-[10px]">
                No custom questions yet. Add fields below to customize this event&apos;s registration form.
              </p>
            ) : (
              fields.map((f, idx) => (
                <div key={f.id} className="p-4 rounded-[10px] bg-[#FAFAFA] border border-[#E2E8F0] space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-xs font-mono font-bold text-[#171717]">
                      #{idx + 1} • {f.fieldKey}
                    </span>
                    <div className="flex items-center gap-1.5">
                      <button type="button" onClick={() => moveField(idx, -1)} className="p-1.5 rounded-[6px] bg-white border border-[#E2E8F0] hover:bg-[#F5F5F5] cursor-pointer" aria-label="Move up">
                        <ArrowUp className="w-3.5 h-3.5 text-[#292929]" />
                      </button>
                      <button type="button" onClick={() => moveField(idx, 1)} className="p-1.5 rounded-[6px] bg-white border border-[#E2E8F0] hover:bg-[#F5F5F5] cursor-pointer" aria-label="Move down">
                        <ArrowDown className="w-3.5 h-3.5 text-[#292929]" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setFields(fields.filter((_, i) => i !== idx))}
                        className="p-1.5 rounded-[6px] bg-white border border-[#E2E8F0] hover:bg-[#FEE2E2] text-[#DC2626] cursor-pointer transition-colors"
                        aria-label="Delete field"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <input
                      placeholder="Field Label *"
                      value={f.label}
                      onChange={(e) => {
                        const next = [...fields];
                        next[idx].label = e.target.value;
                        setFields(next);
                      }}
                      className="px-3.5 py-2 rounded-[8px] bg-white border border-[#E2E8F0] focus:border-[#292929] focus:outline-none text-sm"
                    />
                    <input
                      placeholder="Tamil Label (Optional)"
                      value={f.tamilLabel || ''}
                      onChange={(e) => {
                        const next = [...fields];
                        next[idx].tamilLabel = e.target.value;
                        setFields(next);
                      }}
                      className="px-3.5 py-2 rounded-[8px] bg-white border border-[#E2E8F0] focus:border-[#292929] focus:outline-none text-sm"
                    />
                    <select
                      value={f.fieldType}
                      onChange={(e) => {
                        const next = [...fields];
                        next[idx].fieldType = e.target.value as FormFieldType;
                        setFields(next);
                      }}
                      className="px-3.5 py-2 rounded-[8px] bg-white border border-[#E2E8F0] focus:border-[#292929] focus:outline-none text-sm"
                    >
                      {FIELD_TYPES.map((ft) => (
                        <option key={ft} value={ft}>{ft}</option>
                      ))}
                    </select>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 items-center">
                    <input
                      placeholder="Placeholder / Help Text"
                      value={f.placeholder || ''}
                      onChange={(e) => {
                        const next = [...fields];
                        next[idx].placeholder = e.target.value;
                        setFields(next);
                      }}
                      className="px-3.5 py-2 rounded-[8px] bg-white border border-[#E2E8F0] focus:border-[#292929] focus:outline-none text-xs"
                    />
                    {['DROPDOWN', 'RADIO', 'MULTI_CHOICE', 'CHECKBOXES'].includes(f.fieldType) && (
                      <input
                        placeholder="Comma-separated options"
                        value={(f.options || []).join(', ')}
                        onChange={(e) => {
                          const next = [...fields];
                          next[idx].options = e.target.value.split(',').map((s) => s.trim()).filter(Boolean);
                          setFields(next);
                        }}
                        className="px-3.5 py-2 rounded-[8px] bg-white border border-[#E2E8F0] focus:border-[#292929] focus:outline-none text-xs"
                      />
                    )}
                    <label className="inline-flex items-center gap-2 text-xs font-semibold text-[#171717] cursor-pointer">
                      <input
                        type="checkbox"
                        checked={f.isRequired}
                        onChange={(e) => {
                          const next = [...fields];
                          next[idx].isRequired = e.target.checked;
                          setFields(next);
                        }}
                        className="accent-[#292929]"
                      />
                      <span>Required Field</span>
                    </label>
                  </div>
                </div>
              ))
            )}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-[#E2E8F0]">
            <button
              type="button"
              onClick={addField}
              className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-[8px] border border-[#E2E8F0] hover:border-[#CBD5E1] text-[#292929] hover:bg-[#FAFAFA] text-xs font-semibold cursor-pointer transition-colors"
            >
              <Plus className="w-4 h-4" />
              Add Question Field
            </button>
            <button
              type="button"
              disabled={saving}
              onClick={saveForm}
              className="px-6 py-2.5 rounded-[8px] bg-[#E9B44C] hover:bg-[#D9A339] text-[#171717] text-sm font-semibold cursor-pointer transition-colors"
            >
              {saving ? 'Publishing...' : 'Publish New Form Version'}
            </button>
          </div>
        </div>
      </div>
    </AdminShell>
  );
}
