import React, { useEffect, useState } from 'react';
import { supabase } from './lib/supabase';
import { Gem, ShieldCheck, Zap, Headphones, Menu, X, User, LogOut, Wallet, Gift, History } from 'lucide-react';

const demoPacks = [
  { diamonds: 100, price: 'Consultar', tag: 'Popular' },
  { diamonds: 310, price: 'Consultar', tag: 'M谩s vendido' },
  { diamonds: 520, price: 'Consultar', tag: 'Oferta' },
  { diamonds: 1060, price: 'Consultar', tag: 'Premium' },
  { diamonds: 2180, price: 'Consultar', tag: 'Premium' },
  { diamonds: 5600, price: 'Consultar', tag: 'Especial' }
];

export default function App() {
  const [menu, setMenu] = useState(false);
  const [session, setSession] = useState(null);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [notice, setNotice] = useState('');
  const [busy, setBusy] = useState(false);
  const [region, setRegion] = useState('LATAM');

  useEffect(() => {
    if (!supabase) return;
    supabase.auth.getSession().then(({ data }) => setSession(data.session));
    const { data: listener } = supabase.auth.onAuthStateChange((_event, current) => setSession(current));
    return () => listener.subscription.unsubscribe();
  }, []);

  async function auth(mode) {
    if (!supabase) { setNotice('Conecta Supabase para activar el registro y el inicio de sesi贸n.'); return; }
    setBusy(true); setNotice('');
    const result = mode === 'signup'
      ? await supabase.auth.signUp({ email, password })
      : await supabase.auth.signInWithPassword({ email, password });
    setBusy(false);
    setNotice(result.error ? result.error.message : mode === 'signup' ? 'Revisa tu correo para confirmar la cuenta.' : 'Sesi贸n iniciada.');
  }

  async function logout() {
    if (supabase) await supabase.auth.signOut();
  }

  async function order(pack) {
    if (!session) { setNotice('Inicia sesi贸n para solicitar una recarga.'); document.getElementById('acceso')?.scrollIntoView({behavior:'smooth'}); return; }
    if (!supabase) { setNotice('Conecta Supabase antes de crear pedidos.'); return; }
    setNotice('El cat谩logo est谩 preparado. Para crear pedidos reales debe conectarse el proveedor autorizado y su funci贸n segura de servidor.');
  }

  return <div className="app">
    <header className="topbar">
      <a className="brand" href="#"><span className="brand-icon"><Gem size={22}/></span><span>FRANK <b>DIAMONDS</b></span></a>
      <button className="menu-btn" onClick={() => setMenu(!menu)} aria-label="Abrir men煤">{menu ? <X/> : <Menu/>}</button>
      <nav className={menu ? 'nav open' : 'nav'}>
        <a href="#recargas" onClick={()=>setMenu(false)}>Recargas</a><a href="#ventajas" onClick={()=>setMenu(false)}>Ventajas</a><a href="#acceso" onClick={()=>setMenu(false)}>Mi cuenta</a>
        {session ? <button className="nav-action" onClick={logout}><LogOut size={16}/> Salir</button> : <a className="nav-action" href="#acceso">Entrar</a>}
      </nav>
    </header>

    <main>
      <section className="hero">
        <div className="eyebrow"><span className="pulse"/> RECARGAS FREE FIRE 路 LATAM</div>
        <h1>Tu pr贸xima partida<br/><em>empieza aqu铆.</em></h1>
        <p>Una experiencia de recargas dise帽ada para jugadores. R谩pida, clara y segura.</p>
        <a className="primary" href="#recargas"><Gem size={18}/> Explorar diamantes</a>
        <div className="hero-orb orb-one"/><div className="hero-orb orb-two"/>
      </section>

      <section className="trust-strip" id="ventajas">
        <div><ShieldCheck/><span><b>Proceso seguro</b><small>Validaci贸n de operaciones</small></span></div>
        <div><Zap/><span><b>Atenci贸n LATAM</b><small>Experiencia regional</small></span></div>
        <div><Headphones/><span><b>Soporte</b><small>Ayuda al cliente</small></span></div>
      </section>

      <section className="section" id="recargas">
        <div className="section-heading"><div><span className="kicker">CAT脕LOGO</span><h2>Elige tus <em>diamantes</em></h2></div>
          <label className="region">Regi贸n <select value={region} onChange={e=>setRegion(e.target.value)}><option>LATAM</option><option>Brasil</option><option>Norteam茅rica</option><option>Otra regi贸n</option></select></label>
        </div>
        <div className="grid">{demoPacks.map(pack=><article className="pack" key={pack.diamonds}>
          <span className="tag">{pack.tag}</span><div className="diamond-art"><Gem size={36}/></div>
          <h3>{pack.diamonds.toLocaleString('es-ES')} <small>diamantes</small></h3>
          <p className="price">{pack.price}</p><button className="buy" onClick={()=>order(pack)}>Solicitar recarga</button>
        </article>)}</div>
        <p className="fineprint">Los precios, disponibilidad y entrega se activar谩n al conectar el proveedor autorizado de recargas.</p>
      </section>

      <section className="account section" id="acceso">
        <div className="account-copy"><span className="kicker">脕REA PERSONAL</span><h2>Tu cuenta,<br/><em>tu experiencia.</em></h2><p>Accede para consultar tus operaciones y servicios cuando el sistema est茅 conectado.</p>
          <div className="feature-list"><span><Wallet/> Billetera de cr茅ditos</span><span><History/> Historial de pedidos</span><span><Gift/> Promociones y recompensas</span></div>
        </div>
        <div className="auth-card"><div className="auth-title"><User/><h3>{session ? 'Sesi贸n activa' : 'Acceso de clientes'}</h3></div>
          {session ? <p>Has iniciado sesi贸n como <b>{session.user.email}</b>.</p> : <>
            <label>Correo electr贸nico<input type="email" autoComplete="email" value={email} onChange={e=>setEmail(e.target.value)} placeholder="tu@correo.com"/></label>
            <label>Contrase帽a<input type="password" autoComplete="current-password" value={password} onChange={e=>setPassword(e.target.value)} placeholder="M铆nimo 8 caracteres"/></label>
            <button className="buy" disabled={busy || !email || password.length < 8} onClick={()=>auth('signin')}>Iniciar sesi贸n</button>
            <button className="secondary" disabled={busy || !email || password.length < 8} onClick={()=>auth('signup')}>Crear cuenta</button>
          </>}
          {notice && <p className="notice" role="status">{notice}</p>}
          {!supabase && <p className="fineprint">Autenticaci贸n pendiente de configurar con Supabase.</p>}
        </div>
      </section>
    </main>
    <footer><a className="brand" href="#"><span className="brand-icon"><Gem size={18}/></span><span>FRANK <b>DIAMONDS</b></span></a><p>漏 {new Date().getFullYear()} FRANK DIAMONDS. Plataforma en configuraci贸n.</p></footer>
  </div>;
}
