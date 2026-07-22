import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { CoffeeNurseryBatch, CoffeeProcessingRecord, AgriFarmRecord } from '../../types';
import { ExportButtons } from '../common/ExportButtons';
import {
  Coffee,
  Sprout,
  Award,
  Plus,
  Sparkles,
  Droplets,
  Thermometer,
  Layers,
  X,
  FileSpreadsheet
} from 'lucide-react';

export const CoffeeAgriModule: React.FC = () => {
  const { nurseryBatches, addNurseryBatch, cuppingRecords, addCuppingRecord, agriFarmRecords, addAgriFarmRecord } = useApp();
  const [activeSubTab, setActiveSubTab] = useState<'nursery' | 'cupping' | 'agri' | 'export'>('cupping');

  // New Cupping Scorecard State
  const [isCuppingModalOpen, setIsCuppingModalOpen] = useState(false);
  const [lotNumber, setLotNumber] = useState(`LOT-VBIT-2026-BATCH0${cuppingRecords.length + 1}`);
  const [farmBlock, setFarmBlock] = useState('Nyeri Hill Block A (Altitude 1,850m)');
  const [cherryKg, setCherryKg] = useState(1100);
  const [parchmentGrade, setParchmentGrade] = useState<'Grade AA' | 'Grade AB' | 'Grade PB'>('Grade AA');
  const [fragrance, setFragrance] = useState(8.5);
  const [flavor, setFlavor] = useState(8.5);
  const [acidity, setAcidity] = useState(8.75);
  const [body, setBody] = useState(8.5);
  const [balance, setBalance] = useState(8.5);
  const [cupperNotes, setCupperNotes] = useState('Floral jasmine aroma, bright citric acidity, sweet honey body.');
  const [aiAnalysisResult, setAiAnalysisResult] = useState<string | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);

  // Calculate SCA score live
  const calculateScaScore = () => {
    // Standard SCA base 50 + (Fragrance + Flavor + Acidity + Body + Balance) * 1.15
    return Number((50 + (fragrance + flavor + acidity + body + balance) * 0.9).toFixed(2));
  };

  const handleAiSensoryAnalysis = async () => {
    setIsAnalyzing(true);
    setAiAnalysisResult(null);

    try {
      const response = await fetch('/api/ai/analyze-cupping', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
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

      const data = await response.json();
      if (data.success) {
        setAiAnalysisResult(data.text);
      } else {
        setAiAnalysisResult('Failed to run AI sensory analysis.');
      }
    } catch (err) {
      setAiAnalysisResult('Server error running AI sensory cupping analysis.');
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleSaveCupping = (e: React.FormEvent) => {
    e.preventDefault();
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
      graderName: 'Q-Grader Grace Ochieng'
    };

    addCuppingRecord(newRecord);
    setIsCuppingModalOpen(false);
    alert(`Logged SCA Cupping Scorecard for ${lotNumber}. SCA Score: ${scaScore}`);
  };

  return (
    <div className="space-y-6">
      {/* Top Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-gradient-to-r from-amber-950 via-emerald-950 to-slate-900 p-5 rounded-2xl text-white shadow-xl">
        <div className="space-y-1">
          <div className="inline-flex items-center space-x-2 px-3 py-1 bg-amber-400/20 border border-amber-400/40 text-amber-300 rounded-full text-xs font-semibold">
            <Coffee className="w-3.5 h-3.5" />
            <span>Center of Excellence in Coffee & Agribusiness</span>
          </div>
          <h2 className="text-xl sm:text-2xl font-extrabold tracking-tight">
            Coffee Nursery, SCA Cupping & Agribusiness
          </h2>
          <p className="text-xs text-slate-300">
            TVET Level 4 - 6 Competency Framework for Coffee Agronomy, Wet & Dry Milling, Specialty Sensory Grading, and Smart Farm Management.
          </p>
        </div>

        <div className="flex items-center space-x-3">
          <button
            onClick={() => setIsCuppingModalOpen(true)}
            className="flex items-center space-x-2 px-4 py-2.5 bg-amber-400 hover:bg-amber-300 text-slate-950 font-bold text-xs rounded-xl shadow-md transition-all"
          >
            <Plus className="w-4 h-4" />
            <span>Log Cupping Scorecard</span>
          </button>
        </div>
      </div>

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
            <ExportButtons title="VBIT_SCA_Cupping_Records" data={cuppingRecords} />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {cuppingRecords.map(r => (
              <div key={r.id} className="bg-white dark:bg-slate-900 rounded-2xl p-5 border border-slate-200 dark:border-slate-800 shadow-2xs space-y-3">
                <div className="flex items-start justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
                  <div>
                    <span className="px-2 py-0.5 text-[10px] font-extrabold bg-amber-100 dark:bg-amber-950 text-amber-900 dark:text-amber-300 rounded-md uppercase">
                      {r.parchmentGrade}
                    </span>
                    <h4 className="text-sm font-extrabold text-slate-900 dark:text-slate-100 mt-1">
                      {r.lotNumber}
                    </h4>
                    <p className="text-[11px] text-slate-400">{r.farmBlock}</p>
                  </div>

                  <div className="text-right">
                    <div className="text-2xl font-black text-emerald-800 dark:text-emerald-400">
                      {r.scaTotalScore}
                    </div>
                    <span className="text-[9px] font-bold text-slate-400 uppercase">SCA Points / 100</span>
                  </div>
                </div>

                {/* Score Breakdown Bars */}
                <div className="grid grid-cols-5 gap-1.5 text-center text-[10px]">
                  <div className="p-1.5 bg-slate-50 dark:bg-slate-800 rounded-lg">
                    <div className="text-slate-400">Fragrance</div>
                    <div className="font-bold text-slate-800 dark:text-slate-200">{r.fragranceScore}</div>
                  </div>
                  <div className="p-1.5 bg-slate-50 dark:bg-slate-800 rounded-lg">
                    <div className="text-slate-400">Flavor</div>
                    <div className="font-bold text-slate-800 dark:text-slate-200">{r.flavorScore}</div>
                  </div>
                  <div className="p-1.5 bg-slate-50 dark:bg-slate-800 rounded-lg">
                    <div className="text-slate-400">Acidity</div>
                    <div className="font-bold text-slate-800 dark:text-slate-200">{r.acidityScore}</div>
                  </div>
                  <div className="p-1.5 bg-slate-50 dark:bg-slate-800 rounded-lg">
                    <div className="text-slate-400">Body</div>
                    <div className="font-bold text-slate-800 dark:text-slate-200">{r.bodyScore}</div>
                  </div>
                  <div className="p-1.5 bg-slate-50 dark:bg-slate-800 rounded-lg">
                    <div className="text-slate-400">Balance</div>
                    <div className="font-bold text-slate-800 dark:text-slate-200">{r.balanceScore}</div>
                  </div>
                </div>

                <div className="p-3 bg-amber-50/50 dark:bg-amber-950/30 rounded-xl text-xs text-amber-950 dark:text-amber-200 border border-amber-200/60 dark:border-amber-900/50 italic">
                  "{r.cupperNotes}"
                </div>

                <div className="flex items-center justify-between text-[10px] text-slate-400 pt-1">
                  <span>Cherry Harvest: {r.freshCherryKg.toLocaleString()} kg</span>
                  <span>Roast: {r.roastProfile}</span>
                  <span>Evaluated By: {r.graderName}</span>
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
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">
              Active Seedling Propagation Batches
            </h3>
            <ExportButtons title="VBIT_Coffee_Nursery_Batches" data={nurseryBatches} />
          </div>

          <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 overflow-hidden shadow-2xs">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 dark:bg-slate-800/80 border-b border-slate-200 dark:border-slate-800 text-slate-500 uppercase font-semibold">
                <tr>
                  <th className="p-3.5">Batch Code</th>
                  <th className="p-3.5">Variety</th>
                  <th className="p-3.5">Potted Seedlings</th>
                  <th className="p-3.5">Germination Rate</th>
                  <th className="p-3.5">Soil pH</th>
                  <th className="p-3.5">Propagation Status</th>
                  <th className="p-3.5">Agronomist in Charge</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-slate-700 dark:text-slate-300">
                {nurseryBatches.map(b => (
                  <tr key={b.id} className="hover:bg-slate-50/80 dark:hover:bg-slate-800/40">
                    <td className="p-3.5 font-mono font-bold text-amber-800 dark:text-amber-400">{b.batchCode}</td>
                    <td className="p-3.5 font-semibold text-slate-900 dark:text-slate-100">{b.variety}</td>
                    <td className="p-3.5 font-bold">{b.pottedCount.toLocaleString()} / {b.seedCount.toLocaleString()}</td>
                    <td className="p-3.5 font-bold text-emerald-600">{b.germinationRate}%</td>
                    <td className="p-3.5 font-mono">{b.soilPh}</td>
                    <td className="p-3.5">
                      <span className="px-2.5 py-1 text-[10px] font-bold rounded-full bg-amber-100 text-amber-900">
                        {b.status}
                      </span>
                    </td>
                    <td className="p-3.5">{b.inCharge}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* 3. Smart Agribusiness & Farms SubTab */}
      {activeSubTab === 'agri' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">
              Institutional Demonstration Plots & Hydroponic Smart Farms
            </h3>
            <ExportButtons title="VBIT_Agribusiness_Farms" data={agriFarmRecords} />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {agriFarmRecords.map(f => (
              <div key={f.id} className="bg-white dark:bg-slate-900 rounded-2xl p-5 border border-slate-200 dark:border-slate-800 shadow-2xs space-y-3">
                <div className="flex items-start justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
                  <div>
                    <h4 className="text-sm font-extrabold text-slate-900 dark:text-slate-100">{f.cropOrLivestock}</h4>
                    <p className="text-[11px] text-slate-400">{f.plotName} ({f.sizeAcres} Acres)</p>
                  </div>
                  <span className="px-2.5 py-1 text-[10px] font-bold bg-emerald-100 text-emerald-800 rounded-full">
                    {f.irrigationType}
                  </span>
                </div>

                <div className="grid grid-cols-3 gap-2 text-center text-xs">
                  <div className="p-2 bg-slate-50 dark:bg-slate-800 rounded-xl">
                    <div className="text-[10px] text-slate-400">Est. Yield</div>
                    <div className="font-bold text-slate-800 dark:text-slate-200">{f.estimatedYieldKg.toLocaleString()} kg</div>
                  </div>
                  <div className="p-2 bg-slate-50 dark:bg-slate-800 rounded-xl">
                    <div className="text-[10px] text-slate-400">Soil pH</div>
                    <div className="font-bold text-slate-800 dark:text-slate-200">{f.soilPh}</div>
                  </div>
                  <div className="p-2 bg-slate-50 dark:bg-slate-800 rounded-xl">
                    <div className="text-[10px] text-slate-400">Temp / Moisture</div>
                    <div className="font-bold text-slate-800 dark:text-slate-200">{f.temperatureC}°C / {f.moisturePercent}%</div>
                  </div>
                </div>

                <div className="text-[10px] text-slate-400 flex justify-between pt-1">
                  <span>Planted: {f.plantingOrStartMonth}</span>
                  <span>Expected Harvest: {f.expectedHarvestDate}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 4. Value Chain SubTab */}
      {activeSubTab === 'export' && (
        <div className="bg-white dark:bg-slate-900 rounded-2xl p-6 border border-slate-200 dark:border-slate-800 shadow-2xs space-y-4">
          <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100">
            Nairobi Coffee Exchange Auction & Specialty Green Bean Export Logs
          </h3>
          <p className="text-xs text-slate-500">
            Student practical logs for phytosanitary certification, vacuum packaging, and direct trade contracts with European and Middle Eastern Specialty Coffee importers.
          </p>

          <div className="p-4 bg-emerald-50 dark:bg-emerald-950/40 rounded-2xl border border-emerald-200 text-xs text-emerald-950 dark:text-emerald-200 space-y-2">
            <div className="font-bold text-sm">Contract #VBIT-EXP-2026-EU01</div>
            <div>Buyer: Specialty Coffee Importers GmbH (Hamburg, Germany)</div>
            <div>Lot Grade: 60 Bags (3,600 kg) Grade AA Batian Fully Washed (SCA Score: 88.5)</div>
            <div>Export Price: $8.40 / lb FOB Mombasa Port</div>
          </div>
        </div>
      )}

      {/* SCA Cupping Scorecard Modal */}
      {isCuppingModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-950/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 max-w-lg w-full border border-slate-200 dark:border-slate-800 shadow-2xl relative max-h-[90vh] overflow-y-auto text-xs">
            <button
              onClick={() => setIsCuppingModalOpen(false)}
              className="absolute top-4 right-4 p-1 text-slate-400 hover:text-slate-600 rounded-lg"
            >
              <X className="w-5 h-5" />
            </button>

            <h3 className="text-base font-bold text-slate-900 dark:text-slate-100 mb-4">
              SCA Coffee Cupping & Sensory Scorecard
            </h3>

            <form onSubmit={handleSaveCupping} className="space-y-3.5">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold mb-1">Cherry Lot Number</label>
                  <input
                    type="text"
                    value={lotNumber}
                    onChange={e => setLotNumber(e.target.value)}
                    className="w-full p-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl font-mono"
                  />
                </div>

                <div>
                  <label className="block font-semibold mb-1">Parchment Grade</label>
                  <select
                    value={parchmentGrade}
                    onChange={e => setParchmentGrade(e.target.value as any)}
                    className="w-full p-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl"
                  >
                    <option value="Grade AA">Grade AA</option>
                    <option value="Grade AB">Grade AB</option>
                    <option value="Grade PB">Grade PB (Peaberry)</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block font-semibold mb-1">Farm Block / Origin</label>
                <input
                  type="text"
                  value={farmBlock}
                  onChange={e => setFarmBlock(e.target.value)}
                  className="w-full p-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl"
                />
              </div>

              <div className="p-3 bg-amber-50 dark:bg-amber-950/40 rounded-xl border border-amber-200 space-y-2">
                <div className="font-bold text-amber-900 dark:text-amber-300">SCA Sensory Ratings (1.00 - 10.00 Scale)</div>
                <div className="grid grid-cols-5 gap-2 text-center">
                  <div>
                    <label className="block text-[10px]">Fragrance</label>
                    <input
                      type="number" step="0.25" min="6" max="10"
                      value={fragrance}
                      onChange={e => setFragrance(Number(e.target.value))}
                      className="w-full p-1 border rounded text-center font-bold"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px]">Flavor</label>
                    <input
                      type="number" step="0.25" min="6" max="10"
                      value={flavor}
                      onChange={e => setFlavor(Number(e.target.value))}
                      className="w-full p-1 border rounded text-center font-bold"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px]">Acidity</label>
                    <input
                      type="number" step="0.25" min="6" max="10"
                      value={acidity}
                      onChange={e => setAcidity(Number(e.target.value))}
                      className="w-full p-1 border rounded text-center font-bold"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px]">Body</label>
                    <input
                      type="number" step="0.25" min="6" max="10"
                      value={body}
                      onChange={e => setBody(Number(e.target.value))}
                      className="w-full p-1 border rounded text-center font-bold"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px]">Balance</label>
                    <input
                      type="number" step="0.25" min="6" max="10"
                      value={balance}
                      onChange={e => setBalance(Number(e.target.value))}
                      className="w-full p-1 border rounded text-center font-bold"
                    />
                  </div>
                </div>

                <div className="text-right pt-2 font-bold text-emerald-800 text-sm">
                  Calculated SCA Total: <span className="text-lg">{calculateScaScore()}</span> / 100
                </div>
              </div>

              <div>
                <label className="block font-semibold mb-1">Cupper Sensory Descriptors & Notes</label>
                <textarea
                  rows={2}
                  value={cupperNotes}
                  onChange={e => setCupperNotes(e.target.value)}
                  className="w-full p-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl"
                ></textarea>
              </div>

              {/* AI Cupping Analyzer Button */}
              <button
                type="button"
                onClick={handleAiSensoryAnalysis}
                disabled={isAnalyzing}
                className="w-full py-2 bg-amber-500 hover:bg-amber-600 text-slate-950 font-bold rounded-xl flex items-center justify-center space-x-2 transition-all"
              >
                <Sparkles className="w-4 h-4" />
                <span>{isAnalyzing ? 'Running Gemini AI Sensory Evaluation...' : 'Run Gemini AI Cupping Analysis'}</span>
              </button>

              {aiAnalysisResult && (
                <div className="p-3 bg-slate-900 text-emerald-300 rounded-xl text-[11px] whitespace-pre-wrap max-h-40 overflow-y-auto font-mono">
                  {aiAnalysisResult}
                </div>
              )}

              <button
                type="submit"
                className="w-full py-2.5 bg-emerald-800 hover:bg-emerald-900 text-white font-bold rounded-xl shadow-md transition-all mt-2"
              >
                Save Official Cupping Scorecard
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
