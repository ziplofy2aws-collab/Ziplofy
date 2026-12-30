'use client';
import React, { useState, useEffect, useCallback, useMemo, useRef } from 'react';
import { Plus, Trash2, Pencil, Workflow, Search, Columns3, List, ChevronDown, RefreshCw, UserRound, X, FolderPlus, ArrowDownUp, ListFilter } from 'lucide-react';
import Input from '@/components/ui/Input';
import Modal from '@/components/ui/Modal';
import { pipelineApi } from '@/lib/api';
import { getCached, cachedRequest } from '@/lib/clientDashboardCache';
import type { Pipeline, Deal } from '@/types';
import toast from 'react-hot-toast';
import PipelineOverview from './PipelineOverview';
import { dealValue, money, STAGE_COLORS, dealCreatedInWeek } from './pipeline-analytics';
import { avatarInitials, avatarPalette } from '../chat/inbox-avatar';
import './pipeline.css';

const primaryBtn = 'pl-btn pl-btn-primary';
const secondaryBtn = 'pl-btn pl-btn-secondary';
const dangerBtn = 'pl-btn pl-btn-danger';
const fieldClass = 'pl-dialog-select';

const dealContactName = (d: Deal) =>
  d.contactName || (typeof d.contact === 'object' && d.contact ? d.contact.name : '') || '';
const dealContactPhone = (d: Deal) =>
  d.contactPhone || (typeof d.contact === 'object' && d.contact ? (d.contact.phone || '') : '') || '';

export default function PipelinesPage() {
  const [pipelines, setPipelines] = useState<Pipeline[]>([]);
  const [selectedPipeline, setSelectedPipeline] = useState<Pipeline | null>(null);
  const [deals, setDeals] = useState<Record<string, Deal[]>>({});
  const [loading, setLoading] = useState(true);
  const [dealsLoading, setDealsLoading] = useState(false);
  const [loadError, setLoadError] = useState(false);
  const [query, setQuery] = useState('');
  const [stageFilter, setStageFilter] = useState('all');
  const [weekFilter, setWeekFilter] = useState<number | null>(null);
  const [sort, setSort] = useState<'default' | 'value' | 'title'>('default');
  const [view, setView] = useState<'board' | 'list'>('board');
  const requestRef = useRef(0);
  const selectedRef = useRef<string | null>(null);
  const [showPipelineModal, setShowPipelineModal] = useState(false);
  const [showDealModal, setShowDealModal] = useState(false);
  const [pipelineForm, setPipelineForm] = useState({ name: '', stages: ['Lead', 'Qualified', 'Proposal', 'Won', 'Lost'] });
  const [dealForm, setDealForm] = useState({ title: '', value: '', stage: '', contactName: '', contactPhone: '' });
  const [editingDeal, setEditingDeal] = useState<Deal | null>(null);
  const [newStage, setNewStage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [dragDealId, setDragDealId] = useState<string | null>(null);
  const [dragOverStage, setDragOverStage] = useState<string | null>(null);
  const [selectedDeals, setSelectedDeals] = useState<Set<string>>(new Set());

  const groupDeals = useCallback((pipeline: Pipeline, allDeals: Deal[]) => {
    const grouped: Record<string, Deal[]> = Object.create(null);
    (pipeline.stages || []).forEach(s => { grouped[s.name] = []; });
    allDeals.forEach((d: Deal) => { if (grouped[d.stage]) grouped[d.stage].push(d); else grouped[d.stage] = [d]; });
    return grouped;
  }, []);

  const loadDeals = useCallback(async (pipeline: Pipeline) => {
    if (selectedRef.current !== pipeline._id) return;
    const request = ++requestRef.current;
    const key = `pipelines:get:${pipeline._id}`;
    type Res = { data: { data?: Deal[] | { deals?: Deal[] } } };
    const apply = (res: Res) => {
      const pd = res.data.data;
      const allDeals: Deal[] = Array.isArray(pd) ? pd : (pd?.deals || []);
      setDeals(groupDeals(pipeline, allDeals));
    };
    const cached = getCached<Res>(key);
    if (cached) apply(cached);
    setDealsLoading(!cached);
    setLoadError(false);
    const r = await cachedRequest(key, () => pipelineApi.get(pipeline._id));
    if (request !== requestRef.current || selectedRef.current !== pipeline._id) return;
    if (r) apply(r);
    else setLoadError(true);
    setDealsLoading(false);
  }, [groupDeals]);

  useEffect(() => {
    const cached = getCached<{ data: { data?: Pipeline[] } }>('pipelines:list');
    if (cached) {
      const pipes = cached.data.data || [];
      setPipelines(pipes);
      if (pipes.length > 0) setSelectedPipeline(pipes[0]);
      setLoading(false);
    }
    cachedRequest('pipelines:list', () => pipelineApi.list())
      .then(r => {
        if (r) {
          const pipes = r.data.data || [];
          setPipelines(pipes);
          if (pipes.length > 0) setSelectedPipeline(pipes[0]);
        } else if (!cached) {
          setLoadError(true);
        }
      }).finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    selectedRef.current = selectedPipeline?._id || null;
    setDeals({});
    setStageFilter('all');
    setWeekFilter(null);
    setQuery('');
    setSelectedDeals(new Set());
    if (selectedPipeline) loadDeals(selectedPipeline);
  }, [selectedPipeline, loadDeals]);

  const toggleSelectDeal = (dealId: string) => {
    setSelectedDeals(cur => {
      const next = new Set(cur);
      if (next.has(dealId)) next.delete(dealId); else next.add(dealId);
      return next;
    });
  };

  useEffect(() => { setSelectedDeals(new Set()); }, [query, stageFilter, weekFilter]);

  const visibleDeals = useMemo(() => {
    const result: Record<string, Deal[]> = Object.create(null);
    const term = query.trim().toLowerCase();
    for (const [stage, list] of Object.entries(deals)) {
      result[stage] = list.filter(d => (stageFilter === 'all' || stage === stageFilter) && (weekFilter === null || dealCreatedInWeek(d, weekFilter)) && (!term || [d.title, dealContactName(d), dealContactPhone(d)].join(' ').toLowerCase().includes(term)));
      if (sort === 'value') result[stage].sort((a,b) => dealValue(b)-dealValue(a));
      if (sort === 'title') result[stage].sort((a,b) => a.title.localeCompare(b.title));
    }
    return result;
  }, [deals, query, stageFilter, sort, weekFilter]);
  const allDealIds = Object.values(visibleDeals).flat().map(d => d._id);
  const allSelected = allDealIds.length > 0 && allDealIds.every(id => selectedDeals.has(id));
  const toggleSelectAll = () => {
    setSelectedDeals(cur => {
      const next = new Set(cur);
      allDealIds.forEach(id => allSelected ? next.delete(id) : next.add(id));
      return next;
    });
  };

  const handleBulkDelete = async () => {
    if (submitting || !selectedPipeline || selectedDeals.size === 0) return;
    if (!confirm(`Delete ${selectedDeals.size} selected deal(s)? This cannot be undone.`)) return;
    setSubmitting(true);
    const ids = Array.from(selectedDeals);
    let failed = 0;
    for (const id of ids) {
      try { await pipelineApi.deleteDeal(selectedPipeline._id, id); }
      catch { failed++; }
    }
    if (failed) toast.error(`${failed} deal(s) could not be deleted`);
    else toast.success(`${ids.length} deal(s) deleted`);
    setSelectedDeals(new Set());
    await loadDeals(selectedPipeline);
    setSubmitting(false);
  };

  const handleCreatePipeline = async () => {
    if (submitting) return;
    if (!pipelineForm.name.trim()) { toast.error('Pipeline name required'); return; }
    if (!pipelineForm.stages.length) { toast.error('Add at least one stage'); return; }
    setSubmitting(true);
    try {
      const stages = pipelineForm.stages.map((s, i) => ({
        id: s.toLowerCase().replace(/[^a-z0-9]/g, '_'),
        name: s,
        color: ['#3B82F6', '#F59E0B', '#8B5CF6', '#EC4899', '#10B981', '#EF4444'][i % 6],
        order: i,
      }));
      await pipelineApi.create({ name: pipelineForm.name, stages });
      toast.success('Pipeline created');
      setShowPipelineModal(false);
      setPipelineForm({ name: '', stages: ['Lead', 'Qualified', 'Proposal', 'Won', 'Lost'] });
      pipelineApi.list().then(r => { const pipes = r.data.data || []; setPipelines(pipes); if (pipes.length) setSelectedPipeline(pipes[pipes.length - 1]); });
    } catch (err: unknown) {
      const error = err as { response?: { data?: { message?: string } } };
      toast.error(error.response?.data?.message || 'Failed');
    } finally {
      setSubmitting(false);
    }
  };

  const openNewDeal = (stage?: string) => {
    if (!selectedPipeline) return;
    setEditingDeal(null);
    setDealForm({ title: '', value: '', stage: stage || selectedPipeline.stages?.[0]?.name || 'Lead', contactName: '', contactPhone: '' });
    setShowDealModal(true);
  };

  const openEditDeal = (deal: Deal) => {
    setEditingDeal(deal);
    setDealForm({
      title: deal.title || '',
      value: String(deal.value ?? ''),
      stage: deal.stage,
      contactName: dealContactName(deal),
      contactPhone: dealContactPhone(deal),
    });
    setShowDealModal(true);
  };

  const handleSaveDeal = async () => {
    if (submitting || !selectedPipeline) return;
    if (!dealForm.title.trim()) { toast.error('Deal title required'); return; }
    setSubmitting(true);
    try {
      const payload = { ...dealForm, value: parseFloat(dealForm.value) || 0 };
      if (editingDeal) {
        await pipelineApi.updateDeal(selectedPipeline._id, editingDeal._id, payload);
        toast.success('Deal updated');
      } else {
        await pipelineApi.addDeal(selectedPipeline._id, payload);
        toast.success('Deal created');
      }
      setShowDealModal(false);
      setEditingDeal(null);
      await loadDeals(selectedPipeline);
    } catch { toast.error('Failed'); } finally { setSubmitting(false); }
  };

  const handleDeleteDeal = async () => {
    if (submitting || !selectedPipeline || !editingDeal) return;
    if (!confirm(`Delete deal "${editingDeal.title}"?`)) return;
    setSubmitting(true);
    try {
      await pipelineApi.deleteDeal(selectedPipeline._id, editingDeal._id);
      toast.success('Deal deleted');
      setShowDealModal(false);
      setEditingDeal(null);
      await loadDeals(selectedPipeline);
    } catch { toast.error('Failed'); } finally { setSubmitting(false); }
  };

  const moveDeal = async (dealId: string, fromStage: string, toStage: string) => {
    if (!selectedPipeline || fromStage === toStage) return;
    setDeals(cur => {
      const moving = (cur[fromStage] || []).find(d => d._id === dealId);
      if (!moving) return cur;
      return {
        ...cur,
        [fromStage]: (cur[fromStage] || []).filter(d => d._id !== dealId),
        [toStage]: [...(cur[toStage] || []), { ...moving, stage: toStage }],
      };
    });
    try {
      await pipelineApi.updateDeal(selectedPipeline._id, dealId, { stage: toStage });
    } catch {
      if (selectedRef.current === selectedPipeline._id) {
        // Roll back only this deal, preserving any other successful moves.
        setDeals(cur => {
          const moving = (cur[toStage] || []).find(d => d._id === dealId);
          if (!moving) return cur;
          return { ...cur, [toStage]: (cur[toStage] || []).filter(d => d._id !== dealId), [fromStage]: [...(cur[fromStage] || []), { ...moving, stage: fromStage }] };
        });
      }
      toast.error('Could not move deal');
    }
  };

  const handleDeletePipeline = async (p: Pipeline) => {
    if (!p?._id) return;
    if (!confirm(`Delete pipeline "${p.name}"? This removes its stages and deals.`)) return;
    try {
      await pipelineApi.delete(p._id);
      toast.success('Pipeline deleted');
      const r = await pipelineApi.list();
      const pipes = r.data.data || [];
      setPipelines(pipes);
      setSelectedPipeline(prev => (prev?._id === p._id ? (pipes[0] || null) : prev));
    } catch (err: unknown) {
      const error = err as { response?: { data?: { message?: string } } };
      toast.error(error.response?.data?.message || 'Failed to delete pipeline');
    }
  };

  const addStage = () => { const name = newStage.trim(); if (name && !pipelineForm.stages.some(s => s.toLowerCase() === name.toLowerCase())) { setPipelineForm({ ...pipelineForm, stages: [...pipelineForm.stages, name] }); setNewStage(''); } };
  const removeStage = (idx: number) => setPipelineForm({ ...pipelineForm, stages: pipelineForm.stages.filter((_, i) => i !== idx) });

  const currency = (selectedPipeline as (Pipeline & { currency?: string }) | null)?.currency || 'INR';
  const fmt = (n: number) => money(n, currency);
  const stageTotal = (name: string) => (visibleDeals[name] || []).reduce((sum, d) => sum + dealValue(d), 0);
  const boardStages = [...(selectedPipeline?.stages || [])];
  Object.keys(deals).filter(name => !boardStages.some(st => st.name === name)).forEach(name => boardStages.push({ _id: name, name, color: '#94a3b8', order: boardStages.length, deals: [] }));
  const shownStages = stageFilter === 'all' ? boardStages : boardStages.filter(st => st.name === stageFilter);
  const renderContact = (deal: Deal) => {
    const name = dealContactName(deal);
    const phone = dealContactPhone(deal);
    const [light, dark, ink] = avatarPalette(phone || name || deal._id);
    return <div className="pl-deal-contact"><span className="pl-deal-avatar" style={{background: "linear-gradient(145deg," + light + "," + dark + ")", color:ink}}>{name ? avatarInitials(name) : <UserRound size={14}/>}</span><div><span>{name || (phone ? 'Contact' : 'No contact')}</span>{phone && <small>{phone}</small>}</div></div>;
  };

  return (
    <main className="pl-shell">
      <header className="pl-page-header">
        <div className="pl-title-block">
          <div><h1>Sales pipeline</h1><p>Manage deals and monitor sales performance.</p></div>
        </div>
        <div className="pl-header-actions">
          <button type="button" className="pl-btn pl-btn-secondary" onClick={() => setShowPipelineModal(true)}><FolderPlus size={17}/> New pipeline</button>
          {selectedPipeline && <button type="button" className="pl-btn pl-btn-primary" onClick={()=>openNewDeal()}><Plus size={17}/> Add deal</button>}
        </div>
      </header>

      {pipelines.length > 0 && <nav className="pl-pipeline-toolbar" aria-label="Pipeline controls">
        <div className="pl-workspace-selector">
          <span className="pl-picker-icon"><Workflow size={19}/></span>
          <label className="pl-pipeline-picker"><span>Pipeline</span><div><select aria-label="Select pipeline" value={selectedPipeline?._id || ''} onChange={e=>{const pipeline=pipelines.find(p=>p._id===e.target.value);if(pipeline)setSelectedPipeline(pipeline);}}>{pipelines.map(p=><option key={p._id} value={p._id}>{p.name}</option>)}</select><ChevronDown size={15}/></div></label>
        </div>
        <div className="pl-workspace-actions">
          {selectedPipeline && <><button type="button" className="pl-icon-btn pl-refresh" title="Refresh pipeline" aria-label="Refresh pipeline" disabled={dealsLoading} onClick={()=>loadDeals(selectedPipeline)}><RefreshCw size={16} className={dealsLoading?'pl-spin':''}/></button>
          <span className="pl-toolbar-divider" aria-hidden="true"/>
          <button type="button" className="pl-icon-btn pl-pipeline-delete" title="Delete selected pipeline" aria-label="Delete selected pipeline" onClick={()=>handleDeletePipeline(selectedPipeline)}><Trash2 size={16}/></button></>}
        </div>
      </nav>}

      {loading || (selectedPipeline && dealsLoading && !Object.keys(deals).length) ? <div className="pl-loading" aria-busy="true" aria-label="Loading pipeline">
        <div className="pl-skeleton-metrics">{[0,1,2,3].map(i=><div key={i}/>)}</div>
        <div className="pl-skeleton-chart"/><div className="pl-skeleton-chart"/>
      </div> : selectedPipeline ? <>
        {loadError && <div className="pl-warning" role="status">Could not refresh the pipeline. {Object.keys(deals).length === 0 ? "Analytics unavailable." : "Showing last loaded data."} <button type="button" onClick={()=>loadDeals(selectedPipeline)}>Try again</button></div>}
        {(!loadError || Object.keys(deals).length > 0) && <PipelineOverview pipeline={selectedPipeline} deals={deals} activeStage={stageFilter} onStageChange={setStageFilter} activeWeek={weekFilter} onWeekChange={setWeekFilter}/>}
        <section className="pl-board-section">
          <div className="pl-board-heading">
            <div><h2>Deals <span className="pl-count">{allDealIds.length}</span></h2></div>
            <div className="pl-board-tools">
              <label className="pl-search"><Search size={17}/><input value={query} onChange={e=>setQuery(e.target.value)} placeholder="Search deals..." aria-label="Search deals"/>{query && <button type="button" onClick={()=>setQuery('')} title="Clear search"><X size={15}/></button>}</label>
              <label className="pl-select"><ListFilter size={15}/><select aria-label="Filter deals by stage" value={stageFilter} onChange={e=>setStageFilter(e.target.value)}><option value="all">All stages</option>{boardStages.map(st=><option key={st.name} value={st.name}>{st.name}</option>)}</select><ChevronDown size={14}/></label>
              <label className="pl-select"><ArrowDownUp size={14}/><select aria-label="Sort deals" value={sort} onChange={e=>setSort(e.target.value as typeof sort)}><option value="default">Default order</option><option value="value">Highest value</option><option value="title">Name A–Z</option></select><ChevronDown size={14}/></label>
              <div className="pl-segments pl-view-switch" aria-label="Deal view"><button type="button" aria-pressed={view==='board'} onClick={()=>setView('board')} title="Board view" aria-label="Board view"><Columns3 size={16}/><span>Board</span></button><button type="button" aria-pressed={view==='list'} onClick={()=>setView('list')} title="List view" aria-label="List view"><List size={16}/><span>List</span></button></div>
            </div>
          </div>
          {weekFilter!==null && <div className="pl-week-filter" role="status"><span>Created week of {new Date(weekFilter).toLocaleDateString('en-IN',{day:'numeric',month:'short',year:'numeric'})}</span><button type="button" onClick={()=>setWeekFilter(null)}><X size={13}/> Clear week filter</button></div>}
          <div className="pl-selection-bar">
            <label><input type="checkbox" checked={allSelected} onChange={toggleSelectAll} disabled={!allDealIds.length}/> Select visible <span>{allDealIds.length} {allDealIds.length===1?'deal':'deals'}</span></label>
            {selectedDeals.size > 0 ? <div className="pl-selection-actions"><span>{selectedDeals.size} selected</span><button type="button" className="pl-text-btn" onClick={()=>setSelectedDeals(new Set())}>Clear</button><button type="button" className="pl-delete-btn" onClick={handleBulkDelete} disabled={submitting}><Trash2 size={14}/> Delete</button></div> : <span className="pl-drag-hint">{view==='board' ? 'Drag cards to change stage' : 'Click a deal to edit'}</span>}
          </div>
          {view==='board' ? <div className="pl-board" style={{'--pl-columns':Math.max(1,shownStages.length)} as React.CSSProperties}>
            {shownStages.map((stage,idx)=>{
              const accent = /^#[0-9a-f]{6}$/i.test(stage.color || '') ? stage.color : STAGE_COLORS[Math.max(0,boardStages.findIndex(s=>s.name===stage.name)) % STAGE_COLORS.length];
              const list = visibleDeals[stage.name] || [];
              return <section key={stage._id || stage.name} className="pl-stage" data-over={dragOverStage===stage.name} style={{'--stage-color':accent,'--pl-stage-delay':Math.min(idx,6)*45+'ms'} as React.CSSProperties}
                onDragOver={e=>{e.preventDefault(); if(dragOverStage!==stage.name)setDragOverStage(stage.name);}}
                onDragLeave={e=>{if(!(e.relatedTarget instanceof Node) || !e.currentTarget.contains(e.relatedTarget))setDragOverStage(cur=>cur===stage.name?null:cur);}}
                onDrop={e=>{e.preventDefault();const id=e.dataTransfer.getData('text/plain')||dragDealId;const from=e.dataTransfer.getData('from-stage');setDragOverStage(null);setDragDealId(null);if(id&&from)moveDeal(id,from,stage.name);}}>
                <header className="pl-stage-header">
                  <div className="pl-stage-title"><span className="pl-stage-dot"/><h3>{stage.name}</h3><span className="pl-stage-count">{list.length}</span><button type="button" className="pl-stage-add" onClick={()=>openNewDeal(stage.name)} title={`Add deal to ${stage.name}`} aria-label={`Add deal to ${stage.name}`}><Plus size={17}/></button></div>
                  <div className="pl-stage-value">{fmt(stageTotal(stage.name))}<span>stage value</span></div>
                </header>
                <div className="pl-stage-deals">
                  {list.map(deal=><article key={deal._id} draggable data-selected={selectedDeals.has(deal._id)} data-dragging={dragDealId===deal._id} className="pl-deal"
                    onDragStart={e=>{setDragDealId(deal._id);e.dataTransfer.effectAllowed='move';e.dataTransfer.setData('text/plain',deal._id);e.dataTransfer.setData('from-stage',deal.stage);}}
                    onDragEnd={()=>{setDragDealId(null);setDragOverStage(null);}}
                    onClick={()=>openEditDeal(deal)}>
                    <div className="pl-deal-top"><input type="checkbox" aria-label={`Select ${deal.title}`} checked={selectedDeals.has(deal._id)} onClick={e=>e.stopPropagation()} onChange={()=>toggleSelectDeal(deal._id)}/><h4>{deal.title}</h4><button type="button" className="pl-deal-edit" title="Edit deal" aria-label={`Edit ${deal.title}`} onClick={e=>{e.stopPropagation();openEditDeal(deal);}}><Pencil size={14}/></button></div>
                    <div className="pl-deal-value">{fmt(dealValue(deal))}</div>
                    {renderContact(deal)}
                  </article>)}
                  {!list.length && <div className="pl-stage-empty"><span className="pl-stage-empty-icon"><Workflow size={18}/></span>{query ? 'No matching deals' : 'No deals yet'}</div>}
                  <button type="button" className="pl-add-card" onClick={()=>openNewDeal(stage.name)}><Plus size={15}/> Add deal</button>
                </div>
              </section>;
            })}
          </div> : <div className="pl-list-wrap"><table className="pl-list-table"><thead><tr><th>Deal</th><th>Contact</th><th>Stage</th><th>Value</th><th>Edit</th></tr></thead><tbody>{Object.values(visibleDeals).flat().map(deal=><tr key={deal._id}>
            <td><div className="pl-table-name"><input type="checkbox" aria-label={`Select ${deal.title}`} checked={selectedDeals.has(deal._id)} onChange={()=>toggleSelectDeal(deal._id)}/><button type="button" onClick={()=>openEditDeal(deal)}>{deal.title}</button></div></td>
            <td>{renderContact(deal)}</td><td><span className="pl-list-stage" style={{'--stage-color':boardStages.find(st=>st.name===deal.stage)?.color || '#94a3b8'} as React.CSSProperties}><i/>{deal.stage}</span></td><td className="pl-table-money">{fmt(dealValue(deal))}</td><td><button type="button" className="pl-icon-btn" title="Edit deal" aria-label={`Edit ${deal.title}`} onClick={()=>openEditDeal(deal)}><Pencil size={14}/></button></td>
          </tr>)}</tbody></table>{!allDealIds.length && <div className="pl-stage-empty">No matching deals.</div>}</div>}
        </section>
      </> : <div className="pl-no-pipeline">
        <div className="pl-empty-icon" aria-hidden="true"><Workflow size={33} strokeWidth={1.55}/></div>
        <h2>{loadError ? 'Pipeline could not load' : 'Create your first sales pipeline'}</h2>
        <p>{loadError ? 'Refresh the page to try again.' : 'Organize leads into stages and see how opportunities move through your business.'}</p>
        <button type="button" className="pl-btn pl-btn-primary" onClick={()=>loadError?window.location.reload():setShowPipelineModal(true)}>{loadError?<RefreshCw size={17}/>:<Plus size={17}/>} {loadError?'Refresh':'New pipeline'}</button>
      </div>}


      <Modal isOpen={showPipelineModal} onClose={() => setShowPipelineModal(false)} title="Create pipeline">
        <div className="pl-dialog space-y-4">
          <Input label="Pipeline name" value={pipelineForm.name} onChange={(e) => setPipelineForm({ ...pipelineForm, name: e.target.value })} required />
          <div>
            <label className="mb-2 block text-[13px] font-medium text-admin-text">Stages</label>
            {pipelineForm.stages.map((s, i) => (
              <div key={i} className="mb-2 flex items-center gap-2">

                <span className="pl-stage-field">{s}</span>
                <button type="button" onClick={() => removeStage(i)} className="pl-dialog-remove" aria-label={`Remove stage ${s}`}>
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            ))}
            <div className="mt-2 flex gap-2">
              <Input aria-label="New stage name" value={newStage} onChange={(e) => setNewStage(e.target.value)} placeholder="New stage name" className="!flex-1" />
              <button type="button" className={secondaryBtn} onClick={addStage}>Add</button>
            </div>
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button type="button" className={secondaryBtn} onClick={() => setShowPipelineModal(false)}>Cancel</button>
            <button type="button" className={primaryBtn} onClick={handleCreatePipeline} disabled={submitting}>Create</button>
          </div>
        </div>
      </Modal>

      <Modal isOpen={showDealModal} onClose={() => { setShowDealModal(false); setEditingDeal(null); }} title={editingDeal ? 'Edit deal' : 'Add deal'}>
        <div className="space-y-4">
          <Input label="Title" value={dealForm.title} onChange={(e) => setDealForm({ ...dealForm, title: e.target.value })} required />
          <Input label={`Value (${currency})`} type="number" value={dealForm.value} onChange={(e) => setDealForm({ ...dealForm, value: e.target.value })} />
          <div>
            <label className="mb-1 block text-[13px] font-medium text-admin-text">Stage</label>
            <select
              value={dealForm.stage}
              onChange={(e) => setDealForm({ ...dealForm, stage: e.target.value })}
              className={fieldClass}
            >
              {(selectedPipeline?.stages || []).map(s => (
                <option key={s._id || s.name} value={s.name}>{s.name}</option>
              ))}
            </select>
          </div>
          <Input label="Contact name" value={dealForm.contactName} onChange={(e) => setDealForm({ ...dealForm, contactName: e.target.value })} />
          <Input label="Contact phone" value={dealForm.contactPhone} onChange={(e) => setDealForm({ ...dealForm, contactPhone: e.target.value })} />
          <div className="flex justify-between gap-2 pt-2">
            <div>
              {editingDeal && (
                <button type="button" className={dangerBtn} onClick={handleDeleteDeal} disabled={submitting}>
                  <Trash2 className="h-4 w-4" /> Delete
                </button>
              )}
            </div>
            <div className="flex gap-2">
              <button type="button" className={secondaryBtn} onClick={() => { setShowDealModal(false); setEditingDeal(null); }}>Cancel</button>
              <button type="button" className={primaryBtn} onClick={handleSaveDeal} disabled={submitting}>
                {editingDeal ? 'Save' : 'Add deal'}
              </button>
            </div>
          </div>
        </div>
      </Modal>
    </main>
  );
}
