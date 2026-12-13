'use client';

import { useEffect, useMemo, useState } from 'react';
import {
  Activity, ArrowRight, Bell, BookOpen, Check, CheckCircle2, ChevronDown,
  CircleHelp, FileText, FolderLock, HeartHandshake, Home, LockKeyhole,
  LogOut, Menu, MessageCircle, Plus, Settings, ShieldCheck, UserRound,
  Users, Video, X, Clock3, FilePlus2, Upload, CalendarCheck
} from 'lucide-react';

type Section = 'Overview' | 'My Will' | 'Legacy Messages' | 'People' | 'My Vault' | 'Life Check-ins' | 'Settings';

const nav: { name: Section; icon: typeof Home }[] = [
  { name: 'Overview', icon: Home }, { name: 'My Will', icon: FileText },
  { name: 'Legacy Messages', icon: Video }, { name: 'People', icon: Users },
  { name: 'My Vault', icon: FolderLock }, { name: 'Life Check-ins', icon: Activity },
  { name: 'Settings', icon: Settings },
];

export default function HomePage() {
  const [section, setSection] = useState<Section>('Overview');
  const [menuOpen, setMenuOpen] = useState(false);
  const [showCheckin, setShowCheckin] = useState(false);
  const [checkedIn, setCheckedIn] = useState(false);
  const [frequency, setFrequency] = useState('Every 30 days');
  const [notice, setNotice] = useState('');
  const [modal, setModal] = useState<'will' | 'message' | 'person' | null>(null);
  const [title, setTitle] = useState('');
  const [recipient, setRecipient] = useState('');
  const [items, setItems] = useState<{id: string, label: string}[]>([]);

  useEffect(() => {
    fetch("/api/entries")
      .then(res => res.json())
      .then(data => {
        const list = Array.isArray(data) ? data : data.entries || [];
        setItems(list.map((e: any) => ({ id: e.id, label: `${e.type}: ${e.title}` })));
      })
      .catch(() => {});
  }, []);

  const stats = useMemo(() => [
    { label: 'Will workspace', value: items.filter(i => i.label.toLowerCase().includes('will')).length ? `${items.filter(i => i.label.toLowerCase().includes('will')).length} saved` : 'Draft', icon: FileText, sub: 'Not legally executed' },
    { label: 'Legacy messages', value: `${items.filter(i => i.label.toLowerCase().includes('message')).length}`, icon: Video, sub: 'Private recordings' },
    { label: 'People nominated', value: `${items.filter(i => i.label.toLowerCase().includes('trusted')).length}`, icon: Users, sub: 'Beneficiaries & contacts' },
    { label: 'Vault documents', value: `${items.length}`, icon: FolderLock, sub: 'Secure document records' },
  ], [items]);

  async function deleteItem(id: string) {
    try { await fetch(`/api/entries?id=${id}`, { method: "DELETE" }); } catch {}
    setItems(prev => prev.filter(i => i.id !== id));
    setNotice("Entry deleted from Neon database.");
  }

  async function addItem(kind: string) {
    if (!title.trim()) return;
    const label = `${kind}: ${title.trim()}${recipient.trim() ? ` — ${recipient.trim()}` : ''}`;
    try {
      const res = await fetch("/api/entries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ title: title.trim(), type: kind }),
      });
      if (!res.ok) throw new Error("save failed");
      const saved = await res.json();
      setItems(prev => [{ id: saved.id, label }, ...prev]);
      setNotice(`${kind} entry saved to Neon database.`);
    } catch {
      setItems(prev => [{ id: `local-${Date.now()}`, label }, ...prev]);
      setNotice(`${kind} entry added locally - could not reach database.`);
    }
    setTitle(''); setRecipient(''); setModal(null);
  }

  function selectSection(name: Section) {
    setSection(name); setMenuOpen(false); setNotice('');
  }

  return (
    <main className="app-shell">
      <aside className={`sidebar ${menuOpen ? 'sidebar-open' : ''}`}>
        <div className="brand"><div className="brand-mark"><ShieldCheck size={22}/></div><div><strong>LEGACYVAULT</strong><span>YOUR LEGACY, PROTECTED</span></div><button className="mobile-close" onClick={() => setMenuOpen(false)} aria-label="Close menu"><X size={18}/></button></div>
        <div className="workspace-label">WORKSPACE</div>
        <nav>{nav.map(({name, icon: Icon}) => <button key={name} className={`nav-link ${section === name ? 'active' : ''}`} onClick={() => selectSection(name)}><Icon size={18}/><span>{name}</span>{name === 'Life Check-ins' && <i className="nav-dot"/>}</button>)}</nav>
        <div className="sidebar-bottom"><div className="help-card"><div className="help-icon"><CircleHelp size={17}/></div><strong>Need a hand?</strong><p>Explore guidance on preparing your digital legacy.</p><button onClick={() => setNotice('Help centre will be connected in a future release.')}>Visit help centre <ArrowRight size={14}/></button></div><div className="profile-row"><div className="avatar">D</div><div className="profile-copy"><strong>live Account</strong><span>Personal workspace</span></div><button className="icon-button" aria-label="Account options"><ChevronDown size={16}/></button></div></div>
      </aside>
      {menuOpen && <button className="scrim" onClick={() => setMenuOpen(false)} aria-label="Close navigation"/>}
      <section className="main-area">
        <header className="topbar"><div className="top-left"><button className="mobile-menu icon-button" onClick={() => setMenuOpen(true)} aria-label="Open menu"><Menu size={20}/></button><div className="breadcrumb">Workspace <span>/</span> <strong>{section}</strong></div></div><div className="top-actions"><span className="live-pill"><i/> Live environment</span><button className="icon-button notification" aria-label="Notifications" onClick={() => setNotice('You are all caught up.') }><Bell size={18}/></button><div className="avatar small">D</div></div></header>
        <div className="content">
          {notice && <div className="notice"><CheckCircle2 size={17}/>{notice}<button onClick={() => setNotice('')} aria-label="Dismiss"><X size={15}/></button></div>}
          {section === 'Overview' && <>
            <div className="welcome-row"><div><div className="eyebrow">YOUR PERSONAL LEGACY SPACE</div><h1>Good day. <em>Your legacy starts here.</em></h1><p className="lead">A little preparation today can make a meaningful difference tomorrow.</p></div><button className="primary-button" onClick={() => setModal('will')}><Plus size={17}/> Start my will</button></div>
            <div className="privacy-banner"><div className="privacy-symbol"><LockKeyhole size={20}/></div><div><strong>Your space is private by design</strong><p>Your wishes and records should remain under your control. Nothing in this live is shared or released.</p></div><span className="secure-tag"><ShieldCheck size={14}/> Privacy first</span></div>
            <div className="stats-grid">{stats.map(({label,value,icon:Icon,sub}) => <div className="stat-card" key={label}><div className="stat-top"><span>{label}</span><div className="stat-icon"><Icon size={18}/></div></div><div className="stat-value">{value}</div><div className="stat-sub">{sub}</div></div>)}</div>
            <div className="content-grid"><div className="panel checkin-panel"><div className="panel-heading"><div><div className="eyebrow">LIFE CONFIRMATION</div><h2>Your check-in</h2></div><span className={`status-pill ${checkedIn ? 'done' : ''}`}><i/>{checkedIn ? 'Confirmed today' : ' status'}</span></div><div className="checkin-body"><div className="checkin-art"><div className="orbit orbit-one"/><div className="orbit orbit-two"/><div className="heart-circle"><HeartHandshake size={32}/></div><span className="spark spark-one"/><span className="spark spark-two"/></div><div className="checkin-copy"><h3>{checkedIn ? 'Thank you for checking in.' : 'Let us know you are here.'}</h3><p>In the live service, a check-in helps keep your account status current. A missed check-in will never, by itself, be treated as proof of death.</p><button className="primary-button" onClick={() => setShowCheckin(true)}><Check size={17}/> I am alive</button></div></div><div className="panel-foot"><span><Clock3 size={15}/> Check-in preference</span><strong>{frequency}</strong></div></div>
              <div className="panel progress-panel"><div className="panel-heading"><div><div className="eyebrow">GETTING STARTED</div><h2>Your preparation</h2></div><span className="progress-count">1 of 5</span></div><div className="progress-track"><span/></div><div className="task-list">{[{label:'Set up your personal profile',done:true,desc:'Your basic account details'},{label:'Prepare your will draft',done:false,desc:'Record your wishes and estate details'},{label:'Add trusted people',done:false,desc:'Choose who may be contacted'},{label:'Create a legacy message',done:false,desc:'Save a message for someone important'},{label:'Set your check-in schedule',done:false,desc:'Choose how often we check in'}].map(t=><div className="task" key={t.label}><span className={`task-check ${t.done?'completed':''}`}>{t.done?<Check size={13}/>:null}</span><div><strong>{t.label}</strong><span>{t.desc}</span></div>{!t.done && <button aria-label={`Start ${t.label}`} onClick={() => t.label.includes('will') ? setModal('will') : t.label.includes('trusted') ? setModal('person') : t.label.includes('message') ? setModal('message') : t.label.includes('schedule') ? selectSection('Life Check-ins') : setNotice('Profile settings are coming next.') }><ArrowRight size={16}/></button>}</div>)}</div></div></div>
            <div className="bottom-grid"><div className="panel quick-panel"><div className="panel-heading"><div><div className="eyebrow">QUICK ACTIONS</div><h2>Make a start</h2></div></div><div className="quick-actions"><button onClick={() => setModal('will')}><span className="quick-icon blue"><FilePlus2 size={19}/></span><span><strong>Create a will draft</strong><small>Start recording your wishes</small></span><ArrowRight size={16}/></button><button onClick={() => setModal('message')}><span className="quick-icon lilac"><Video size={19}/></span><span><strong>Leave a message</strong><small>Write or plan a private message</small></span><ArrowRight size={16}/></button><button onClick={() => setModal('person')}><span className="quick-icon peach"><UserRound size={19}/></span><span><strong>Add a trusted person</strong><small>Nominate someone you trust</small></span><ArrowRight size={16}/></button></div></div><div className="quote-card"><div className="quote-mark">“</div><blockquote>Your story matters. The things you value deserve to be remembered with care.</blockquote><span>THE LEGACYVAULT PROMISE</span><div className="quote-decoration"><HeartHandshake size={76}/></div></div></div>
            {items.length > 0 && <div className="panel entries-panel"><h2>Recent entries</h2>{items.map((item)=><div className="entry" key={item.id}><CheckCircle2 size={16}/>{item.label}<button onClick={() => deleteItem(item.id)} style={{marginLeft:'auto',color:'red',background:'none',border:'none',cursor:'pointer'}}>Delete</button></div>)}</div>}
          </>}
          {section !== 'Overview' && <SectionView section={section} frequency={frequency} setFrequency={setFrequency} setModal={setModal} items={items} setNotice={setNotice}/>}
        </div>
        <footer className="footer"><span>© 2026 LegacyVault · Concept build v0.1</span><span><LockKeyhole size={13}/> Designed with privacy in mind</span></footer>
      </section>
      {showCheckin && <div className="modal-backdrop" role="presentation"><div className="modal"><button className="modal-close" onClick={() => setShowCheckin(false)} aria-label="Close"><X size={18}/></button><div className="modal-icon green"><CalendarCheck size={23}/></div><div className="eyebrow">LIFE CONFIRMATION</div><h2>Confirm that you are here</h2><p>This Live will record a local confirmation only. In production, the service will authenticate the check-in and securely record its timestamp.</p><button className="primary-button full" onClick={() => {setCheckedIn(true);setShowCheckin(false);setNotice(' check-in confirmed. No external notification was sent.')}}><Check size={17}/> Confirm I am alive</button><button className="text-button" onClick={() => setShowCheckin(false)}>Cancel</button></div></div>}
      {modal && <div className="modal-backdrop" role="presentation"><div className="modal"><button className="modal-close" onClick={() => setModal(null)} aria-label="Close"><X size={18}/></button><div className="modal-icon"><Plus size={22}/></div><div className="eyebrow"> WORKSPACE</div><h2>{modal === 'will' ? 'Start your will workspace' : modal === 'message' ? 'Plan a legacy message' : 'Add a trusted person'}</h2><p>{modal === 'will' ? 'Create a private draft record. This is not a legally executed will.' : modal === 'message' ? 'Create a placeholder for a future private written, audio or video message.' : 'Add a placeholder contact. No invitation will be sent in this live.'}</p><label>{modal === 'will' ? 'Workspace title' : modal === 'message' ? 'Message title' : 'Contact name'}<input value={title} onChange={e=>setTitle(e.target.value)} placeholder={modal === 'will' ? 'e.g. My will draft' : modal === 'message' ? 'e.g. A message for my family' : 'e.g. Trusted contact'}/></label>{modal !== 'will' && <label>{modal === 'message' ? 'Intended recipient' : 'Relationship / role'}<input value={recipient} onChange={e=>setRecipient(e.target.value)} placeholder={modal === 'message' ? 'e.g. My daughter' : 'e.g. Spouse, lawyer, friend'}/></label>}<button className="primary-button full" disabled={!title.trim()} onClick={() => addItem(modal === 'will' ? 'Will workspace' : modal === 'message' ? 'Legacy message' : 'Trusted contact')}>Save entry <ArrowRight size={16}/></button><p className="modal-note"><LockKeyhole size={13}/> Live only. Do not enter real personal, financial or legal information.</p></div></div>}
    </main>
  );
}

function SectionView({section,frequency,setFrequency,setModal,items,setNotice}: {section:Section;frequency:string;setFrequency:(s:string)=>void;setModal:(s:'will'|'message'|'person'|null)=>void;items:{id:string;label:string}[];setNotice:(s:string)=>void}) {
  const details: Record<Section,{eyebrow:string;title:string;desc:string}> = {
    'My Will':{eyebrow:'ESTATE PREPARATION',title:'My will workspace',desc:'Organise your wishes in a structured draft. Legal execution requirements depend on the relevant jurisdiction.'},
    'Legacy Messages':{eyebrow:'PERSONAL LEGACY',title:'Messages that matter',desc:'Plan private messages for the people and moments that matter to you.'},
    'People':{eyebrow:'YOUR CIRCLE',title:'People and permissions',desc:'Keep trusted contacts and intended recipients organised with clear, limited permissions.'},
    'My Vault':{eyebrow:'PRIVATE DOCUMENTS',title:'My secure vault',desc:'A place for important records and document references. Secure upload will be connected in a later build.'},
    'Life Check-ins':{eyebrow:'LIFE CONFIRMATION',title:'Your check-in preferences',desc:'Choose a reminder cadence. Missed check-ins must never trigger a death declaration or automatic release.'},
    'Settings':{eyebrow:'ACCOUNT CONTROL',title:'Your settings',desc:'Manage your account preferences, privacy and security controls.'},
    'Overview':{eyebrow:'',title:'',desc:''}
  };
  const d=details[section];
  return <div className="section-page"><div className="eyebrow">{d.eyebrow}</div><h1>{d.title}</h1><p className="lead">{d.desc}</p>
    {section==='My Will' && <div className="panel section-panel"><div className="empty-icon"><FileText size={27}/></div><h2>Your will draft</h2><p>A guided will-preparation flow will collect personal details, beneficiaries, assets, executors and relevant legal execution information.</p><div className="warning-box"><ShieldCheck size={17}/><span>A draft stored in LegacyVault is not automatically a legally valid or executed will.</span></div><button className="primary-button" onClick={()=>setModal('will')}><Plus size={17}/> Create draft workspace</button></div>}
    {section==='Legacy Messages' && <div className="panel section-panel"><div className="empty-icon lilac"><Video size={27}/></div><h2>Your private messages</h2><p>Video and audio capture, encrypted uploads, recipient-specific access and release rules are planned for the next implementation stages.</p><button className="primary-button" onClick={()=>setModal('message')}><Plus size={17}/> Plan a message</button></div>}
    {section==='People' && <div className="panel section-panel"><div className="empty-icon peach"><Users size={27}/></div><h2>Trusted contacts and beneficiaries</h2><p>Contacts will have separate roles. A trusted contact cannot automatically access your vault or declare you deceased.</p><button className="primary-button" onClick={()=>setModal('person')}><Plus size={17}/> Add a person</button></div>}
    {section==='My Vault' && <div className="panel section-panel"><div className="empty-icon"><FolderLock size={27}/></div><h2>Your document vault</h2><p>Encrypted document storage, classification, versioning and carefully controlled sharing will be implemented with the secure backend.</p><button className="secondary-button" onClick={()=>setNotice('Secure upload is not enabled in this prototype.') }><Upload size={17}/> Upload unavailable in Live</button></div>}
    {section==='Life Check-ins' && <div className="panel section-panel"><div className="empty-icon green"><Activity size={27}/></div><h2>Check-in schedule</h2><p>Choose how frequently you would like the live service to request confirmation.</p><label className="select-label">Reminder frequency<select value={frequency} onChange={e=>setFrequency(e.target.value)}><option>Every 30 days</option><option>Every 90 days</option><option>Every 180 days</option></select></label><div className="warning-box"><ShieldCheck size={17}/><span>Silence is not proof of death. The production system will use reminders, grace periods, trusted-contact outreach and independent verification.</span></div><button className="primary-button" onClick={()=>setNotice(`Live preference set to ${frequency}. It has not been sent to a server.`)}>Save preference</button></div>}
    {section==='Settings' && <div className="panel section-panel"><div className="empty-icon"><Settings size={27}/></div><h2>Account and privacy</h2><div className="setting-row"><span><strong>Multi-factor authentication</strong><small>Additional account protection</small></span><span className="coming-pill">Planned</span></div><div className="setting-row"><span><strong>Data export</strong><small>Download a copy of your information</small></span><span className="coming-pill">Planned</span></div><div className="setting-row"><span><strong>Release authorisation</strong><small>Review your posthumous release instructions</small></span><span className="coming-pill">Planned</span></div></div>}
    {items.length>0 && <div className="panel section-panel"><h2>Entries created in this Live</h2>{items.map((x)=><div className="entry" key={x.id}><CheckCircle2 size={16}/>{x.label}</div>)}</div>}
    <div className="prototype-note"><BookOpen size={16}/><span>This is an early front-end prototype. Authentication, persistent database storage, media capture, encrypted file storage, messaging and external integrations are not connected yet.</span></div>
  </div>
}