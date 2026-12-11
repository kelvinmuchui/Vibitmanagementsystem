import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { apiFetch } from '../../utils/apiClient';
import { CoffeeNurseryBatch, CoffeeProcessingRecord, AgriFarmRecord } from '../../types';
import { ExportButtons } from '../common/ExportButtons';
import {
  Coffee,
  Sprout,
  Award,
  Plus,
  Sparkles,
  Droplets,
  X,
  FileSpreadsheet,
  CheckCircle2,
  AlertTriangle,
  Edit3,
  Trash2,
} from 'lucide-react';

export const CoffeeAgriModule: React.FC = () => {
  const {
    nurseryBatches,
    addNurseryBatch,
    updateNurseryBatch,
    deleteNurseryBatch,
    cuppingRecords,
    addCuppingRecord,
    deleteCuppingRecord,
    agriFarmRecords,
    addAgriFarmRecord,
    updateAgriFarmRecord,
    deleteAgriFarmRecord,
    activeUser,
    hasPermission,
  } = useApp();

  const canEdit = hasPermission('coffee-agri', 'canEdit');
  const canDelete = hasPermission('coffee-agri', 'canDelete');

  const [activeSubTab, setActiveSubTab] = useState<'cupping' | 'nursery' | 'agri' | 'export'>('cupping');
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const [editingNurseryId, setEditingNurseryId] = useState<string | null>(null);
  const [editingFarmId, setEditingFarmId] = useState<string | null>(null);
  const [deletingAgriItem, setDeletingAgriItem] = useState<{ kind: 'cupping' | 'nursery' | 'farm'; id: string; label: string } | null>(null);

  // New Cupping Scorecard State
  const [isCuppingModalOpen, setIsCuppingModalOpen] = useState(false);
  const [lotNumber, setLotNumber] = useState('');
  const [farmBlock, setFarmBlock] = useState('');
  const [cherryKg, setCherryKg] = useState<number | ''>('');
  const [parchmentGrade, setParchmentGrade] = useState<'Grade AA' | 'Grade AB' | 'Grade PB'>('Grade AA');
  const [fragrance, setFragrance] = useState(8);
  const [flavor, setFlavor] = useState(8);
  const [acidity, setAcidity] = useState(8);
  const [body, setBody] = useState(8);
  const [balance, setBalance] = useState(8);
  const [cupperNotes, setCupperNotes] = useState('');
  const [aiAnalysisResult, setAiAnalysisResult] = useState<string | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);

  // New Nursery Batch Modal State
  const [isNurseryModalOpen, setIsNurseryModalOpen] = useState(false);
  const [batchCode, setBatchCode] = useState('');
  const [variety, setVariety] = useState<'Batian' | 'Ruiru 11' | 'SL28' | 'SL34' | 'Kent'>('Batian');
  const [seedCount, setSeedCount] = useState<number | ''>('');
  const [pottedCount, setPottedCount] = useState<number | ''>('');
  const [soilPh, setSoilPh] = useState<number | ''>('');
  const [nurseryStatus, setNurseryStatus] = useState<'Germination' | 'Potting' | 'Hardening' | 'Ready for Transplanting'>('Potting');

  // New Farm Plot Modal State
  const [isFarmModalOpen, setIsFarmModalOpen] = useState(false);
  const [cropOrLivestock, setCropOrLivestock] = useState('');
  const [plotName, setPlotName] = useState('');
  const [sizeAcres, setSizeAcres] = useState<number | ''>('');
  const [estimatedYieldKg, setEstimatedYieldKg] = useState<number | ''>('');
  const [irrigationType, setIrrigationType] = useState<'Drip Irrigation' | 'Overhead Sprinkler' | 'Rainfed' | 'Hydroponic'>('Drip Irrigation');

  const calculateScaScore = () => {
    return Number((50 + (fragrance + flavor + acidity + body + balance) * 0.9).toFixed(2));
  };

  const handleAiSensoryAnalysis = async () => {
    setIsAnalyzing(true);
    setAiAnalysisResult(null);

    try {
      const data = await apiFetch('/api/ai/analyze-cupping', {
        method: 'POST',
        body: JSON.stringify({
          sampleName: lotNumber,
          variety: 'Batian / SL28 Mix',
          processing: 'Fully Washed Wet Mill',
          fragrance,
          flavor,
          acidity,
          body,
          balance,
          notes: cupperNotes
        })
      });

      if (data.success) {
        setAiAnalysisResult(data.text);
      } else {
        setAiAnalysisResult(data.message || 'Failed to run AI sensory analysis.');
      }
    } catch (err: any) {
      setAiAnalysisResult(err.message || 'Server error running AI sensory cupping analysis.');
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleSaveCupping = async (e: React.FormEvent) => {
    e.preventDefault();
    setFeedback(null);
    const scaScore = calculateScaScore();

    const newRecord: CoffeeProcessingRecord = {
      id: `cup-${Date.now()}`,
      lotNumber,
      harvestDate: new Date().toISOString().slice(0, 10),
      farmBlock,
      freshCherryKg: Number(cherryKg),
      parchmentGrade,
      millingYieldPercent: 81.5,
      roastProfile: 'Medium (City+)',
      fragranceScore: Number(fragrance),
      flavorScore: Number(flavor),
      acidityScore: Number(acidity),
      bodyScore: Number(body),
      balanceScore: Number(balance),
      scaTotalScore: scaScore,
      cupperNotes,
      graderName: activeUser?.name || 'VATC Certified Q-Grader'
    };

    try {
      await addCuppingRecord(newRecord);
      setIsCuppingModalOpen(false);
      setFeedback({ type: 'success', text: `Saved SCA Cupping Scorecard for ${lotNumber} (${scaScore}/100).` });
    } catch (err: any) {
      setFeedback({ type: 'error', text: err.message || 'Failed to save cupping record.' });
    }
  };

  const openEditNursery = (b: CoffeeNurseryBatch) => {
    setEditingNurseryId(b.id);
    setBatchCode(b.batchCode);
    setVariety(b.variety);
    setSeedCount(b.seedCount);
    setPottedCount(b.pottedCount);
    setSoilPh(b.soilPh);
    setNurseryStatus(b.status);
    setIsNurseryModalOpen(true);
  };

  const openEditFarm = (f: AgriFarmRecord) => {
    setEditingFarmId(f.id);
    setCropOrLivestock(f.cropOrLivestock);
    setPlotName(f.plotName);
    setSizeAcres(f.sizeAcres);
    setEstimatedYieldKg(f.estimatedYieldKg);
    setIrrigationType(f.irrigationType);
    setIsFarmModalOpen(true);
  };

  const handleConfirmDeleteAgri = async () => {
    if (!deletingAgriItem) return;
    try {
      if (deletingAgriItem.kind === 'cupping') await deleteCuppingRecord(deletingAgriItem.id);
      else if (deletingAgriItem.kind === 'nursery') await deleteNurseryBatch(deletingAgriItem.id);
      else await deleteAgriFarmRecord(deletingAgriItem.id);
      setFeedback({ type: 'success', text: `Deleted ${deletingAgriItem.label}.` });
      setDeletingAgriItem(null);
    } catch (err: any) {
      setFeedback({ type: 'error', text: err.message || 'Failed to delete record.' });
    }
  };

  const handleSaveNursery = async (e: React.FormEvent) => {
    e.preventDefault();
    setFeedback(null);
    const sCount = Number(seedCount || 0);
    const pCount = Number(pottedCount || 0);
    const rate = sCount > 0 ? Math.round((pCount / sCount) * 1000) / 10 : 0;

    if (editingNurseryId) {
      try {
        await updateNurseryBatch(editingNurseryId, {
          batchCode,
          variety,
          seedCount: sCount,
          pottedCount: pCount,
          germinationRate: rate,
          status: nurseryStatus,
          soilPh: Number(soilPh || 6.0),
        });
        setIsNurseryModalOpen(false);
        setEditingNurseryId(null);
        setFeedback({ type: 'success', text: `Updated nursery batch ${batchCode}.` });
      } catch (err: any) {
        setFeedback({ type: 'error', text: err.message || 'Failed to update nursery batch.' });
      }
      return;
    }

    const batch: CoffeeNurseryBatch = {
      id: `nrs-${Date.now()}`,
      batchCode,
      variety,
      seedCount: sCount,
      pottedCount: pCount,
      germinationRate: rate,
      plantingDate: new Date().toISOString().slice(0, 10),
      status: nurseryStatus,
      soilPh: Number(soilPh || 6.0),
      pestControlNotes: 'Standard copper fungicide & organic compost regimen',
      inCharge: activeUser?.name || 'VATC Nursery Agronomist'
    };

    try {
      await addNurseryBatch(batch);
      setIsNurseryModalOpen(false);
      setFeedback({ type: 'success', text: `Saved nursery batch ${batchCode} (${variety}).` });
    } catch (err: any) {
      setFeedback({ type: 'error', text: err.message || 'Failed to save nursery batch.' });
    }
  };

  const handleSaveFarm = async (e: React.FormEvent) => {
    e.preventDefault();
    setFeedback(null);
    if (editingFarmId) {
      try {
        await updateAgriFarmRecord(editingFarmId, {
          cropOrLivestock,
          plotName,
          sizeAcres: Number(sizeAcres),
          estimatedYieldKg: Number(estimatedYieldKg),
          irrigationType,
        });
        setIsFarmModalOpen(false);
        setEditingFarmId(null);
        setFeedback({ type: 'success', text: `Updated demonstration plot "${plotName}".` });
      } catch (err: any) {
        setFeedback({ type: 'error', text: err.message || 'Failed to update farm plot.' });
      }
      return;
    }

    const rec: AgriFarmRecord = {
      id: `frm-${Date.now()}`,
      cropOrLivestock,
      plotName,
      sizeAcres: Number(sizeAcres),
      plantingOrStartMonth: new Date().toISOString().slice(0, 7),
      expectedHarvestDate: new Date(Date.now() + 120 * 86400_000).toISOString().slice(0, 10),
      estimatedYieldKg: Number(estimatedYieldKg),
      irrigationType,
      soilPh: 6.1,
      temperatureC: 23.5,
      moisturePercent: 64
    };

    try {
      await addAgriFarmRecord(rec);
      setIsFarmModalOpen(false);
      setFeedback({ type: 'success', text: `Saved demonstration plot "${plotName}" to database.` });
    } catch (err: any) {
      setFeedback({ type: 'error', text: err.message || 'Failed to save farm plot.' });
    }
  };

  return (
    <div className="space-y-6">
      {/* Top Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-gradient-to-r from-[#4A2C11] via-emerald-950 to-slate-900 p-5 rounded-2xl text-white shadow-xl">
        <div className="space-y-1">
          <div className="inline-flex items-center space-x-2 px-3 py-1 bg-amber-400/20 border border-amber-400/40 text-amber-300 rounded-full text-xs font-semibold">
            <Coffee className="w-3.5 h-3.5" />
            <span>VATC Center of Excellence in Coffee & Agribusiness</span>
          </div>
          <h2 className="text-xl sm:text-2xl font-extrabold tracking-tight">
            Coffee Nursery, SCA Cupping & Agribusiness
          </h2>
          <p className="text-xs text-slate-300">
            TVET Level 4 - 6 Competency Framework for Coffee Agronomy, Wet & Dry Milling, Specialty Sensory Grading, and Smart Farm Management.
          </p>
        </div>

        {canEdit && (
          <div className="flex flex-wrap items-center gap-2">
            <button
              onClick={() => setIsCuppingModalOpen(true)}
              className="flex items-center space-x-2 px-3.5 py-2 bg-amber-400 hover:bg-amber-300 text-slate-950 font-bold text-xs rounded-xl shadow-md transition-all cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>Log Cupping</span>
            </button>
            <button
              onClick={() => {
                setEditingNurseryId(null);
                setBatchCode('');
                setSeedCount('');
                setPottedCount('');
                setSoilPh('');
                setIsNurseryModalOpen(true);
              }}
              className="flex items-center space-x-2 px-3.5 py-2 bg-emerald-700 hover:bg-emerald-600 text-white font-bold text-xs rounded-xl shadow-md transition-all cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>New Nursery Batch</span>
            </button>
            <button
              onClick={() => {
                setEditingFarmId(null);
                setCropOrLivestock('');
                setPlotName('');
                setSizeAcres('');
                setEstimatedYieldKg('');
                setIsFarmModalOpen(true);
              }}
              className="flex items-center space-x-2 px-3.5 py-2 bg-slate-800 hover:bg-slate-700 text-white font-bold text-xs rounded-xl shadow-md transition-all border border-slate-700 cursor-pointer"
            >
              <Plus className="w-4 h-4" />
              <span>New Farm Plot</span>
            </button>
          </div>
        )}
      </div>

      {feedback && (
        <div
          className={`p-3.5 rounded-2xl border text-xs font-bold flex items-center justify-between ${
            feedback.type === 'success'
              ? 'bg-emerald-50 border-emerald-300 text-emerald-900'
              : 'bg-rose-50 border-rose-300 text-rose-900'
          }`}
        >
          <div className="flex items-center space-x-2">
            {feedback.type === 'success' ? (
              <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
            ) : (
              <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0" />
            )}
            <span>{feedback.text}</span>
          </div>
          <button onClick={() => setFeedback(null)} className="text-slate-400 hover:text-slate-600 p-1">
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Sub-Navigation Tabs */}
      <div className="flex items-center space-x-2 border-b border-slate-200 dark:border-slate-800 pb-1">
        {[
          { id: 'cupping', label: 'SCA Coffee Cupping & Milling', icon: Award },
          { id: 'nursery', label: 'Coffee Nursery Management', icon: Sprout },
          { id: 'agri', label: 'Smart Agribusiness & Farms', icon: Droplets },
          { id: 'export', label: 'Value Chain & Exports', icon: FileSpreadsheet }
        ].map(tab => {
          const Icon = tab.icon;
          const isActive = activeSubTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveSubTab(tab.id as any)}
              className={`flex items-center space-x-2 px-4 py-2.5 rounded-xl text-xs font-bold transition-all ${
                isActive
                  ? 'bg-emerald-800 text-white shadow-sm'
                  : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-800'
              }`}
            >
              <Icon className="w-4 h-4" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* 1. SCA Coffee Cupping SubTab */}
      {activeSubTab === 'cupping' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">
              Specialty Coffee Cupping Records (SCA 100-Point Standard)
            </h3>
            <ExportButtons title="VATC_SCA_Cupping_Records" data={cuppingRecords} />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {cuppingRecords.map(r => (
              <div key={r.id} className="bg-white dark:bg-slate-900 rounded-2xl p-5 border border-slate-200 dark:border-slate-800 shadow-2xs space-y-3">
                <div className="flex items-start justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
                  <div>
                    <span className="px-2 py-0.5 text-[10px] font-extrabold bg-amber-100 dark:bg-amber-950 text-amber-900 dark:text-amber-300 rounded-md uppercase">
                      {r.parchmentGrade}
                    </span>
                    <h4 className="text-sm font-extrabold text-slate-900 dark:text-slate-100 mt-1">{r.lotNumber}</h4>
                    <p className="text-[11px] text-slate-400">{r.farmBlock}</p>
                  </div>
                  <div className="text-right">
                    <div className="text-2xl font-black text-emerald-800 dark:text-emerald-400">{r.scaTotalScore}</div>
                    <span className="text-[9px] font-bold text-slate-400 uppercase">SCA Points / 100</span>
                  </div>
                </div>

                <div className="grid grid-cols-5 gap-1.5 text-center text-[10px]">
                  <div className="p-1.5 bg-slate-50 dark:bg-slate-800 rounded-lg">
                    <div className="text-slate-400">Fragrance</div>
                    <div className="font-bold">{r.fragranceScore}</div>
                  </div>
                  <div className="p-1.5 bg-slate-50 dark:bg-slate-800 rounded-lg">
                    <div className="text-slate-400">Flavor</div>
                    <div className="font-bold">{r.flavorScore}</div>
                  </div>
                  <div className="p-1.5 bg-slate-50 dark:bg-slate-800 rounded-lg">
                    <div className="text-slate-400">Acidity</div>
                    <div className="font-bold">{r.acidityScore}</div>
                  </div>
                  <div className="p-1.5 bg-slate-50 dark:bg-slate-800 rounded-lg">
                    <div className="text-slate-400">Body</div>
                    <div className="font-bold">{r.bodyScore}</div>
                  </div>
                  <div className="p-1.5 bg-slate-50 dark:bg-slate-800 rounded-lg">
                    <div className="text-slate-400">Balance</div>
                    <div className="font-bold">{r.balanceScore}</div>
                  </div>
                </div>

                <div className="p-3 bg-amber-50/50 dark:bg-amber-950/30 rounded-xl text-xs text-amber-950 dark:text-amber-200 border italic">
                  "{r.cupperNotes}"
                </div>

                <div className="flex items-center justify-between text-[10px] text-slate-400 pt-1">
                  <span>Cherry Harvest: {r.freshCherryKg.toLocaleString()} kg</span>
                  <span>Roast: {r.roastProfile}</span>
                  <div className="flex items-center space-x-2">
                    <span>Grader: {r.graderName}</span>
                    {canDelete && (
                      <button
                        type="button"
                        onClick={() => setDeletingAgriItem({ kind: 'cupping', id: r.id, label: `Cupping ${r.lotNumber}` })}
                        className="p-1 bg-rose-50 hover:bg-rose-100 text-rose-700 rounded border border-rose-200 cursor-pointer"
                        title="Delete Cupping Record"
                      >
                        <Trash2 className="w-3 h-3" />
                      </button>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 2. Coffee Nursery SubTab */}
      {activeSubTab === 'nursery' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">Active Seedling Propagation Batches</h3>
            <ExportButtons title="VATC_Coffee_Nursery_Batches" data={nurseryBatches} />
          </div>

          <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 overflow-hidden shadow-2xs">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 dark:bg-slate-800/80 border-b text-slate-500 uppercase font-semibold">
                <tr>
                  <th className="p-3.5">Batch Code</th>
                  <th className="p-3.5">Variety</th>
                  <th className="p-3.5">Potted Seedlings</th>
                  <th className="p-3.5">Germination Rate</th>
                  <th className="p-3.5">Soil pH</th>
                  <th className="p-3.5">Status</th>
                  <th className="p-3.5">Agronomist</th>
                  {(canEdit || canDelete) && <th className="p-3.5 text-right">Actions</th>}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {nurseryBatches.map(b => (
                  <tr key={b.id} className="hover:bg-slate-50/80 dark:hover:bg-slate-800/40">
                    <td className="p-3.5 font-mono font-bold text-amber-800 dark:text-amber-400">{b.batchCode}</td>
                    <td className="p-3.5 font-semibold">{b.variety}</td>
                    <td className="p-3.5 font-bold">{b.pottedCount.toLocaleString()} / {b.seedCount.toLocaleString()}</td>
                    <td className="p-3.5 font-bold text-emerald-600">{b.germinationRate}%</td>
                    <td className="p-3.5 font-mono">{b.soilPh}</td>
                    <td className="p-3.5">
                      <span className="px-2.5 py-1 text-[10px] font-bold rounded-full bg-amber-100 text-amber-900">{b.status}</span>
                    </td>
                    <td className="p-3.5">{b.inCharge}</td>
                    {(canEdit || canDelete) && (
                      <td className="p-3.5 text-right space-x-1 whitespace-nowrap">
                        {canEdit && (
                          <button type="button" onClick={() => openEditNursery(b)} className="p-1.5 bg-amber-50 hover:bg-amber-100 text-amber-800 rounded-lg border border-amber-200 cursor-pointer" title="Edit Batch">
                            <Edit3 className="w-3.5 h-3.5" />
                          </button>
                        )}
                        {canDelete && (
                          <button type="button" onClick={() => setDeletingAgriItem({ kind: 'nursery', id: b.id, label: `Nursery Batch ${b.batchCode}` })} className="p-1.5 bg-rose-50 hover:bg-rose-100 text-rose-700 rounded-lg border border-rose-200 cursor-pointer" title="Delete Batch">
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        )}
                      </td>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* 3. Smart Agribusiness SubTab */}
      {activeSubTab === 'agri' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">Institutional Demonstration Plots & Smart Farms</h3>
            <ExportButtons title="VATC_Agribusiness_Farms" data={agriFarmRecords} />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {agriFarmRecords.map(f => (
              <div key={f.id} className="bg-white dark:bg-slate-900 rounded-2xl p-5 border border-slate-200 dark:border-slate-800 shadow-2xs space-y-3">
                <div className="flex items-start justify-between border-b pb-3">
                  <div>
                    <h4 className="text-sm font-extrabold">{f.cropOrLivestock}</h4>
                    <p className="text-[11px] text-slate-400">{f.plotName} ({f.sizeAcres} Acres)</p>
                  </div>
                  <div className="flex items-center space-x-1.5">
                    <span className="px-2.5 py-1 text-[10px] font-bold bg-emerald-100 text-emerald-800 rounded-full">{f.irrigationType}</span>
                    {canEdit && (
                      <button type="button" onClick={() => openEditFarm(f)} className="p-1 bg-amber-50 hover:bg-amber-100 text-amber-800 rounded-lg border border-amber-200 cursor-pointer" title="Edit Farm Plot">
                        <Edit3 className="w-3.5 h-3.5" />
                      </button>
                    )}
                    {canDelete && (
                      <button type="button" onClick={() => setDeletingAgriItem({ kind: 'farm', id: f.id, label: `Farm Plot ${f.plotName}` })} className="p-1 bg-rose-50 hover:bg-rose-100 text-rose-700 rounded-lg border border-rose-200 cursor-pointer" title="Delete Farm Plot">
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-2 text-center text-xs">
                  <div className="p-2 bg-slate-50 dark:bg-slate-800 rounded-xl">
                    <div className="text-[10px] text-slate-400">Est. Yield</div>
                    <div className="font-bold">{f.estimatedYieldKg.toLocaleString()} kg</div>
                  </div>
                  <div className="p-2 bg-slate-50 dark:bg-slate-800 rounded-xl">
                    <div className="text-[10px] text-slate-400">Soil pH</div>
                    <div className="font-bold">{f.soilPh}</div>
                  </div>
                  <div className="p-2 bg-slate-50 dark:bg-slate-800 rounded-xl">
                    <div className="text-[10px] text-slate-400">Temp / Moisture</div>
                    <div className="font-bold">{f.temperatureC}°C / {f.moisturePercent}%</div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 4. Value Chain SubTab */}
      {activeSubTab === 'export' && (
        <div className="bg-white dark:bg-slate-900 rounded-2xl p-6 border border-slate-200 dark:border-slate-800 shadow-2xs space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-sm font-bold">Specialty Coffee Export & Value Chain Readiness</h3>
              <p className="text-xs text-slate-500">
                Computed directly from SCA cupping scorecards (80+ specialty grade) and active demonstration farm plots.
              </p>
            </div>
            <ExportButtons title="VATC_Specialty_Export_Lots" data={cuppingRecords.filter(r => r.scaTotalScore >= 80)} />
          </div>
          {cuppingRecords.filter(r => r.scaTotalScore >= 80).length === 0 ? (
            <div className="p-6 text-center text-xs text-slate-500 bg-slate-50 dark:bg-slate-800/40 rounded-xl border border-dashed border-slate-200 dark:border-slate-700">
              No specialty-grade cupping lots (SCA 80+) recorded in the database yet. Log a cupping scorecard to populate export readiness.
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {cuppingRecords.filter(r => r.scaTotalScore >= 80).map((lot) => (
                <div key={lot.id} className="p-4 bg-emerald-50 dark:bg-emerald-950/40 rounded-2xl border border-emerald-200 dark:border-emerald-800 text-xs space-y-1.5">
                  <div className="font-bold text-sm">{lot.lotNumber} ({lot.parchmentGrade})</div>
                  <div>Origin / Block: {lot.farmBlock}</div>
                  <div>Volume: {lot.freshCherryKg.toLocaleString()} kg Cherry • Est. Clean Yield: {lot.millingYieldPercent}%</div>
                  <div className="font-bold text-emerald-800 dark:text-emerald-300">SCA Cupping Score: {lot.scaTotalScore} / 100</div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Cupping Scorecard Modal */}
      {isCuppingModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 max-w-lg w-full border shadow-2xl relative max-h-[90vh] overflow-y-auto text-xs">
            <button onClick={() => setIsCuppingModalOpen(false)} className="absolute top-4 right-4 p-1 text-slate-400 rounded-lg">
              <X className="w-5 h-5" />
            </button>
            <h3 className="text-base font-bold mb-4">SCA Coffee Cupping & Sensory Scorecard</h3>
            <form onSubmit={handleSaveCupping} className="space-y-3.5">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold mb-1">Cherry Lot Number</label>
                  <input type="text" required placeholder="e.g. LOT-VATC-2026-01" value={lotNumber} onChange={e => setLotNumber(e.target.value)} className="w-full p-2 bg-slate-50 dark:bg-slate-800 border rounded-xl font-mono" />
                </div>
                <div>
                  <label className="block font-semibold mb-1">Parchment Grade</label>
                  <select value={parchmentGrade} onChange={e => setParchmentGrade(e.target.value as any)} className="w-full p-2 bg-slate-50 dark:bg-slate-800 border rounded-xl">
                    <option value="Grade AA">Grade AA</option>
                    <option value="Grade AB">Grade AB</option>
                    <option value="Grade PB">Grade PB (Peaberry)</option>
                  </select>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold mb-1">Farm Block / Origin</label>
                  <input type="text" required placeholder="Enter farm block or origin" value={farmBlock} onChange={e => setFarmBlock(e.target.value)} className="w-full p-2 bg-slate-50 dark:bg-slate-800 border rounded-xl" />
                </div>
                <div>
                  <label className="block font-semibold mb-1">Fresh Cherry (kg)</label>
                  <input type="number" required placeholder="e.g. 500" value={cherryKg} onChange={e => setCherryKg(e.target.value ? Number(e.target.value) : '')} className="w-full p-2 bg-slate-50 dark:bg-slate-800 border rounded-xl" />
                </div>
              </div>
              <div className="p-3 bg-amber-50 dark:bg-amber-950/40 rounded-xl border border-amber-200 space-y-2">
                <div className="font-bold text-amber-900 dark:text-amber-300">SCA Sensory Ratings (6.00 - 10.00)</div>
                <div className="grid grid-cols-5 gap-2 text-center">
                  <div>
                    <label className="block text-[10px]">Fragrance</label>
                    <input type="number" step="0.25" min="6" max="10" value={fragrance} onChange={e => setFragrance(Number(e.target.value))} className="w-full p-1 border rounded text-center font-bold" />
                  </div>
                  <div>
                    <label className="block text-[10px]">Flavor</label>
                    <input type="number" step="0.25" min="6" max="10" value={flavor} onChange={e => setFlavor(Number(e.target.value))} className="w-full p-1 border rounded text-center font-bold" />
                  </div>
                  <div>
                    <label className="block text-[10px]">Acidity</label>
                    <input type="number" step="0.25" min="6" max="10" value={acidity} onChange={e => setAcidity(Number(e.target.value))} className="w-full p-1 border rounded text-center font-bold" />
                  </div>
                  <div>
                    <label className="block text-[10px]">Body</label>
                    <input type="number" step="0.25" min="6" max="10" value={body} onChange={e => setBody(Number(e.target.value))} className="w-full p-1 border rounded text-center font-bold" />
                  </div>
                  <div>
                    <label className="block text-[10px]">Balance</label>
                    <input type="number" step="0.25" min="6" max="10" value={balance} onChange={e => setBalance(Number(e.target.value))} className="w-full p-1 border rounded text-center font-bold" />
                  </div>
                </div>
                <div className="text-right pt-2 font-bold text-emerald-800 text-sm">
                  Calculated SCA Total: <span className="text-lg">{calculateScaScore()}</span> / 100
                </div>
              </div>
              <div>
                <label className="block font-semibold mb-1">Cupper Sensory Descriptors & Notes</label>
                <textarea rows={2} value={cupperNotes} onChange={e => setCupperNotes(e.target.value)} className="w-full p-2 bg-slate-50 dark:bg-slate-800 border rounded-xl" />
              </div>

              <button
                type="button"
                onClick={handleAiSensoryAnalysis}
                disabled={isAnalyzing}
                className="w-full py-2 bg-amber-500 hover:bg-amber-600 text-slate-950 font-bold rounded-xl flex items-center justify-center space-x-2"
              >
                <Sparkles className="w-4 h-4" />
                <span>{isAnalyzing ? 'Running Gemini AI Sensory Evaluation...' : 'Run Gemini AI Cupping Analysis'}</span>
              </button>

              {aiAnalysisResult && (
                <div className="p-3 bg-slate-900 text-emerald-300 rounded-xl text-[11px] whitespace-pre-wrap max-h-40 overflow-y-auto font-mono">
                  {aiAnalysisResult}
                </div>
              )}

              <button type="submit" className="w-full py-2.5 bg-emerald-800 hover:bg-emerald-900 text-white font-bold rounded-xl">
                Save Official Cupping Scorecard
              </button>
            </form>
          </div>
        </div>
      )}

      {/* New Nursery Modal */}
      {isNurseryModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 max-w-md w-full border shadow-2xl relative text-xs space-y-3">
            <button onClick={() => setIsNurseryModalOpen(false)} className="absolute top-4 right-4 p-1 text-slate-400">
              <X className="w-5 h-5" />
            </button>
            <h3 className="text-base font-bold">{editingNurseryId ? 'Edit Coffee Nursery Batch' : 'Add Coffee Nursery Propagation Batch'}</h3>
            <form onSubmit={handleSaveNursery} className="space-y-3">
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block font-semibold mb-1">Batch Code</label>
                  <input type="text" required placeholder="e.g. NRS-2026-01" value={batchCode} onChange={e => setBatchCode(e.target.value)} className="w-full p-2 bg-slate-50 dark:bg-slate-800 border rounded-xl font-mono" />
                </div>
                <div>
                  <label className="block font-semibold mb-1">Variety</label>
                  <select value={variety} onChange={e => setVariety(e.target.value as any)} className="w-full p-2 bg-slate-50 dark:bg-slate-800 border rounded-xl">
                    <option value="Batian">Batian</option>
                    <option value="Ruiru 11">Ruiru 11</option>
                    <option value="SL28">SL28</option>
                    <option value="SL34">SL34</option>
                    <option value="Kent">Kent</option>
                  </select>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block font-semibold mb-1">Seeds Sown</label>
                  <input type="number" required placeholder="0" value={seedCount} onChange={e => setSeedCount(e.target.value ? Number(e.target.value) : '')} className="w-full p-2 bg-slate-50 dark:bg-slate-800 border rounded-xl" />
                </div>
                <div>
                  <label className="block font-semibold mb-1">Potted Count</label>
                  <input type="number" required placeholder="0" value={pottedCount} onChange={e => setPottedCount(e.target.value ? Number(e.target.value) : '')} className="w-full p-2 bg-slate-50 dark:bg-slate-800 border rounded-xl" />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block font-semibold mb-1">Soil pH</label>
                  <input type="number" step="0.1" placeholder="6.0" value={soilPh} onChange={e => setSoilPh(e.target.value ? Number(e.target.value) : '')} className="w-full p-2 bg-slate-50 dark:bg-slate-800 border rounded-xl" />
                </div>
                <div>
                  <label className="block font-semibold mb-1">Stage</label>
                  <select value={nurseryStatus} onChange={e => setNurseryStatus(e.target.value as any)} className="w-full p-2 bg-slate-50 dark:bg-slate-800 border rounded-xl">
                    <option value="Germination">Germination</option>
                    <option value="Potting">Potting</option>
                    <option value="Hardening">Hardening</option>
                    <option value="Ready for Transplanting">Ready for Transplanting</option>
                  </select>
                </div>
              </div>
              <button type="submit" className="w-full py-2.5 bg-emerald-800 text-white font-bold rounded-xl">
                Save Nursery Batch
              </button>
            </form>
          </div>
        </div>
      )}

      {/* New Farm Plot Modal */}
      {isFarmModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 max-w-md w-full border shadow-2xl relative text-xs space-y-3">
            <button onClick={() => setIsFarmModalOpen(false)} className="absolute top-4 right-4 p-1 text-slate-400">
              <X className="w-5 h-5" />
            </button>
            <h3 className="text-base font-bold">{editingFarmId ? 'Edit Agribusiness Plot' : 'Add Agribusiness Demonstration Plot'}</h3>
            <form onSubmit={handleSaveFarm} className="space-y-3">
              <div>
                <label className="block font-semibold mb-1">Crop / Enterprise</label>
                <input type="text" required placeholder="e.g. Coffee / Avocado Intercrop" value={cropOrLivestock} onChange={e => setCropOrLivestock(e.target.value)} className="w-full p-2 bg-slate-50 dark:bg-slate-800 border rounded-xl" />
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block font-semibold mb-1">Plot Name</label>
                  <input type="text" required placeholder="e.g. Block A" value={plotName} onChange={e => setPlotName(e.target.value)} className="w-full p-2 bg-slate-50 dark:bg-slate-800 border rounded-xl" />
                </div>
                <div>
                  <label className="block font-semibold mb-1">Size (Acres)</label>
                  <input type="number" step="0.5" required placeholder="0" value={sizeAcres} onChange={e => setSizeAcres(e.target.value ? Number(e.target.value) : '')} className="w-full p-2 bg-slate-50 dark:bg-slate-800 border rounded-xl" />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block font-semibold mb-1">Est. Yield (kg)</label>
                  <input type="number" required placeholder="0" value={estimatedYieldKg} onChange={e => setEstimatedYieldKg(e.target.value ? Number(e.target.value) : '')} className="w-full p-2 bg-slate-50 dark:bg-slate-800 border rounded-xl" />
                </div>
                <div>
                  <label className="block font-semibold mb-1">Irrigation System</label>
                  <select value={irrigationType} onChange={e => setIrrigationType(e.target.value as any)} className="w-full p-2 bg-slate-50 dark:bg-slate-800 border rounded-xl">
                    <option value="Drip Irrigation">Drip Irrigation</option>
                    <option value="Overhead Sprinkler">Overhead Sprinkler</option>
                    <option value="Rainfed">Rainfed</option>
                    <option value="Hydroponic">Hydroponic</option>
                  </select>
                </div>
              </div>
              <button type="submit" className="w-full py-2.5 bg-emerald-800 text-white font-bold rounded-xl cursor-pointer">
                {editingFarmId ? 'Update Farm Plot' : 'Save Farm Plot'}
              </button>
            </form>
          </div>
        </div>
      )}

      {deletingAgriItem && (
        <div className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 max-w-sm w-full border border-rose-200 shadow-2xl space-y-4 text-xs">
            <div className="flex items-center space-x-2 text-rose-600 font-extrabold text-sm">
              <AlertTriangle className="w-5 h-5" />
              <span>Confirm Deletion</span>
            </div>
            <p className="text-slate-600 dark:text-slate-300">
              Permanently delete <b>{deletingAgriItem.label}</b> from the database?
            </p>
            <div className="flex justify-end space-x-2">
              <button type="button" onClick={() => setDeletingAgriItem(null)} className="px-4 py-2 bg-slate-100 dark:bg-slate-800 rounded-xl font-bold cursor-pointer">
                Cancel
              </button>
              <button type="button" onClick={handleConfirmDeleteAgri} className="px-4 py-2 bg-rose-600 hover:bg-rose-700 text-white rounded-xl font-bold cursor-pointer">
                Confirm Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
