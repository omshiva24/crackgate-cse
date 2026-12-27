'use client';
import { judge } from './judge';

// The answer controls for one question. Value: 'B' (MCQ), 'AC' (MSQ), '12.5' (NAT).
export default function Answer({ q, value, onChange, checked, disabled }) {
  const ok = checked ? judge(q.a, value) : null;
  if (q.t === 'NAT') {
    const press = k => { if (disabled) return; let v = value || ''; if (k === '⌫') v = v.slice(0, -1); else if (k === '-') v = v.startsWith('-') ? v.slice(1) : '-' + v; else if (k === '.') { if (!v.includes('.')) v += v ? '.' : '0.'; } else v += k; onChange(v.slice(0, 14)); };
    return (<div style={{ display: 'grid', gap: 10 }}>
      <div className="nat">
        <input className="input mono" inputMode="decimal" aria-label="Your numerical answer" placeholder="Type your answer" value={value || ''} disabled={disabled}
          onChange={e => onChange(e.target.value.replace(/[^0-9.\-]/g, '').slice(0, 14))} style={checked ? { borderColor: ok ? 'var(--green)' : 'var(--wrong)' } : null} />
      </div>
      <div className="keys" aria-hidden="true">{['7', '8', '9', '⌫', '4', '5', '6', '-', '1', '2', '3', '.', '0'].map(k => <button key={k} type="button" tabIndex={-1} onClick={() => press(k)} disabled={disabled}>{k}</button>)}</div>
    </div>);
  }
  const multi = q.t === 'MSQ';
  const sel = value || '';
  const right = q.a && q.a.k !== 'mta' && checked ? (q.a.o[0] || '') : '';
  return (<div>
    <div className="opts" role={multi ? 'group' : 'radiogroup'} aria-label={multi ? 'Select all correct options' : 'Select one option'}>
      {['A', 'B', 'C', 'D'].map(L => {
        const on = sel.includes(L);
        let cls = 'opt' + (on ? ' on' : '');
        if (checked) cls = 'opt' + (right.includes(L) ? ' right' : on ? ' bad' : '');
        return <button key={L} type="button" className={cls} aria-pressed={on} disabled={disabled}
          onClick={() => onChange(multi ? (on ? sel.replace(L, '') : [...(sel + L)].sort().join('')) : L)}>{L}</button>;
      })}
    </div>
    <div className="muted" style={{ fontSize: 13, marginTop: 8 }}>{multi ? 'Multiple select: choose every correct option. No negative marks.' : `Single correct option.${q.m ? ` Wrong answer: −${q.m === 1 ? '1/3' : '2/3'} mark in GATE.` : ''}`}</div>
  </div>);
}
