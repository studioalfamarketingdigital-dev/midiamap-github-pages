'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { neon } from '../lib/neon';

type Row = { id:string; title:string; format:string; city:string; state:string; address:string; price_month:number|null; validation_status:string; availability_status:string };
export default function SpacesCatalog(){
 const [rows,setRows]=useState<Row[]>([]),[loading,setLoading]=useState(true),[error,setError]=useState('');
 useEffect(()=>{let live=true;(async()=>{const {data,error}=await neon.from('media_spaces').select('id,title,format,city,state,address,price_month,validation_status,availability_status').eq('status','published').order('state').order('city');if(!live)return;if(error)setError(error.message);else setRows((data||[]) as Row[]);setLoading(false);})();return()=>{live=false};},[]);
 return <><p className="privacy-note">Os pontos de referência não significam disponibilidade comercial. Espaços físicos e veículos são apresentados conforme o status de validação.</p>{loading?<p>Carregando inventário…</p>:error?<p className="adm-error">Não foi possível carregar o catálogo: {error}</p>:<div className="type-grid" style={{gridTemplateColumns:'repeat(auto-fit,minmax(250px,1fr))'}}>{rows.map(s=><article className="type-card" key={s.id}><span className="format-tag">{s.format}</span><h2>{s.title}</h2><p>{s.address}, {s.city} — {s.state}</p><p>{s.validation_status==='reference'?'Localização de referência · mídia a prospectar':s.validation_status==='authorized'?'Espaço autorizado · confirmar disponibilidade':'Inventário identificado · validação comercial pendente'}</p><p>{s.price_month===null?'Investimento sob consulta':'Referência publicada: '+Number(s.price_month).toLocaleString('pt-BR',{style:'currency',currency:'BRL'})}</p><Link className="text-link" href={'/mapa/?q='+encodeURIComponent(s.city)}>Ver no mapa ↗</Link></article>)}</div>}</>;
}
