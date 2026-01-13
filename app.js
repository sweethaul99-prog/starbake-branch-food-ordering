/* Starbake Ordering Log
 * Accessible, lightweight, GitHub Pages friendly.
 */
'use strict';

const BRANCHES = [
  'Starbake - Bradford',
  'Starbake - Harrogate',
  'Starbake - Leeds',
  'Starbake - Huddersfield',
  'Starbake - Batley'
];

const CATALOGUE = [
  {
    title: "Panini’s",
    items: [
      { name: 'Chicken tikka' },
      { name: 'Beef' },
      { name: 'Tuna & cheese' }
    ]
  },
  {
    title: 'Rice pots',
    items: [
      { name: 'Chicken tikka' },
      { name: 'Chicken masala' }
    ]
  },
  {
    title: 'Pasta',
    items: [
      { name: 'Chicken' },
      { name: 'Keema' }
    ]
  }
];

const els = {
  branch: document.getElementById('branch'),
  categories: document.getElementById('categories'),
  notes: document.getElementById('notes'),
  summary: document.getElementById('summary'),
  status: document.getElementById('status'),
  btnCopy: document.getElementById('btnCopy'),
  btnTxt: document.getElementById('btnTxt'),
  btnPdf: document.getElementById('btnPdf'),
  btnSave: document.getElementById('btnSave'),
  btnLoad: document.getElementById('btnLoad'),
  btnClear: document.getElementById('btnClear'),
};

function setStatus(msg){
  els.status.textContent = msg || '';
  if (msg){
    window.clearTimeout(setStatus._t);
    setStatus._t = window.setTimeout(()=>{ els.status.textContent=''; }, 2600);
  }
}

function safeId(str){
  return str.toLowerCase()
    .replace(/[^a-z0-9]+/g,'-')
    .replace(/(^-|-$)/g,'');
}

function renderBranches(){
  for (const b of BRANCHES){
    const opt = document.createElement('option');
    opt.value = b;
    opt.textContent = b;
    els.branch.appendChild(opt);
  }
}

function renderCatalogue(){
  els.categories.innerHTML = '';
  for (const cat of CATALOGUE){
    const card = document.createElement('section');
    card.className = 'category';
    card.setAttribute('aria-label', cat.title);

    const h = document.createElement('h3');
    h.innerHTML = `${cat.title} <span class="pill">Qty</span>`;
    card.appendChild(h);

    const itemsWrap = document.createElement('div');
    itemsWrap.className = 'items';

    for (const it of cat.items){
      const row = document.createElement('div');
      row.className = 'item';

      const label = document.createElement('label');
      label.className = 'name';
      const id = safeId(`${cat.title}-${it.name}`);
      label.setAttribute('for', id);
      label.textContent = it.name;

      const input = document.createElement('input');
      input.type = 'number';
      input.inputMode = 'numeric';
      input.min = '0';
      input.step = '1';
      input.id = id;
      input.name = id;
      input.setAttribute('aria-label', `${cat.title} ${it.name} quantity`);
      input.placeholder = '0';

      input.addEventListener('input', updateSummary);

      row.appendChild(label);
      row.appendChild(input);
      itemsWrap.appendChild(row);
    }

    card.appendChild(itemsWrap);
    els.categories.appendChild(card);
  }
}

function nowStamp(){
  const d = new Date();
  // Keep it human-friendly, local time
  return d.toLocaleString(undefined, { year:'numeric', month:'short', day:'2-digit', hour:'2-digit', minute:'2-digit' });
}

function collectOrder(){
  const branch = els.branch.value || '';
  const notes = (els.notes.value || '').trim();

  const lines = [];
  for (const cat of CATALOGUE){
    const picked = [];
    for (const it of cat.items){
      const id = safeId(`${cat.title}-${it.name}`);
      const v = document.getElementById(id).value;
      const qty = parseInt(v, 10);
      if (!Number.isNaN(qty) && qty > 0){
        picked.push({ name: it.name, qty });
      }
    }
    lines.push({ title: cat.title, items: picked });
  }

  return { branch, notes, lines, timestamp: nowStamp() };
}

function formatSummary(data){
  const out = [];
  out.push(`STARBAKE ORDER`);
  out.push(`Branch: ${data.branch || '—'}`);
  out.push(`Created: ${data.timestamp}`);
  out.push('');

  let any = false;
  for (const cat of data.lines){
    out.push(`${cat.title}:`);
    if (cat.items.length === 0){
      out.push('  - (none)');
    } else {
      any = true;
      for (const it of cat.items){
        out.push(`  - ${it.name}: ${it.qty}`);
      }
    }
    out.push('');
  }

  if (data.notes){
    out.push('Notes:');
    out.push(`  ${data.notes}`);
    out.push('');
  }

  if (!any && !data.notes){
    out.push('Tip: add quantities above to build an order.');
  }

  return out.join('\n');
}

function updateSummary(){
  const data = collectOrder();
  els.summary.textContent = formatSummary(data);
}

function downloadText(filename, text){
  const blob = new Blob([text], { type: 'text/plain;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}

async function copyToClipboard(text){
  // Prefer modern clipboard API
  try{
    await navigator.clipboard.writeText(text);
    return true;
  }catch(e){
    // Fallback for older browsers
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.setAttribute('readonly','');
    ta.style.position = 'fixed';
    ta.style.left = '-9999px';
    document.body.appendChild(ta);
    ta.select();
    const ok = document.execCommand('copy');
    ta.remove();
    return ok;
  }
}

function pdfFromText(text){
  const { jsPDF } = window.jspdf || {};
  if (!jsPDF){
    setStatus('PDF library not loaded. Try again when online.');
    return;
  }
  const doc = new jsPDF({ unit: 'pt', format: 'a4' });
  const margin = 40;
  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const maxWidth = pageWidth - margin*2;

  const lines = doc.splitTextToSize(text, maxWidth);
  let y = margin;

  doc.setFont('courier', 'normal');
  doc.setFontSize(11);

  for (const line of lines){
    if (y > pageHeight - margin){
      doc.addPage();
      y = margin;
    }
    doc.text(line, margin, y);
    y += 16;
  }

  doc.save(`starbake-order-${(new Date()).toISOString().slice(0,10)}.pdf`);
}

function saveLog(){
  const data = {
    branch: els.branch.value || '',
    notes: els.notes.value || '',
    values: {}
  };

  for (const cat of CATALOGUE){
    for (const it of cat.items){
      const id = safeId(`${cat.title}-${it.name}`);
      data.values[id] = document.getElementById(id).value || '';
    }
  }
  localStorage.setItem('starbake_order_log', JSON.stringify(data));
  setStatus('Saved on this device.');
}

function loadLog(){
  const raw = localStorage.getItem('starbake_order_log');
  if (!raw){
    setStatus('No saved log found.');
    return;
  }
  try{
    const data = JSON.parse(raw);
    els.branch.value = data.branch || '';
    els.notes.value = data.notes || '';
    if (data.values){
      for (const [id, val] of Object.entries(data.values)){
        const el = document.getElementById(id);
        if (el) el.value = val;
      }
    }
    updateSummary();
    setStatus('Loaded saved log.');
  }catch(e){
    setStatus('Could not read saved log.');
  }
}

function clearAll(){
  els.branch.value = '';
  els.notes.value = '';
  for (const cat of CATALOGUE){
    for (const it of cat.items){
      const id = safeId(`${cat.title}-${it.name}`);
      const el = document.getElementById(id);
      if (el) el.value = '';
    }
  }
  updateSummary();
  setStatus('Cleared.');
}

function init(){
  renderBranches();
  renderCatalogue();
  updateSummary();

  els.branch.addEventListener('change', updateSummary);
  els.notes.addEventListener('input', updateSummary);

  els.btnCopy.addEventListener('click', async () => {
    const text = els.summary.textContent || '';
    const ok = await copyToClipboard(text);
    setStatus(ok ? 'Copied to clipboard.' : 'Copy failed.');
  });

  els.btnTxt.addEventListener('click', () => {
    const text = els.summary.textContent || '';
    downloadText(`starbake-order-${(new Date()).toISOString().slice(0,10)}.txt`, text);
    setStatus('Downloaded .txt.');
  });

  els.btnPdf.addEventListener('click', () => {
    const text = els.summary.textContent || '';
    pdfFromText(text);
  });

  els.btnSave.addEventListener('click', saveLog);
  els.btnLoad.addEventListener('click', loadLog);
  els.btnClear.addEventListener('click', clearAll);

  // Service worker (optional)
  if ('serviceWorker' in navigator){
    navigator.serviceWorker.register('./sw.js').catch(()=>{});
  }
}

document.addEventListener('DOMContentLoaded', init);
