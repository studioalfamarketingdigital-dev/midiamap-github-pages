'use client';

import { FormEvent, useEffect, useMemo, useState } from 'react';
import { brl, formats, type Space } from '../lib/spaces';
import { neon } from '../lib/neon';
import RealMap from './RealMap';

const normalize = (v: string) => v.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
type Row = { id:string; title:string; format:string; city:string; state:string; address:string; dimension:string|null; price_month:number|null; latitude:number; longitude:number; source_url:string|null; source_note:string|null; validation_status:string; availability_status:string; media_class:string };
type Lead = { name:string; company:string; whatsapp:string; email:string; campaign:string; period:string; budget:string; message:string };
const initialLead:Lead = { name:'', company:'', whatsapp:'', email:'', campaign:'', period:'30 dias', budget:'', message:'' };
const toSpace = (r:Row):Space => ({
 id:r.id, title:r.title, format:r.format, city:r.city, state:r.state, place:r.address,
 dimension:r.dimension || 'Formato a confirmar', price:r.price_month===null?null:Number(r.price_month),
 days:30, lat:Number(r.latitude), lng:Number(r.longitude),
 badge:r.validation_status==='authorized'?'AUTORIZADO':r.validation_status==='identified'?'INVENTÁRIO IDENTIFICADO':'LOCAL DE REFERÊNCIA',
 artLabel:r.format.toUpperCase(), type:r.format.toLowerCase().replace(/[^a-z0-9]/g,'-'),
 sourceUrl:r.source_url||'', sourceNote:r.source_note||'', validationStatus:r.validation_status,
 availabilityStatus:r.availability_status, mediaClass:r.media_class
});

export default function Inventory() {
 const [spaces,setSpaces] = useState<Space[]>([]);
 const [loading,setLoading] = useState(true);
 const [loadError,setLoadError] = useState('');
 const [query,setQuery] = useState('');
 const [format,setFormat] = useState('Todos');
 const [state,setState] = useState('Todos');
 const [active,setActive] = useState<string|null>(null);
 const [proposal,setProposal] = useState<Space|null>(null);
 const [lead,setLead] = useState<Lead>(initialLead);
 const [sent,setSent] = useState(false);
 const [busy,setBusy] = useState(false);
 const [error,setError] = useState('');

 useEffect(() => {
   const params = new URLSearchParams(window.location.search);
   if (params.get('q')) setQuery(params.get('q')!);
   let live = true;
   (async () => {
     const {data,error} = await neon.from('media_spaces')
       .select('id,title,format,city,state,address,dimension,price_month,latitude,longitude,source_url,source_note,validation_status,availability_status,media_class')
       .eq('status','published').order('state').order('city');
     if (!live) return;
     if (error) setLoadError(error.message);
     else {
       const list = ((data||[]) as Row[]).map(toSpace);
       setSpaces(list);
       setActive(list[0]?.id||null);
     }
     setLoading(false);
   })();
   return () => { live = false; };
 }, []);

 const filtered = useMemo(() => spaces.filter(s => {
   const text = normalize([s.city,s.state,s.place,s.format,s.title].join(' '));
   return (!query || text.includes(normalize(query))) &&
     (format==='Todos' || s.format===format) &&
     (state==='Todos' || s.state===state);
 }),[spaces,query,format,state]);
 const selected = filtered.find(s=>s.id===active) || filtered[0] || null;
 const states = useMemo(()=>Array.from(new Set(spaces.map(s=>s.state))).sort(),[spaces]);
 const clear = () => { setQuery(''); setFormat('Todos'); setState('Todos'); setActive(spaces[0]?.id||null); };
 const update = (key:keyof Lead,value:string) => setLead(old=>({...old,[key]:value}));

 async function submit(event:FormEvent) {
   event.preventDefault();
   if (!proposal) return;
   setBusy(true); setError('');
   const {error} = await neon.from('quote_requests').insert({
     media_space_id:proposal.id, media_title:proposal.title,
     contact_name:lead.name, contact_company:lead.company,
     contact_phone:lead.whatsapp, contact_email:lead.email,
     campaign_objective:lead.campaign, campaign_period:lead.period,
     budget:lead.budget, message:lead.message
   });
   if (error) setError(error.message); else setSent(true);
   setBusy(false);
 }

 return (
  <div className="inventory-shell">
   <div className="filter-bar">
    <div className="filter-search">
     <span>⌕</span>
     <input value={query} onChange={e=>setQuery(e.target.value)} placeholder="Busque por cidade, bairro ou tipo de mídia" aria-label="Buscar mídia"/>
    </div>
    <select value={format} onChange={e=>setFormat(e.target.value)} aria-label="Formato">
     <option>Todos</option>
     {Array.from(new Set([...formats,...spaces.map(s=>s.format)])).sort().map(f=><option key={f}>{f}</option>)}
    </select>
    <select value={state} onChange={e=>setState(e.target.value)} aria-label="Estado">
     <option>Todos</option>
     {states.map(s=><option key={s}>{s}</option>)}
    </select>
   </div>

   <div className="inventory-count">
    <span><b>{loading?'…':filtered.length}</b> pontos no catálogo</span>
    <span>Inventário conectado ao Neon · OpenStreetMap <button onClick={clear}>Limpar filtros</button></span>
   </div>
   {loadError && <p className="adm-error">Falha ao consultar o banco: {loadError}</p>}
   <p className="privacy-note" style={{margin:'0 0 8px'}}>Pontos de referência não representam disponibilidade de mídia. Propriedade, autorização, preço e disponibilidade precisam ser confirmados.</p><p className="privacy-note" style={{margin:'0 0 16px'}}>Não encontrou o formato ou a cidade? Envie sua solicitação. A equipe administrativa da MídiaMap fará a prospecção e entrará em contato com os proprietários e operadores para identificar espaços, confirmar condições e retornar com as opções. Os contatos dos fornecedores permanecem internos.</p>

   {loading ? (
    <div className="empty-state">Carregando pontos do Brasil…</div>
   ) : (
    <div className="inventory-layout">
     <div className="inventory-map">
      <RealMap spaces={filtered} selectedId={selected?.id||null} onSelect={setActive}/>
      <div className="map-caption">
       <span><i className="legend-dot"/> Localizações cadastradas</span>
       <span>Arraste para explorar · clique em um pin</span>
      </div>
     </div>
     <div className="inventory-list">
      {filtered.length===0 ? (
       <div className="empty-state">
        <h3>Nenhum ponto encontrado</h3>
        <p>Altere os filtros ou consulte novamente.</p>
        <button className="button button-dark" onClick={clear}>Limpar busca</button>
       </div>
      ) : filtered.map(s => (
       <article key={s.id} className={`media-card ${selected?.id===s.id?'selected':''}`} onClick={()=>setActive(s.id)}>
        <div className={`media-art art-${s.type}`}>
         <span>{s.badge}</span><strong>{s.artLabel}</strong>
        </div>
        <div className="media-content">
         <div className="media-top">
          <span className="format-tag">{s.format}</span>
          <span className="available">● {s.availabilityStatus==='available'?'Disponibilidade informada':'A confirmar'}</span>
         </div>
         <h3>{s.title}</h3>
         <p className="location">⌖ {s.place}, {s.city} — {s.state}</p>
         <div className="media-specs">
          <span>▣ {s.dimension}</span>
          <span>{s.validationStatus==='reference'?'Ponto de referência':s.validationStatus==='authorized'?'Autorização registrada':'Inventário identificado'}</span>
         </div>
         <div className="media-bottom">
          <div>
           <small>{s.price===null?'Investimento':'Preço de referência / mês'}</small>
           <strong>{s.price===null?'Sob consulta':brl(s.price)}</strong>
          </div>
          <button className="button button-dark small-button" onClick={e=>{e.stopPropagation();setProposal(s);setLead(initialLead);setSent(false);setError('');}}>Solicitar cotação ↗</button>
         </div>
        </div>
       </article>
      ))}
     </div>
    </div>
   )}

   {proposal && (
    <div className="proposal-backdrop" role="presentation" onMouseDown={e=>{if(e.target===e.currentTarget)setProposal(null);}}>
     <section className="proposal-modal" role="dialog" aria-modal="true">
      <button className="proposal-close" onClick={()=>setProposal(null)}>×</button>
      {sent ? (
       <div className="proposal-success">
        <div className="success-mark">✓</div><h2>Solicitação registrada.</h2>
        <p>O pedido foi salvo no banco de dados MídiaMap. Nossa equipe administrativa irá prospectar os proprietários e operadores, entrar em contato para confirmar as condições e acompanhar seu atendimento pelo painel.</p>
        <button className="button button-dark" onClick={()=>setProposal(null)}>Fechar</button>
       </div>
      ) : (
       <>
        <div className="proposal-head">
         <span className="eyebrow">COTAÇÃO · MÍDIAMAP</span>
         <h2>Solicitar cotação</h2>
         <p>{proposal.title} · {proposal.city}/{proposal.state}</p>
        </div>
        <form className="proposal-form" onSubmit={submit}>
         <div className="form-grid">
          <label>Nome<input required value={lead.name} onChange={e=>update('name',e.target.value)}/></label>
          <label>Empresa<input required value={lead.company} onChange={e=>update('company',e.target.value)}/></label>
          <label>WhatsApp<input required value={lead.whatsapp} onChange={e=>update('whatsapp',e.target.value)}/></label>
          <label>E-mail<input required type="email" value={lead.email} onChange={e=>update('email',e.target.value)}/></label>
          <label>Objetivo
           <select required value={lead.campaign} onChange={e=>update('campaign',e.target.value)}>
            <option value="">Selecione</option><option>Divulgação de marca</option><option>Promoção ou lançamento</option><option>Evento</option><option>Campanha institucional</option><option>Outro</option>
           </select>
          </label>
          <label>Período
           <select value={lead.period} onChange={e=>update('period',e.target.value)}>
            <option>7 dias</option><option>15 dias</option><option>30 dias</option><option>Personalizado</option>
           </select>
          </label>
         </div>
         <label>Orçamento<input value={lead.budget} onChange={e=>update('budget',e.target.value)} placeholder="A definir"/></label>
         <label>Observações<textarea rows={3} value={lead.message} onChange={e=>update('message',e.target.value)}/></label>
         {error && <small className="adm-error">{error}</small>}
         <button className="button button-green proposal-next" disabled={busy}>{busy?'Salvando…':'Enviar solicitação ↗'}</button>
         <small className="privacy-note">Seus dados serão usados exclusivamente para atendimento da cotação.</small>
        </form>
       </>
      )}
     </section>
    </div>
   )}
  </div>
 );
}
