import React, { useEffect, useMemo, useState } from 'react';
import { Award, BadgeCheck, BookOpen, CalendarDays, CheckCircle2, Medal, Sparkles, Star, TrendingUp, Users } from 'lucide-react';
import { demoData } from './demoData.js';

const percent = (part, total) => total ? Math.round(part / total * 100) : 0;
const initials = (name) => String(name || '?').split(/\s+/).map((part) => part[0]).slice(0, 2).join('').toUpperCase();

export default function RecognitionPage({ apiFetch, notify, user }) {
  const [records, setRecords] = useState({ artisans: [], workflow: [], quality: [], attendance: [], knowledge: [] });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    const resources = user.role === 'Artisan'
      ? ['workflow', 'quality', 'attendance', 'knowledge']
      : ['artisans', 'workflow', 'quality', 'attendance', 'knowledge'];
    Promise.all(resources.map(async (resource) => {
      const { records: items } = await apiFetch(`/records/${resource}`);
      return [resource, items];
    })).then((items) => {
      if (active) setRecords((current) => ({ ...current, ...Object.fromEntries(items) }));
    }).catch((error) => notify(error.message, 'error')).finally(() => {
      if (active) setLoading(false);
    });
    return () => { active = false; };
  }, [apiFetch, notify, user.role]);

  const data = useMemo(() => {
    const hasSavedDemoRecords = Object.values(records).flat().some((record) => record.demoRecord);
    const artisans = user.role === 'Artisan'
      ? [{ name: user.name }]
      : records.artisans.length ? records.artisans : demoData.artisans;
    const workflow = records.workflow.length ? records.workflow : demoData.workflow;
    const quality = records.quality.length ? records.quality : demoData.quality;
    const attendance = records.attendance.length ? records.attendance : demoData.attendance;
    const knowledge = records.knowledge.length ? records.knowledge : demoData.knowledge;
    const ranked = artisans.map((artisan) => {
      const name = artisan.name;
      const artisanTasks = workflow.filter((task) => task.artisan === name);
      const completed = artisanTasks.filter((task) => task.stage === 'Completed').length;
      const taskCount = Number.isFinite(Number(artisan.completedTasks)) && artisan.completedTasks !== undefined
        ? Number(artisan.completedTasks)
        : artisanTasks.length ? completed : null;
      const inspections = quality.filter((item) => item.artisan === name);
      const accepted = inspections.filter((item) => item.result === 'Accepted').length;
      const qualityScore = inspections.length ? percent(accepted, inspections.length) : null;
      const attendanceRows = attendance.filter((item) => item.artisan === name);
      const attendanceScore = attendanceRows.length
        ? percent(attendanceRows.filter((item) => item.status === 'Present').length, attendanceRows.length)
        : null;
      const knowledgeCount = knowledge.filter((item) => item.artisan === name).length;
      return { ...artisan, taskCount, qualityScore, attendanceScore, knowledgeCount, hasKnowledgeData: knowledge.length > 0 };
    });
    const maxTasks = Math.max(1, ...ranked.map((artisan) => artisan.taskCount || 0));
    const scored = ranked.map((artisan) => {
      const components = [];
      if (artisan.taskCount !== null) components.push([artisan.taskCount / maxTasks * 100, 0.3]);
      if (artisan.qualityScore !== null) components.push([artisan.qualityScore, 0.3]);
      if (artisan.attendanceScore !== null) components.push([artisan.attendanceScore, 0.2]);
      if (artisan.hasKnowledgeData) components.push([Math.min(100, artisan.knowledgeCount * 50), 0.2]);
      const weight = components.reduce((sum, item) => sum + item[1], 0);
      const score = weight ? Math.round(components.reduce((sum, item) => sum + item[0] * item[1], 0) / weight) : null;
      const badges = [];
      if (artisan.qualityScore !== null && artisan.qualityScore >= 90) badges.push('Quality Champion');
      if (artisan.knowledgeCount) badges.push('Knowledge Contributor');
      if (artisan.attendanceScore !== null && artisan.attendanceScore >= 90) badges.push('Consistent Performer');
      if (artisan.taskCount !== null && artisan.taskCount >= maxTasks * 0.8) badges.push('Production Star');
      if (artisan.knowledgeCount) badges.push('Problem Solver');
      return { ...artisan, score, badges: [...new Set(badges)] };
    }).sort((left, right) => (right.score ?? -1) - (left.score ?? -1));
    const usedFallback = !records.workflow.length || !records.quality.length || !records.attendance.length || !records.knowledge.length
      || (user.role !== 'Artisan' && !records.artisans.length);
    return { scored, hasSavedDemoRecords, usedFallback };
  }, [records, user.name, user.role]);

  const featured = data.scored[0];
  return <section className="recognition-page">
    <div className="page-title-row">
      <div><div className="eyebrow"><span className="eyebrow-dot"/> PEOPLE / RECOGNITION</div><h1>Artisan Recognition</h1><p className="page-subtitle">A fair celebration of quality, reliability, completed work and shared knowledge.</p></div>
      <span className="recognition-week"><CalendarDays size={15}/> Week of {new Intl.DateTimeFormat('en-IN', { month: 'short', day: 'numeric' }).format(new Date())}</span>
    </div>
    {(data.usedFallback || data.hasSavedDemoRecords) && <div className="demo-notice"><Sparkles size={15}/><span><strong>Demo recognition</strong> · Illustrative examples appear wherever this workspace has no corresponding records.</span></div>}
    <div className="recognition-hero">
      <span className="recognition-hero-icon"><Award size={25}/></span>
      <div><span className="ai-eyebrow">THIS WEEK, WE CELEBRATE</span><h2>{featured?.name || 'Every artisan in the workshop'}</h2><p>{featured?.score !== null && featured?.score !== undefined ? `${featured.score} recognition points · ${featured.badges.slice(0, 2).join(' · ') || 'Steady contribution'}` : 'Add dated work, quality and attendance records to calculate recognition.'}</p></div>
      <div className="recognition-hero-stat"><strong>{data.scored.length}</strong><span>makers celebrated</span></div>
    </div>
    <div className="recognition-stats">
      <div className="panel recognition-stat"><span className="summary-icon"><CheckCircle2 size={18}/></span><div><small>Quality-led</small><strong>{data.scored.filter((item) => item.qualityScore !== null && item.qualityScore >= 90).length} artisans</strong></div></div>
      <div className="panel recognition-stat"><span className="summary-icon gold"><BookOpen size={18}/></span><div><small>Knowledge shared</small><strong>{data.scored.reduce((sum, item) => sum + item.knowledgeCount, 0)} contributions</strong></div></div>
      <div className="panel recognition-stat"><span className="summary-icon clay"><Users size={18}/></span><div><small>Team reliability</small><strong>{data.scored.some((item) => item.attendanceScore !== null) ? `${Math.round(data.scored.reduce((sum, item) => sum + (item.attendanceScore || 0), 0) / data.scored.filter((item) => item.attendanceScore !== null).length)}% attendance` : 'Not enough data'}</strong></div></div>
    </div>
    <div className="panel recognition-panel">
      <div className="panel-heading"><div><h2>Weekly recognition board</h2><p>Scores balance output, accepted quality, attendance and knowledge sharing — not speed alone.</p></div><span className="recognition-method"><TrendingUp size={14}/> Fair score</span></div>
      {loading ? <div className="table-state"><span className="spinner"/> Loading recognition…</div> : <div className="recognition-list">{data.scored.map((artisan, index) => <article className="recognition-row" key={artisan.name}>
        <span className={`recognition-rank rank-${index + 1}`}>{index === 0 ? <Medal size={17}/> : `0${index + 1}`}</span>
        <span className="recognition-avatar">{initials(artisan.name)}</span>
        <div className="recognition-person"><strong>{artisan.name}</strong><small>{artisan.craft || artisan.skills || 'Artisan'} · {artisan.taskCount} completed tasks</small></div>
        <div className="recognition-badges">{artisan.badges.slice(0, 2).map((badge) => <span className="recognition-badge" key={badge}><BadgeCheck size={13}/>{badge}</span>)}</div>
        <div className="recognition-score"><strong>{artisan.score ?? '—'}</strong><small>points</small></div>
      </article>)}</div>}
    </div>
    <div className="recognition-note"><Star size={16}/><span><strong>Recognition is about the whole craft.</strong> Quality, attendance, completed tasks and helpful knowledge all contribute. The score is a guide for appreciation, not a wage or disciplinary measure.</span></div>
  </section>;
}
