import { useEffect, useMemo, useState } from 'react';
import { ArrowLeft, ArrowRight, Check, Download, FileText, LockKeyhole, Plus, Save, Send, ShieldCheck, SlidersHorizontal, Users, X } from 'lucide-react';
import { Link, useParams } from 'wouter';
import {
  useCreateFamily,
  useCreateDynamicField,
  useCreateGotra,
  useCreateTehsil,
  useGetAdminFamily,
  useGetAdminOverview,
  useGetReportSummary,
  useListAdminFamilies,
  useListAdminDynamicFields,
  useListAdminGotras,
  useListAdminTehsils,
  useListAdminUsers,
  useListAuditLogs,
  useListPublicFamilies,
  useListPublicGotras,
  useListPublicTehsils,
  useSubmitContact,
  useUpdateAdminFamily,
} from '@workspace/api-client-react';
import { adminUsers, auditLogs, dynamicFields, families, gotras, tehsils, type Family, type Member } from '@/data/records';
import { AdminShell, Badge, CheckLine, EmptyState, LinkArrow, PageIntro, Panel, PublicShell, SearchBox, SectionTitle, Stat } from '@/components/app-shells';

export function Home() {
  return <PublicShell><main>
    <section className="relative overflow-hidden bg-[hsl(var(--primary))] text-[hsl(var(--primary-foreground))]">
      <div className="mx-auto grid max-w-[1240px] gap-12 px-5 py-20 lg:grid-cols-[1.05fr_.95fr] lg:items-center lg:px-8 lg:py-28">
        <div><p className="mono mb-6 text-[10px] uppercase tracking-[.24em] text-[hsl(var(--accent))]">A civic record, built with care</p><h1 className="display max-w-[700px] text-6xl leading-[.91] tracking-[-.055em] md:text-8xl">Know your <em className="text-[hsl(var(--accent))]">place.</em><br />Shape its future.</h1><p className="mt-7 max-w-lg text-base leading-7 text-white/65">Project Faridabad is a community-led way to understand families, livelihoods and local heritage without making private lives public.</p><div className="mt-9 flex flex-wrap gap-3"><Link href="/register" className="inline-flex items-center gap-2 rounded-full bg-[hsl(var(--accent))] px-6 py-3.5 text-sm font-extrabold text-white">Register your family <ArrowRight size={16} /></Link><Link href="/directory" className="rounded-full border border-white/20 px-6 py-3.5 text-sm font-bold text-white">Explore the directory</Link></div><p className="mt-6 flex items-center gap-2 text-xs text-white/45"><LockKeyhole size={13} /> Consent-led · Privacy by design</p></div>
        <div className="relative min-h-[330px]"><div className="absolute right-0 top-6 h-[270px] w-[270px] rounded-full border border-[hsl(var(--accent))]/35 lg:h-[390px] lg:w-[390px]" /><div className="absolute right-10 top-16 h-[210px] w-[210px] rounded-full border border-white/15 lg:right-20 lg:h-[300px] lg:w-[300px]" /><div className="absolute right-[18%] top-24 h-32 w-32 rounded-full bg-[hsl(var(--accent))] shadow-[0_0_0_22px_rgba(216,104,72,.12)] lg:right-[27%] lg:h-44 lg:w-44" /><div className="absolute bottom-1 left-4 max-w-[250px] rounded-xl border border-white/15 bg-white/10 p-4 backdrop-blur"><p className="mono text-[10px] uppercase text-white/50">Field note · 01</p><p className="mt-2 text-sm font-semibold leading-5">Every family record starts with a person, not a statistic.</p></div></div>
      </div>
    </section>
    <section className="mx-auto max-w-[1240px] px-5 py-20 lg:px-8"><div className="grid gap-12 lg:grid-cols-[.75fr_1.25fr]"><div><p className="mono text-[10px] uppercase tracking-[.2em] text-[hsl(var(--accent))]">Why this exists</p><h2 className="display mt-3 text-4xl leading-none tracking-[-.04em] text-[hsl(var(--primary))] md:text-5xl">A clearer picture of everyday Faridabad.</h2></div><div className="grid gap-5 sm:grid-cols-2"><Panel><span className="mono text-xs text-[hsl(var(--accent))]">01 / LISTEN</span><h3 className="mt-5 text-lg font-extrabold">Families define the record</h3><p className="mt-2 text-sm leading-6 text-muted-foreground">Residents share only what they are comfortable sharing. Reviewers check each submission before it becomes useful.</p></Panel><Panel><span className="mono text-xs text-[hsl(var(--accent))]">02 / LEARN</span><h3 className="mt-5 text-lg font-extrabold">Patterns, not identities</h3><p className="mt-2 text-sm leading-6 text-muted-foreground">Aggregated insights can guide services while personal details remain protected.</p></Panel><Panel className="sm:col-span-2 border-[hsl(var(--primary))]/15 bg-[hsl(var(--primary))]/5"><div className="flex flex-col justify-between gap-6 sm:flex-row sm:items-center"><div><span className="mono text-xs text-[hsl(var(--accent))]">03 / BELONG</span><h3 className="mt-5 text-lg font-extrabold">Heritage, recorded without labels.</h3><p className="mt-2 max-w-lg text-sm leading-6 text-muted-foreground">Gotra and local place names are presented as community knowledge, never as a ranking or a boundary.</p></div><LinkArrow href="/about">Read our approach</LinkArrow></div></Panel></div></div></section>
    <section className="bg-[#e8e8dc]"><div className="mx-auto flex max-w-[1240px] flex-col justify-between gap-6 px-5 py-14 md:flex-row md:items-center lg:px-8"><div><p className="mono text-[10px] uppercase tracking-[.2em] text-[hsl(var(--accent))]">Your next step</p><h2 className="display mt-2 text-4xl tracking-[-.04em] text-[hsl(var(--primary))]">Put your family on the map.</h2></div><Link href="/register" className="inline-flex w-fit items-center gap-2 rounded-full bg-[hsl(var(--primary))] px-6 py-3.5 text-sm font-bold text-white">Begin registration <ArrowRight size={16} /></Link></div></section>
  </main></PublicShell>;
}

export function Register() {
  const [step, setStep] = useState(1);
  const [done, setDone] = useState(false);
  const [submitError, setSubmitError] = useState('');
  const [members, setMembers] = useState<Member[]>([{ name: '', gender: '', age: 0, relationship: 'Head', occupation: '', employment: '', qualification: '', marriedStatus: '' }]);
  const [form, setForm] = useState({ head: '', location: '', pincode: '', gotra: '', consent: false });
  const gotraQuery = useListPublicGotras();
  const createFamily = useCreateFamily();
  const valid = Boolean(form.head && form.location && form.pincode.length === 6);
  const updateMember = (index: number, patch: Partial<Member>) => setMembers(current => current.map((member, i) => i === index ? { ...member, ...patch } : member));
  if (done) return <PublicShell><main className="mx-auto max-w-3xl px-5 py-20 text-center lg:py-28"><div className="mx-auto grid h-16 w-16 place-items-center rounded-full bg-[#dcefe3] text-[#246340]"><Check size={30} /></div><p className="mono mt-7 text-[10px] uppercase tracking-[.2em] text-[hsl(var(--accent))]">Registration received</p><h1 className="display mt-3 text-5xl tracking-[-.04em] text-[hsl(var(--primary))]">Thank you, {form.head.split(' ')[0] || 'neighbour'}.</h1><p className="mx-auto mt-4 max-w-lg leading-7 text-muted-foreground">Your family record is waiting for review. You can contact the team if you need to update it.</p><Link href="/" className="mt-9 inline-flex items-center gap-2 font-bold text-[hsl(var(--accent))]">Back to Project Faridabad <ArrowRight size={16} /></Link></main></PublicShell>;
  return <PublicShell><main className="mx-auto max-w-[1050px] px-5 py-12 lg:px-8 lg:py-20"><PageIntro eyebrow="Resident registration" title="Add your family to the record." body="A short, guided form. You choose what becomes visible and can request edits or removal after submitting."/><div className="mb-8 flex items-center gap-2">{['Household', 'Members', 'Review'].map((label, i) => <div key={label} className="flex flex-1 items-center gap-2"><span className={`grid h-8 w-8 place-items-center rounded-full text-xs font-bold ${step > i ? 'bg-[hsl(var(--primary))] text-white' : 'border border-border bg-card text-muted-foreground'}`}>{step > i ? <Check size={14} /> : i + 1}</span><span className="hidden text-xs font-bold sm:block">{label}</span>{i < 2 && <div className="h-px flex-1 bg-border" />}</div>)}</div><Panel>
    {step === 1 && <div className="grid gap-5 md:grid-cols-2"><label className="text-sm font-bold">Family head full name<input value={form.head} onChange={e => setForm({ ...form, head: e.target.value })} className="mt-2 w-full rounded-xl border border-input bg-background px-4 py-3 font-normal outline-none focus:border-[hsl(var(--accent))]" placeholder="Full name" /></label><label className="text-sm font-bold">Area / locality<input value={form.location} onChange={e => setForm({ ...form, location: e.target.value })} className="mt-2 w-full rounded-xl border border-input bg-background px-4 py-3 font-normal outline-none focus:border-[hsl(var(--accent))]" placeholder="Sector, village or locality" /></label><label className="text-sm font-bold">Pincode<input value={form.pincode} onChange={e => setForm({ ...form, pincode: e.target.value.replace(/\D/g, '').slice(0, 6) })} className="mt-2 w-full rounded-xl border border-input bg-background px-4 py-3 font-normal outline-none focus:border-[hsl(var(--accent))]" placeholder="121001" /></label><label className="text-sm font-bold">Gotra <select value={form.gotra} onChange={e => setForm({ ...form, gotra: e.target.value })} className="mt-2 w-full rounded-xl border border-input bg-background px-4 py-3 font-normal outline-none"><option value="">Prefer not to say</option>    {(gotraQuery.data || []).map(item => <option key={item.id} value={item.name}>{item.name}</option>)}</select></label><div className="md:col-span-2 rounded-xl bg-secondary/60 p-4"><CheckLine>Your exact address and contact details are never listed publicly.</CheckLine><CheckLine>You can request edits or removal after submitting.</CheckLine></div></div>}
    {step === 2 && <div><SectionTitle title="Household members" action={<button onClick={() => setMembers([...members, { name: '', gender: '', age: 0, relationship: '', occupation: '', employment: '', qualification: '', marriedStatus: '' }])} className="inline-flex items-center gap-1 text-xs font-bold text-[hsl(var(--accent))]"><Plus size={14} /> Add member</button>} /><div className="grid gap-4">{members.map((member, i) => <div key={i} className="grid gap-3 rounded-xl border border-border bg-background p-4 md:grid-cols-[1.2fr_.7fr_.5fr_1fr_1fr_1.2fr_1fr_auto]"><input value={member.name} onChange={e => updateMember(i, { name: e.target.value })} placeholder="Full name" className="rounded-lg border border-input bg-card px-3 py-2 text-sm outline-none" /><select value={member.gender} onChange={e => updateMember(i, { gender: e.target.value })} className="rounded-lg border border-input bg-card px-3 py-2 text-sm"><option value="">Gender</option><option>Female</option><option>Male</option><option>Other</option></select><input type="number" value={member.age || ''} onChange={e => updateMember(i, { age: Number(e.target.value) })} placeholder="Age" className="rounded-lg border border-input bg-card px-3 py-2 text-sm outline-none" /><input value={member.relationship} onChange={e => updateMember(i, { relationship: e.target.value })} placeholder="Relationship" className="rounded-lg border border-input bg-card px-3 py-2 text-sm outline-none" /><input value={member.occupation} onChange={e => updateMember(i, { occupation: e.target.value })} placeholder="Occupation" className="rounded-lg border border-input bg-card px-3 py-2 text-sm outline-none" /><input value={member.qualification} onChange={e => updateMember(i, { qualification: e.target.value })} placeholder="Highest qualification" className="rounded-lg border border-input bg-card px-3 py-2 text-sm outline-none" /><select value={member.marriedStatus} onChange={e => updateMember(i, { marriedStatus: e.target.value })} className="rounded-lg border border-input bg-card px-3 py-2 text-sm"><option value="">Married status</option><option>Married</option><option>Unmarried</option><option>Widowed</option><option>Divorced</option><option>Prefer not to say</option></select>{members.length > 1 && <button onClick={() => setMembers(members.filter((_, j) => j !== i))} className="text-muted-foreground hover:text-destructive" aria-label="Remove member"><X size={16} /></button>}</div>)}</div><p className="mt-4 text-xs text-muted-foreground">Add each household member’s highest qualification and current married status. These details are protected from public listings.</p></div>}
    {step === 3 && <div className="space-y-5"><div className="rounded-xl bg-secondary/60 p-5"><p className="mono text-[10px] uppercase text-muted-foreground">Review your submission</p><dl className="mt-4 grid gap-4 text-sm sm:grid-cols-2"><div><dt className="text-muted-foreground">Family head</dt><dd className="font-bold">{form.head || 'Not provided'}</dd></div><div><dt className="text-muted-foreground">Locality</dt><dd className="font-bold">{form.location || 'Not provided'}</dd></div><div><dt className="text-muted-foreground">Pincode</dt><dd className="font-bold">{form.pincode || 'Not provided'}</dd></div><div><dt className="text-muted-foreground">Members</dt><dd className="font-bold">{members.length} people</dd></div></dl><div className="mt-5 divide-y divide-border">{members.map((member, i) => <div key={i} className="py-3 text-sm"><p className="font-bold">{member.name || `Member ${i + 1}`}</p><p className="mt-1 text-xs text-muted-foreground">{member.relationship || 'Relationship not provided'} · {member.qualification || 'Qualification not provided'} · {member.marriedStatus || 'Married status not provided'}</p></div>)}</div></div>    {submitError && <p role="alert" className="rounded-xl border border-[hsl(var(--destructive))]/30 bg-[hsl(var(--destructive))]/5 px-4 py-3 text-sm text-[hsl(var(--destructive))]">{submitError}</p>}
    <label className="flex gap-3 text-sm"><input type="checkbox" checked={form.consent} onChange={e => setForm({ ...form, consent: e.target.checked })} className="mt-1 accent-[hsl(var(--accent))]" /><span>I understand that this record will be reviewed before any limited public listing.</span></label><div className="rounded-xl border border-[hsl(var(--accent))]/25 bg-[hsl(var(--accent))]/5 p-4 text-sm text-muted-foreground"><ShieldCheck className="mb-2 text-[hsl(var(--accent))]" size={18} /> Your reference code is not an account password or identity credential.</div></div>}
    <div className="mt-8 flex justify-between border-t border-border pt-5">{step > 1 ? <button onClick={() => setStep(step - 1)} className="inline-flex items-center gap-2 text-sm font-bold"><ArrowLeft size={16} /> Back</button> : <span />}{step < 3 ? <button disabled={step === 1 && !valid} onClick={() => setStep(step + 1)} className="inline-flex items-center gap-2 rounded-full bg-[hsl(var(--primary))] px-6 py-3 text-sm font-bold text-white disabled:cursor-not-allowed disabled:opacity-40">Continue <ArrowRight size={16} /></button>     : <button disabled={!form.consent || createFamily.isPending} onClick={async () => {
          setSubmitError('');
          try {
            await createFamily.mutateAsync({
              data: {
                head: form.head,
                location: form.location,
                pincode: form.pincode,
                gotra: form.gotra || null,
                consent: form.consent,
                members: members.map(member => ({
                  name: member.name,
                  gender: member.gender,
                  age: member.age,
                  relationship: member.relationship,
                  occupation: member.occupation,
                  employment: member.employment,
                  qualification: member.qualification,
                  marriedStatus: member.marriedStatus,
                })),
              },
            });
            setDone(true);
          } catch (error) {
            setSubmitError(error instanceof Error ? error.message : 'The record could not be submitted. Please try again.');
          }
        }} className="inline-flex items-center gap-2 rounded-full bg-[hsl(var(--accent))] px-6 py-3 text-sm font-bold text-white disabled:opacity-40">{createFamily.isPending ? 'Submitting…' : 'Submit for review'} <Send size={15} /></button>}</div>
  </Panel></main></PublicShell>;
}

export function Directory() {
  const [q, setQ] = useState('');
  const [status, setStatus] = useState('All');
  const directory = useListPublicFamilies({ q: q.trim() || undefined });
  const rows = useMemo(
    () => (directory.data || []).filter(f => status === 'All' || f.status === status),
    [directory.data, status],
  );
  return <PublicShell><main className="mx-auto max-w-[1240px] px-5 py-12 lg:px-8 lg:py-20"><PageIntro eyebrow="Consent-based directory" title="Find the visible record." body="Only community-approved, limited information can appear here. Private and unapproved records stay hidden." /><Panel><div className="flex flex-col gap-3 md:flex-row"><SearchBox value={q} onChange={setQ} placeholder="Search family head, locality or gotra" /><select value={status} onChange={e => setStatus(e.target.value)} className="rounded-xl border border-input bg-background px-4 py-2 text-sm outline-none"><option>All</option><option>Approved</option><option>Pending review</option></select></div><div className="mt-5 flex items-center gap-2 text-xs text-muted-foreground"><LockKeyhole size={14} className="text-[hsl(var(--accent))]" /> Showing {rows.length} visible records</div>{rows.length ? <div className="mt-5 divide-y divide-border">{rows.map(f => <Link key={f.id} href={`/directory?family=${f.id}`} className="group flex flex-col gap-3 py-5 md:flex-row md:items-center md:justify-between"><div><p className="font-extrabold">{f.head}</p><p className="mt-1 text-sm text-muted-foreground">{f.location} · {f.members.length} members · {f.gotra}</p></div><div className="flex items-center gap-4"><Badge tone="good">{f.status}</Badge><ArrowRight size={16} className="text-muted-foreground group-hover:text-[hsl(var(--accent))]" /></div></Link>)}</div> : <EmptyState title="No visible records yet" body="Approved family records will appear here when they are contributed and reviewed." />}</Panel></main></PublicShell>;
}

export function Catalog({ kind }: { kind: 'gotra' | 'tehsil' }) {
  const [q, setQ] = useState('');
  const title = kind === 'gotra' ? 'Gotra' : 'Tehsil';
  const gotraQuery = useListPublicGotras();
  const tehsilQuery = useListPublicTehsils();
  const list = kind === 'gotra' ? (gotraQuery.data || []) : (tehsilQuery.data || []);
  const filtered = list.filter(item => JSON.stringify(item).toLowerCase().includes(q.toLowerCase()));
  return <PublicShell><main className="mx-auto max-w-[1100px] px-5 py-12 lg:px-8 lg:py-20"><PageIntro eyebrow="Community knowledge" title={`${title}, in context.`} body="Reference records will appear here as the community vocabulary is reviewed and approved." /><SearchBox value={q} onChange={setQ} placeholder={`Search ${title.toLowerCase()}`} />{filtered.length ? <div className="mt-7 grid gap-4 md:grid-cols-2">{filtered.map((item: any) => <Panel key={item.name} className="lift"><p className="mono text-[10px] uppercase text-[hsl(var(--accent))]">{item.abbr || 'Reference record'}</p><h2 className="mt-2 text-xl font-extrabold text-[hsl(var(--primary))]">{item.name}</h2><p className="mt-3 text-sm leading-6 text-muted-foreground">{item.description || `${item.district}, ${item.state}`}</p></Panel>)}</div> : <EmptyState title={`No ${title.toLowerCase()} records yet`} body="Approved reference records will appear here once they are added by an authorised administrator." />}</main></PublicShell>;
}

export function About() {
  return <PublicShell><main className="mx-auto max-w-[1000px] px-5 py-12 lg:px-8 lg:py-20"><PageIntro eyebrow="About the project" title="Useful information should feel human." body="Project Faridabad is a community-led civic intelligence platform, starting with one city and a careful question: what can we learn together without asking people to give up their privacy?" /><div className="grid gap-5 md:grid-cols-2"><Panel><h2 className="display text-3xl text-[hsl(var(--primary))]">The promise</h2><p className="mt-4 text-sm leading-7 text-muted-foreground">We make local records easier to contribute to, easier to understand, and safer to use.</p></Panel><Panel><h2 className="display text-3xl text-[hsl(var(--primary))]">The boundary</h2><p className="mt-4 text-sm leading-7 text-muted-foreground">Public listings are consent-based and limited. The platform is not a census, identity service, or substitute for official records.</p></Panel></div><div className="mt-5 rounded-2xl bg-[hsl(var(--primary))] p-7 text-white"><p className="mono text-[10px] uppercase tracking-[.2em] text-[hsl(var(--accent))]">Our design principles</p><div className="mt-6 grid gap-5 md:grid-cols-3">{[['Consent', 'Residents decide what they share.'], ['Context', 'Labels carry explanation, not judgement.'], ['Care', 'Review workflows protect the record.']].map(([a, b]) => <div key={a}><h3 className="font-bold">{a}</h3><p className="mt-2 text-sm leading-6 text-white/60">{b}</p></div>)}</div></div></main></PublicShell>;
}

export function Contact() {
  const [sent, setSent] = useState(false);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const submit = useSubmitContact();
  return <PublicShell><main className="mx-auto max-w-[1000px] px-5 py-12 lg:px-8 lg:py-20"><PageIntro eyebrow="Contact" title="Have a question about the record?" body="Send a message to the community operations team." /><Panel className="max-w-2xl">{sent ? <div className="py-12 text-center"><Check className="mx-auto text-[hsl(var(--accent))]" size={30} /><h2 className="mt-4 text-xl font-extrabold">Message received.</h2><p className="mt-2 text-sm text-muted-foreground">Thank you. The operations team can follow up by email.</p></div> : <form onSubmit={async event => {
    event.preventDefault();
    setError('');
    try {
      await submit.mutateAsync({ data: { name, email, message } });
      setSent(true);
    } catch (submitError) {
      setError(submitError instanceof Error ? submitError.message : 'The message could not be submitted.');
    }
  }} className="space-y-5"><label className="block text-sm font-bold">Your name<input required minLength={2} maxLength={100} value={name} onChange={e => setName(e.target.value)} className="mt-2 w-full rounded-xl border border-input bg-background px-4 py-3 outline-none" placeholder="Name" /></label><label className="block text-sm font-bold">Email address<input required type="email" maxLength={254} value={email} onChange={e => setEmail(e.target.value)} className="mt-2 w-full rounded-xl border border-input bg-background px-4 py-3 outline-none" placeholder="you@example.com" /></label><label className="block text-sm font-bold">Message<textarea required minLength={10} maxLength={3000} value={message} onChange={e => setMessage(e.target.value)} className="mt-2 min-h-32 w-full rounded-xl border border-input bg-background px-4 py-3 outline-none" placeholder="Tell us what you need help with" /></label>{error && <p role="alert" className="rounded-xl border border-destructive/30 bg-destructive/5 px-4 py-3 text-sm text-destructive">{error}</p>}<button disabled={submit.isPending} className="inline-flex items-center gap-2 rounded-full bg-[hsl(var(--primary))] px-6 py-3 text-sm font-bold text-white disabled:opacity-40">{submit.isPending ? 'Sending…' : 'Send message'} <Send size={15} /></button></form>}</Panel></main></PublicShell>;
}

export function AdminLogin() {
  return <PublicShell><main className="mx-auto max-w-2xl px-5 py-20 text-center"><PageIntro eyebrow="Operations console" title="Secure administrator sign-in" body="Use the secure sign-in page to access authorised workspace tools." action={<Link href="/sign-in" className="inline-flex items-center gap-2 rounded-full bg-[hsl(var(--primary))] px-5 py-3 text-sm font-bold text-white">Continue to sign in <ArrowRight size={15} /></Link>} /><Panel><p className="text-sm text-muted-foreground">Administrator access is managed by the workspace identity provider. No passwords are stored in this application.</p></Panel></main></PublicShell>;
}

export function AdminOverview() {
  const overview = useGetAdminOverview();
  const pending = useListAdminFamilies({ status: 'Pending review' });
  const data = overview.data;
  return <AdminShell title="Overview"><PageIntro eyebrow="Community workspace" title="Welcome to Project Faridabad." body="The workspace is ready for authorised records and review activity." action={<Link href="/admin/families" className="inline-flex items-center gap-2 rounded-full bg-[hsl(var(--primary))] px-5 py-3 text-sm font-bold text-white">Open families <ArrowRight size={15} /></Link>} /><div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4"><Stat label="Families recorded" value={String(data?.families ?? 0)} detail={data ? 'Registered records' : 'Loading'} accent /><Stat label="Pending review" value={String(data?.pending ?? 0)} detail={data?.pending ? 'Records need review' : 'Review queue is empty'} /><Stat label="People represented" value={String(data?.people ?? 0)} detail="Approved household members" /><Stat label="Reference records" value={String(data?.references ?? 0)} detail="Active master records" /></div><div className="mt-6 grid gap-5 lg:grid-cols-2"><Panel><SectionTitle title="Review queue" />{pending.data?.length ? pending.data.slice(0, 5).map(family => <Link key={family.id} href={`/admin/families/${family.id}`} className="block border-b border-border py-3 text-sm"><b>{family.head}</b><span className="ml-2 text-muted-foreground">{family.location}</span></Link>) : <EmptyState title="Queue is clear" body="There are no family records waiting for review." />}</Panel><Panel><SectionTitle title="Workspace status" /><CheckLine>Family submissions require explicit consent.</CheckLine><CheckLine>Only approved records appear publicly.</CheckLine><CheckLine>Review actions are written to the audit log.</CheckLine></Panel></div></AdminShell>;
}

export function AdminFamilies({ filter = 'All' }: { filter?: string }) {
  const [q, setQ] = useState('');
  const [active, setActive] = useState(filter);
  const status = active === 'All' ? undefined : active as 'Pending review' | 'Approved' | 'Rejected' | 'Archived';
  const list = useListAdminFamilies({ q: q.trim() || undefined, status });
  const shown = list.data || [];
  return <AdminShell title="Families"><PageIntro eyebrow="Family register" title="Families" body="Review and manage household records. Public visibility is controlled separately from internal status." /><div className="mb-5 flex flex-wrap gap-2">{['All', 'Pending review', 'Approved', 'Rejected', 'Archived'].map(value => <button key={value} onClick={() => setActive(value)} className={`rounded-full px-4 py-2 text-xs font-bold ${active === value ? 'bg-[hsl(var(--primary))] text-white' : 'bg-card text-muted-foreground'}`}>{value}</button>)}</div><Panel><div className="flex flex-col gap-3 md:flex-row md:items-center"><SearchBox value={q} onChange={setQ} placeholder="Search name, registration code or place" /><span className="text-xs text-muted-foreground md:ml-auto">{shown.length} records</span></div>{shown.length ? <div className="mt-5 overflow-x-auto"><table className="w-full min-w-[720px] text-left text-sm"><thead className="border-b border-border text-[10px] uppercase tracking-[.12em] text-muted-foreground"><tr><th className="pb-3">Family</th><th className="pb-3">Location</th><th className="pb-3">Members</th><th className="pb-3">Registered</th><th className="pb-3">Status</th><th /></tr></thead><tbody className="divide-y divide-border">{shown.map(f => <tr key={f.id}><td className="py-4"><Link href={`/admin/families/${f.id}`} className="font-bold hover:text-[hsl(var(--accent))]">{f.head}</Link><p className="mono mt-1 text-[10px] text-muted-foreground">{f.code}</p></td><td className="py-4 text-muted-foreground">{f.location}</td><td className="py-4">{f.members.length}</td><td className="py-4 text-muted-foreground">{new Date(f.createdAt).toLocaleDateString()}</td><td className="py-4"><Badge tone={f.status === 'Approved' ? 'good' : f.status === 'Rejected' ? 'bad' : 'warn'}>{f.status}</Badge></td><td className="py-4 text-right"><Link href={`/admin/families/${f.id}`} className="text-xs font-bold text-[hsl(var(--accent))]">Review</Link></td></tr>)}</tbody></table></div> : <EmptyState title="No family records found" body="Try a different filter or search." />}</Panel></AdminShell>;
}

export function FamilyDetail() {
  const { id } = useParams();
  const numericId = Number(id);
  const detail = useGetAdminFamily(numericId);
  const update = useUpdateAdminFamily();
  const family = detail.data;
  const [status, setStatus] = useState<'Pending review' | 'Approved' | 'Rejected' | 'Archived'>(family?.status || 'Pending review');
  const [note, setNote] = useState(family?.notes || '');
  useEffect(() => {
    if (family) {
      setStatus(family.status);
      setNote(family.notes);
    }
  }, [family]);
  const [saved, setSaved] = useState('');
  const save = async (nextStatus: typeof status) => {
    if (!family) return;
    setSaved('');
    try {
      await update.mutateAsync({ id: family.id, data: { status: nextStatus, notes: note } });
      setStatus(nextStatus);
      setSaved('Changes saved.');
    } catch (error) {
      setSaved(error instanceof Error ? error.message : 'Changes could not be saved.');
    }
  };
  if (!family) return <AdminShell title="Family review"><Link href="/admin/families" className="mb-7 inline-flex items-center gap-2 text-xs font-bold text-muted-foreground"><ArrowLeft size={15} /> Back to families</Link><EmptyState title="Family record not found" body="This workspace does not contain the requested family record." /></AdminShell>;
  return <AdminShell title="Family review"><Link href="/admin/families" className="mb-7 inline-flex items-center gap-2 text-xs font-bold text-muted-foreground"><ArrowLeft size={15} /> Back to families</Link><PageIntro eyebrow={`Family ${family.code}`} title={family.head} body={`${family.location} · Added ${new Date(family.createdAt).toLocaleDateString()}`} action={<Badge tone={status === 'Approved' ? 'good' : status === 'Rejected' ? 'bad' : 'warn'}>{status}</Badge>} /><div className="grid gap-5 lg:grid-cols-[1.15fr_.85fr]"><Panel><SectionTitle title="Household details" /><dl className="grid gap-5 border-b border-border pb-6 sm:grid-cols-2"><div><dt className="text-xs text-muted-foreground">Registration code</dt><dd className="mono mt-1 text-sm font-bold">{family.code}</dd></div><div><dt className="text-xs text-muted-foreground">Pincode</dt><dd className="mt-1 text-sm font-bold">{family.pincode}</dd></div><div><dt className="text-xs text-muted-foreground">Gotra</dt><dd className="mt-1 text-sm font-bold">{family.gotra || 'Not provided'}</dd></div></dl><h3 className="mt-6 text-sm font-extrabold">Members · {family.members.length}</h3><div className="mt-3 divide-y divide-border">{family.members.map(member => <div key={member.id} className="flex flex-col gap-3 py-4 sm:flex-row sm:items-start sm:justify-between"><div><p className="text-sm font-bold">{member.name}</p><p className="text-xs text-muted-foreground">{member.relationship} · {member.age} years · {member.occupation}</p><p className="mt-1 text-xs text-muted-foreground">Highest qualification: <span className="font-semibold text-foreground">{member.qualification || 'Not provided'}</span></p><p className="mt-1 text-xs text-muted-foreground">Married status: <span className="font-semibold text-foreground">{member.marriedStatus || 'Not provided'}</span></p></div><span className="text-xs text-muted-foreground">{member.employment}</span></div>)}</div></Panel><div className="space-y-5"><Panel><SectionTitle title="Review decision" /><div className="grid gap-2"><button disabled={update.isPending} onClick={() => save('Approved')} className="rounded-xl bg-[#2f7048] py-3 text-sm font-bold text-white">Approve record</button><button disabled={update.isPending} onClick={() => save('Rejected')} className="rounded-xl border border-[#d9aaa1] py-3 text-sm font-bold text-[#8d3427]">Reject record</button><button disabled={update.isPending} onClick={() => save('Archived')} className="rounded-xl border border-border py-3 text-sm font-bold">Archive record</button></div>{saved && <p className="mt-3 text-xs font-bold">{saved}</p>}</Panel><Panel><SectionTitle title="Internal notes" action={<button disabled={update.isPending} onClick={() => save(status)} className="text-xs font-bold text-[hsl(var(--accent))]"><Save size={13} /> Save</button>} /><textarea value={note} onChange={e => setNote(e.target.value)} className="min-h-28 w-full resize-y rounded-xl border border-input bg-background p-3 text-sm outline-none focus:border-[hsl(var(--accent))]" /><p className="mt-2 text-[11px] text-muted-foreground">Visible to authorised reviewers only.</p></Panel></div></div></AdminShell>;
}

export function AdminMaster({ kind }: { kind: 'dynamic' | 'gotra' | 'tehsil' }) {
  const title = kind === 'dynamic' ? 'Dynamic fields' : kind === 'gotra' ? 'Gotra master data' : 'Tehsil master data';
  const gotras = useListAdminGotras();
  const tehsils = useListAdminTehsils();
  const dynamics = useListAdminDynamicFields();
  const createGotra = useCreateGotra();
  const createTehsil = useCreateTehsil();
  const createDynamic = useCreateDynamicField();
  const sourceRows = useMemo<any[]>(() => kind === 'dynamic' ? (dynamics.data || []) : kind === 'gotra' ? (gotras.data || []) : (tehsils.data || []), [kind, dynamics.data, gotras.data, tehsils.data]);
  const [rows, setRows] = useState<any[]>([]);
  useEffect(() => setRows(sourceRows), [sourceRows]);
  const [query, setQuery] = useState('');
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState({ name: '', abbr: '', district: 'Faridabad', state: 'Haryana', description: '', rishi: '', lineage: '', type: 'Text' });
  const filtered = rows.filter(row => JSON.stringify(row).toLowerCase().includes(query.toLowerCase()));
  const addRecord = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!draft.name.trim()) return;
    if (kind === 'tehsil') {
      const record = await createTehsil.mutateAsync({ data: { name: draft.name.trim(), abbreviation: draft.abbr.trim().toUpperCase(), district: draft.district.trim(), state: draft.state.trim(), active: true } });
      setRows(current => [...current, record]);
    } else if (kind === 'gotra') {
      const record = await createGotra.mutateAsync({ data: { name: draft.name.trim(), description: draft.description.trim(), rishi: draft.rishi.trim(), lineage: draft.lineage.trim(), dwaracharya: '', active: true } });
      setRows(current => [...current, record]);
    } else {
      const record = await createDynamic.mutateAsync({ data: { name: draft.name.trim(), type: draft.type as "Text" | "Select" | "Multi-select" | "Number", required: false, public: false, admin: true, directory: false, sortOrder: rows.length + 1, active: true } });
      setRows(current => [...current, record]);
    }
    setDraft({ name: '', abbr: '', district: 'Faridabad', state: 'Haryana', description: '', rishi: '', lineage: '', type: 'Text' });
    setOpen(false);
  };
  return <AdminShell title={title}><PageIntro eyebrow="Configuration" title={title} body="Keep shared vocabulary consistent across forms, directory views and reports." action={<button onClick={() => setOpen(true)} className="inline-flex items-center gap-2 rounded-full bg-[hsl(var(--primary))] px-5 py-3 text-sm font-bold text-white"><Plus size={15} /> Add record</button>} /><Panel><div className="flex flex-col gap-3 md:flex-row md:items-center"><SearchBox value={query} onChange={setQuery} placeholder="Search master data" /><span className="text-xs text-muted-foreground md:ml-auto">{filtered.length} records</span></div>{open && <form onSubmit={addRecord} className="mt-5 rounded-2xl border border-[hsl(var(--accent))]/30 bg-[hsl(var(--accent))]/5 p-5"><div className="flex items-center justify-between"><SectionTitle title={`Add ${kind === 'tehsil' ? 'tehsil' : kind === 'gotra' ? 'gotra' : 'field'}`} /><button type="button" onClick={() => setOpen(false)} className="text-xs font-bold text-muted-foreground">Cancel</button></div><div className="mt-4 grid gap-4 sm:grid-cols-2">{<label className="text-sm font-bold">Name<input required autoFocus value={draft.name} onChange={e => setDraft({ ...draft, name: e.target.value })} className="mt-2 w-full rounded-xl border border-input bg-background px-4 py-3 font-normal outline-none focus:border-[hsl(var(--accent))]" placeholder={kind === 'tehsil' ? 'For example, Badkhal' : kind === 'gotra' ? 'For example, Kashyap' : 'Field name'} /></label>}{kind === 'tehsil' && <><label className="text-sm font-bold">Abbreviation<input required maxLength={5} value={draft.abbr} onChange={e => setDraft({ ...draft, abbr: e.target.value })} className="mt-2 w-full rounded-xl border border-input bg-background px-4 py-3 font-normal outline-none focus:border-[hsl(var(--accent))]" placeholder="BDK" /></label><label className="text-sm font-bold">District<input value={draft.district} onChange={e => setDraft({ ...draft, district: e.target.value })} className="mt-2 w-full rounded-xl border border-input bg-background px-4 py-3 font-normal outline-none focus:border-[hsl(var(--accent))]" /></label><label className="text-sm font-bold">State<input value={draft.state} onChange={e => setDraft({ ...draft, state: e.target.value })} className="mt-2 w-full rounded-xl border border-input bg-background px-4 py-3 font-normal outline-none focus:border-[hsl(var(--accent))]" /></label></>}{kind === 'gotra' && <><label className="text-sm font-bold">Rishi<input value={draft.rishi} onChange={e => setDraft({ ...draft, rishi: e.target.value })} className="mt-2 w-full rounded-xl border border-input bg-background px-4 py-3 font-normal outline-none focus:border-[hsl(var(--accent))]" placeholder="Rishi name" /></label><label className="text-sm font-bold sm:col-span-2">Description<textarea value={draft.description} onChange={e => setDraft({ ...draft, description: e.target.value })} className="mt-2 min-h-24 w-full rounded-xl border border-input bg-background px-4 py-3 font-normal outline-none focus:border-[hsl(var(--accent))]" /></label></>}{kind === 'dynamic' && <label className="text-sm font-bold">Type<select value={draft.type} onChange={e => setDraft({ ...draft, type: e.target.value })} className="mt-2 w-full rounded-xl border border-input bg-background px-4 py-3 font-normal outline-none"><option>Text</option><option>Select</option><option>Multi-select</option><option>Number</option></select></label>}</div><button type="submit" className="mt-5 rounded-full bg-[hsl(var(--primary))] px-5 py-3 text-sm font-bold text-white">Save record</button></form>}{filtered.length ? <div className="mt-5 overflow-x-auto"><table className="w-full min-w-[650px] text-left text-sm"><thead className="border-b border-border text-[10px] uppercase tracking-[.12em] text-muted-foreground"><tr><th className="pb-3">Name</th><th className="pb-3">{kind === 'dynamic' ? 'Type' : 'Description'}</th><th className="pb-3">{kind === 'dynamic' ? 'Visibility' : 'Status'}</th><th className="pb-3">Action</th></tr></thead><tbody className="divide-y divide-border">{filtered.map((row, index) => <tr key={`${row.name}-${index}`}><td className="py-4 font-bold">{row.name}</td><td className="max-w-sm py-4 text-muted-foreground">{kind === 'dynamic' ? row.type : kind === 'gotra' ? (row.description || '—') : `${row.district}, ${row.state}`}</td><td className="py-4">{kind === 'dynamic' ? <span className="text-xs text-muted-foreground">{row.public ? 'Public' : 'Admin only'}</span> : <Badge tone="good">Active</Badge>}</td><td className="py-4"><button className="text-xs font-bold text-[hsl(var(--accent))]">Edit</button></td></tr>)}</tbody></table></div> : <EmptyState title={`No ${title.toLowerCase()} yet`} body="Use Add record above to create the first entry." />}</Panel></AdminShell>;
}

export function AdminCollection({ kind }: { kind: 'population' | 'employment' }) {
  const title = kind === 'population' ? 'Population' : 'Employment';
  const report = useGetReportSummary();
  const data = report.data;
  const rows = kind === 'population' ? data?.locations ? [{ label: 'Approved locations', count: data.locations }] : [] : data?.employment || [];
  return <AdminShell title={title}><PageIntro eyebrow="Reporting" title={`${title} intelligence`} body="Privacy-safe aggregates from approved family records." /><div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4"><Stat label="Records" value={String(data?.families ?? 0)} detail="Approved families" accent /><Stat label="People" value={String(data?.people ?? 0)} detail="Approved members" /><Stat label="Coverage" value={String(data?.locations ?? 0)} detail="Unique locations" /><Stat label="Categories" value={String(rows.length)} detail="Available groups" /></div><div className="mt-6"><Panel>{rows.length ? <div className="divide-y divide-border">{rows.map(row => <div key={row.label} className="flex justify-between py-3 text-sm"><span>{row.label}</span><b>{row.count}</b></div>)}</div> : <EmptyState title="No aggregate data yet" body="Approved records will populate this report automatically." />}</Panel></div></AdminShell>;
}

export function AdminReports() {
  const report = useGetReportSummary();
  const data = report.data;
  const groups = [
    ['Gotras', data?.gotras || []],
    ['Employment', data?.employment || []],
    ['Qualifications', data?.qualification || []],
    ['Married status', data?.marriedStatus || []],
  ] as const;
  return <AdminShell title="Reports"><PageIntro eyebrow="Reporting" title="Reports" body="Privacy-safe summaries from approved records." /><div className="grid gap-4 md:grid-cols-2">{groups.map(([title, rows]) => <Panel key={title}><SectionTitle title={title} />{rows.length ? <div className="divide-y divide-border">{rows.map(row => <div key={row.label} className="flex justify-between py-3 text-sm"><span>{row.label}</span><b>{row.count}</b></div>)}</div> : <EmptyState title="No data" body="Waiting for approved records." />}</Panel>)}</div></AdminShell>;
}
export function AdminUsers() {
  const users = useListAdminUsers();
  const rows = users.data || [];
  return <AdminShell title="Users"><PageIntro eyebrow="Access control" title="Workspace users" body="Users and roles returned by the configured identity provider." /><Panel><div className="flex items-center gap-2 text-sm font-bold"><Users size={17} /> {rows.length} users</div>{rows.length ? <div className="mt-5 divide-y divide-border">{rows.map(user => <div key={user.id} className="flex flex-col gap-1 py-4 sm:flex-row sm:justify-between"><div><p className="text-sm font-bold">{user.name}</p><p className="text-xs text-muted-foreground">{user.email}</p></div><Badge tone={user.status === 'Active' ? 'good' : 'bad'}>{user.role} · {user.status}</Badge></div>)}</div> : <EmptyState title="No users returned" body="Configure Clerk to list workspace identities." />}</Panel></AdminShell>;
}
export function AdminAudit() {
  const logs = useListAuditLogs();
  const rows = logs.data || [];
  return <AdminShell title="Audit logs"><PageIntro eyebrow="Accountability" title="Audit logs" body="Authorised workspace actions recorded by the application." /><Panel><div className="flex items-center gap-2 text-sm font-bold"><FileText size={17} /> {rows.length} events</div>{rows.length ? <div className="mt-5 divide-y divide-border">{rows.map(log => <div key={log.id} className="py-4"><p className="text-sm font-bold">{log.action} · {log.entity}</p><p className="mt-1 text-xs text-muted-foreground">{log.actorEmail} · {new Date(log.createdAt).toLocaleString()}</p></div>)}</div> : <EmptyState title="No audit events yet" body="Authorised workspace actions will appear here." />}</Panel></AdminShell>;
}
export function AdminAccount() {
  return <AdminShell title="Account"><PageIntro eyebrow="Your account" title="Account settings" body="Identity and security settings are managed by Clerk." /><div className="grid max-w-3xl gap-5"><Panel><SectionTitle title="Profile" /><p className="text-sm leading-6 text-muted-foreground">Sign out and use the identity provider account portal to change profile or authentication settings.</p></Panel><Panel><SectionTitle title="Security & privacy" /><CheckLine>Passwords are never sent to or stored by this application.</CheckLine><CheckLine>Workspace access is limited to the configured superadmin account.</CheckLine></Panel></div></AdminShell>;
}