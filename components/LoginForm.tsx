'use client';

import { FormEvent, useState } from 'react';
import { neon } from '../lib/neon';

export default function LoginForm() {
  const [email, setEmail] = useState('midiamap@studioalfamkt.online');
  const [busy, setBusy] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState('');

  async function submit(event: FormEvent) {
    event.preventDefault();
    setBusy(true); setError(''); setSent(false);
    try {
      const result = await (neon.auth as any).signIn.magicLink({
        email,
        callbackURL: `${window.location.origin}/adm/`,
      });
      if (result.error) throw new Error(result.error.message || 'Não foi possível enviar o link.');
      setSent(true);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Falha ao solicitar acesso.');
    } finally { setBusy(false); }
  }

  return <main className="section container"><div className="adm-login"><form onSubmit={submit}>
    <span className="adm-kicker">MÍDIAMAP · ÁREA RESTRITA</span>
    <h1>Acesse o painel</h1>
    <p>Enviaremos um link seguro de acesso para o e-mail cadastrado como administrador.</p>
    <label>E-mail<input type="email" value={email} onChange={e=>setEmail(e.target.value)} required autoComplete="email"/></label>
    <button disabled={busy}>{busy?'Enviando…':'Enviar link de acesso'}</button>
    {sent&&<small className="adm-notice">Se o endereço estiver autorizado, você receberá um link de acesso. Verifique também o spam.</small>}
    {error&&<small className="adm-error">{error}</small>}
  </form></div></main>;
}
