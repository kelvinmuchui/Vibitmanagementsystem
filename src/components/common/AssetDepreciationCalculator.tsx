import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { apiFetch } from '../../utils/apiClient';
import {
  Calculator,
  Plus,
  Edit3,
  Search,
  Download,
  Calendar,
  Building2,
  TrendingDown,
  X,
  CheckCircle2,
  Eye,
  FileSpreadsheet,
  Trash2,
} from 'lucide-react';

export interface AssetRecord {
  id: string;
  assetTag: string;
  name: string;
  category:
    | 'Processing Machinery'
    | 'Agricultural Infrastructure'
    | 'Vehicles & Tractors'
    | 'Laboratory Equipment'
    | 'IT & Electronics'
    | 'Furniture & Fixtures'
    | 'Buildings & Facilities';
  department: string;
  purchaseDate: string;
  initialCost: number;
  salvageValue: number;
  usefulLifeYears: number;
  depreciationMethod: 'Straight-Line' | 'Declining Balance (150%)' | 'Declining Balance (200%)';
  accumulatedDepreciationPosted?: number;
  notes?: string;
}

export const AssetDepreciationCalculator: React.FC = () => {
  const { financeOverview, refreshFinanceOverview, hasPermission } = useApp();
  const canEdit = hasPermission('finance', 'canEdit');
  const canApprove = hasPermission('finance', 'canApprove');
  const canDelete = hasPermission('finance', 'canDelete');

  const assets: AssetRecord[] = financeOverview?.fixedAssets || [];

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [asOfDate, setAsOfDate] = useState<string>(new Date().toISOString().slice(0, 10));
  const [feedback, setFeedback] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingAssetId, setEditingAssetId] = useState<string | null>(null);

  const [formTag, setFormTag] = useState('');
  const [formName, setFormName] = useState('');
  const [formCategory, setFormCategory] = useState<AssetRecord['category']>('Processing Machinery');
  const [formDept, setFormDept] = useState('');
  const [formDate, setFormDate] = useState(new Date().toISOString().slice(0, 10));
  const [formCost, setFormCost] = useState<number | ''>(500000);
  const [formSalvage, setFormSalvage] = useState<number | ''>(50000);
  const [formLife, setFormLife] = useState<number | ''>(5);
  const [formMethod, setFormMethod] = useState<AssetRecord['depreciationMethod']>('Straight-Line');
  const [formFundingGl, setFormFundingGl] = useState<string>('1120');
  const [formNotes, setFormNotes] = useState('');

  const [scheduleModalAsset, setScheduleModalAsset] = useState<AssetRecord | null>(null);
  const [postDeprAsset, setPostDeprAsset] = useState<AssetRecord | null>(null);
  const [postDeprAmount, setPostDeprAmount] = useState<number | ''>('');
  const [postDeprPeriod, setPostDeprPeriod] = useState<string>(new Date().toISOString().slice(0, 7));
  const [deletingAsset, setDeletingAsset] = useState<AssetRecord | null>(null);

  const calculateDepreciation = (asset: AssetRecord, targetDateStr: string) => {
    const purchase = new Date(asset.purchaseDate);
    const target = new Date(targetDateStr);
    const diffTime = Math.max(0, target.getTime() - purchase.getTime());
    const elapsedYears = diffTime / (1000 * 60 * 60 * 24) / 365.25;

    const depreciableBase = Math.max(0, asset.initialCost - asset.salvageValue);
    const annualDepreciation = asset.usefulLifeYears > 0 ? depreciableBase / asset.usefulLifeYears : 0;

    let accumulatedDepreciation = 0;
    if (asset.depreciationMethod === 'Straight-Line') {
      accumulatedDepreciation = Math.min(depreciableBase, annualDepreciation * elapsedYears);
    } else {
      const factor = asset.depreciationMethod === 'Declining Balance (150%)' ? 1.5 : 2.0;
      const rate = (1 / Math.max(1, asset.usefulLifeYears)) * factor;
      let bookVal = asset.initialCost;
      const fullYears = Math.floor(elapsedYears);
      for (let y = 0; y < fullYears; y++) {
        bookVal -= Math.min(bookVal - asset.salvageValue, bookVal * rate);
      }
      const partialYr = elapsedYears - fullYears;
      if (partialYr > 0 && bookVal > asset.salvageValue) {
        bookVal -= Math.min(bookVal - asset.salvageValue, bookVal * rate * partialYr);
      }
      accumulatedDepreciation = asset.initialCost - bookVal;
    }

    const netBookValue = Math.max(asset.salvageValue, asset.initialCost - accumulatedDepreciation);
    return {
      annualDepreciation,
      monthlyDepreciation: annualDepreciation / 12,
      accumulatedDepreciation,
      netBookValue,
      isFullyDepreciated: netBookValue <= asset.salvageValue,
    };
  };

  const filteredAssets = assets.filter((ast) => {
    const matchesSearch =
      ast.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      ast.assetTag.toLowerCase().includes(searchQuery.toLowerCase()) ||
      ast.department.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCat = selectedCategory === 'all' || ast.category === selectedCategory;
    return matchesSearch && matchesCat;
  });

  const totalCost = filteredAssets.reduce((acc, a) => acc + a.initialCost, 0);
  const totalAccumulated = filteredAssets.reduce(
    (acc, a) => acc + calculateDepreciation(a, asOfDate).accumulatedDepreciation,
    0
  );
  const totalNetBookValue = filteredAssets.reduce(
    (acc, a) => acc + calculateDepreciation(a, asOfDate).netBookValue,
    0
  );
  const totalAnnualExpense = filteredAssets.reduce(
    (acc, a) => acc + calculateDepreciation(a, asOfDate).annualDepreciation,
    0
  );

  const handleOpenAdd = () => {
    setEditingAssetId(null);
    setFormTag(`VATC-AST-${new Date().getFullYear()}-${Math.floor(10 + Math.random() * 90)}`);
    setFormName('');
    setFormCategory('Processing Machinery');
    setFormDept('Coffee Milling & Processing');
    setFormDate(new Date().toISOString().split('T')[0]);
    setFormCost(1000000);
    setFormSalvage(100000);
    setFormLife(5);
    setFormMethod('Straight-Line');
    setFormFundingGl('1120');
    setFormNotes('');
    setIsModalOpen(true);
  };

  const handleOpenEdit = (ast: AssetRecord) => {
    setEditingAssetId(ast.id);
    setFormTag(ast.assetTag);
    setFormName(ast.name);
    setFormCategory(ast.category);
    setFormDept(ast.department);
    setFormDate(ast.purchaseDate);
    setFormCost(ast.initialCost);
    setFormSalvage(ast.salvageValue);
    setFormLife(ast.usefulLifeYears);
    setFormMethod(ast.depreciationMethod);
    setFormNotes(ast.notes || '');
    setIsModalOpen(true);
  };

  const handleSaveAsset = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formName || !formCost || !formLife) return;
    setIsSubmitting(true);
    setFeedback(null);
    try {
      const res = await apiFetch('/api/finance/assets', {
        method: 'POST',
        body: JSON.stringify({
          id: editingAssetId || undefined,
          assetTag: formTag,
          name: formName,
          category: formCategory,
          department: formDept || 'Operations',
          purchaseDate: formDate,
          initialCost: Number(formCost),
          salvageValue: Number(formSalvage) || 0,
          usefulLifeYears: Number(formLife),
          depreciationMethod: formMethod,
          fundingGlCode: formFundingGl,
          notes: formNotes,
        }),
      });
      await refreshFinanceOverview();
      setFeedback({
        type: 'success',
        text: editingAssetId
          ? `Updated fixed asset ${res.asset?.assetTag || formTag}.`
          : `Capitalized fixed asset ${res.asset?.assetTag || formTag} (Dr 1170 / Cr ${formFundingGl}).`,
      });
      setIsModalOpen(false);
    } catch (err: any) {
      setFeedback({ type: 'error', text: err.message || 'Failed to save fixed asset.' });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleOpenPostDepr = (ast: AssetRecord) => {
    const dep = calculateDepreciation(ast, asOfDate);
    setPostDeprAsset(ast);
    setPostDeprAmount(Math.round(dep.monthlyDepreciation) || Math.round(dep.annualDepreciation / 12) || 1000);
    setPostDeprPeriod(asOfDate.slice(0, 7));
  };

  const handlePostDepreciationToGL = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!postDeprAsset || !postDeprAmount || Number(postDeprAmount) <= 0) return;
    setIsSubmitting(true);
    setFeedback(null);
    try {
      const res = await apiFetch(`/api/finance/assets/${postDeprAsset.id}/post-depreciation`, {
        method: 'POST',
        body: JSON.stringify({
          amount: Number(postDeprAmount),
          period: postDeprPeriod,
        }),
      });
      await refreshFinanceOverview();
      setFeedback({
        type: 'success',
        text: `Posted depreciation KES ${Number(postDeprAmount).toLocaleString()} for ${postDeprAsset.assetTag} (Dr 5600 / Cr 1180, ${res.journal?.jvNo || ''}).`,
      });
      setPostDeprAsset(null);
    } catch (err: any) {
      setFeedback({ type: 'error', text: err.message || 'Failed to post depreciation journal.' });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDeleteAsset = async () => {
    if (!deletingAsset) return;
    setIsSubmitting(true);
    setFeedback(null);
    try {
      await apiFetch(`/api/finance/assets/${deletingAsset.id}`, {
        method: 'DELETE',
      });
      await refreshFinanceOverview();
      setFeedback({
        type: 'success',
        text: `Removed fixed asset ${deletingAsset.assetTag} (${deletingAsset.name}) from register.`,
      });
      setDeletingAsset(null);
    } catch (err: any) {
      setFeedback({ type: 'error', text: err.message || 'Failed to delete fixed asset.' });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleExportCSV = () => {
    const headers = [
      'Asset Tag',
      'Asset Name',
      'Category',
      'Department',
      'Purchase Date',
      'Cost (KES)',
      'Salvage (KES)',
      'Life (Yrs)',
      'Posted Depr GL 1180 (KES)',
      'Calculated Accum Depr (KES)',
      'Net Book Value (KES)',
    ];
    const rows = filteredAssets.map((a) => {
      const dep = calculateDepreciation(a, asOfDate);
      return [
        a.assetTag,
        `"${a.name}"`,
        `"${a.category}"`,
        `"${a.department}"`,
        a.purchaseDate,
        a.initialCost,
        a.salvageValue,
        a.usefulLifeYears,
        a.accumulatedDepreciationPosted || 0,
        Math.round(dep.accumulatedDepreciation),
        Math.round(dep.netBookValue),
      ];
    });
    const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows.map((e) => e.join(','))].join('\n');
    const link = document.createElement('a');
    link.setAttribute('href', encodeURI(csvContent));
    link.setAttribute('download', `VATC_Asset_Depreciation_Register_${asOfDate}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="space-y-6">
      {feedback && (
        <div
          className={`p-4 rounded-2xl text-xs font-bold flex items-center justify-between border ${
            feedback.type === 'success'
              ? 'bg-emerald-50 dark:bg-emerald-950/60 border-emerald-300 dark:border-emerald-700 text-emerald-800 dark:text-emerald-200'
              : 'bg-rose-50 dark:bg-rose-950/60 border-rose-300 dark:border-rose-700 text-rose-800 dark:text-rose-200'
          }`}
        >
          <span>{feedback.text}</span>
          <button onClick={() => setFeedback(null)} className="cursor-pointer p-1">
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 border border-slate-200 dark:border-slate-800 shadow-xl space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center space-x-2 text-amber-600 dark:text-amber-400 font-extrabold text-xs uppercase tracking-wider">
              <Calculator className="w-4 h-4" />
              <span>VATC Fixed Asset Register &amp; GL 1170 / 1180 / 5600 Integration</span>
            </div>
            <h2 className="text-xl font-extrabold text-slate-900 dark:text-slate-100 mt-0.5">
              Asset Depreciation Calculator &amp; GL Posting
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Capitalize institutional assets into GL 1170 and post periodic depreciation charges (Dr 5600 / Cr 1180) straight into the P&amp;L and Balance Sheet.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="flex items-center space-x-2 bg-slate-50 dark:bg-slate-800 p-2 rounded-2xl border border-slate-200 dark:border-slate-700 text-xs">
              <Calendar className="w-4 h-4 text-amber-500 shrink-0" />
              <span className="font-bold text-slate-700 dark:text-slate-300">As Of:</span>
              <input
                type="date"
                value={asOfDate}
                onChange={(e) => setAsOfDate(e.target.value)}
                className="bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-600 rounded-xl px-2.5 py-1 font-mono font-bold"
              />
            </div>

            <button
              onClick={handleExportCSV}
              className="px-3.5 py-2 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 font-bold text-xs rounded-xl flex items-center space-x-1.5 transition-all cursor-pointer border border-slate-200 dark:border-slate-700"
            >
              <Download className="w-4 h-4 text-emerald-600" />
              <span>Export CSV</span>
            </button>

            {canEdit && (
              <button
                onClick={handleOpenAdd}
                className="px-4 py-2 bg-emerald-700 hover:bg-emerald-800 text-white font-extrabold text-xs rounded-xl shadow-md flex items-center space-x-2 transition-all cursor-pointer"
              >
                <Plus className="w-4 h-4 text-amber-300" />
                <span>Capitalize New Asset</span>
              </button>
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 pt-2">
          <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-800 space-y-1">
            <div className="flex items-center justify-between text-slate-500 font-bold text-[11px] uppercase tracking-wider">
              <span>Total Historical Cost</span>
              <Building2 className="w-4 h-4 text-blue-500" />
            </div>
            <div className="text-xl font-extrabold font-mono text-slate-900 dark:text-slate-100">
              KES {totalCost.toLocaleString()}
            </div>
            <div className="text-[10px] text-slate-500">{filteredAssets.length} Assets in Register</div>
          </div>

          <div className="p-4 rounded-2xl bg-amber-500/10 border border-amber-500/30 space-y-1">
            <div className="flex items-center justify-between text-amber-700 dark:text-amber-400 font-bold text-[11px] uppercase tracking-wider">
              <span>Accumulated Depr.</span>
              <TrendingDown className="w-4 h-4 text-amber-600" />
            </div>
            <div className="text-xl font-extrabold font-mono text-amber-600 dark:text-amber-400">
              KES {Math.round(totalAccumulated).toLocaleString()}
            </div>
            <div className="text-[10px] text-amber-700/80 dark:text-amber-400/80">Calculated as of {asOfDate}</div>
          </div>

          <div className="p-4 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 space-y-1">
            <div className="flex items-center justify-between text-emerald-800 dark:text-emerald-300 font-bold text-[11px] uppercase tracking-wider">
              <span>Net Book Value</span>
              <CheckCircle2 className="w-4 h-4 text-emerald-600" />
            </div>
            <div className="text-xl font-extrabold font-mono text-emerald-800 dark:text-emerald-300">
              KES {Math.round(totalNetBookValue).toLocaleString()}
            </div>
            <div className="text-[10px] text-emerald-700 dark:text-emerald-400">Balance Sheet PPE carrying value</div>
          </div>

          <div className="p-4 rounded-2xl bg-indigo-500/10 border border-indigo-500/30 space-y-1">
            <div className="flex items-center justify-between text-indigo-700 dark:text-indigo-400 font-bold text-[11px] uppercase tracking-wider">
              <span>Annual Depr. Charge</span>
              <Calculator className="w-4 h-4 text-indigo-500" />
            </div>
            <div className="text-xl font-extrabold font-mono text-indigo-700 dark:text-indigo-300">
              KES {Math.round(totalAnnualExpense).toLocaleString()} / yr
            </div>
            <div className="text-[10px] text-indigo-600/80 dark:text-indigo-400/80">Posted to GL 5600</div>
          </div>
        </div>
      </div>

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm text-xs">
        <div className="relative flex-1">
          <Search className="w-4 h-4 absolute left-3 top-3 text-slate-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search assets by tag, name, or department..."
            className="w-full pl-9 pr-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl font-medium"
          />
        </div>

        <div className="flex items-center space-x-2">
          <span className="font-bold text-slate-500 shrink-0">Category:</span>
          <select
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
            className="p-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl font-bold"
          >
            <option value="all">All Categories ({assets.length})</option>
            <option value="Processing Machinery">Processing Machinery</option>
            <option value="Agricultural Infrastructure">Agricultural Infrastructure</option>
            <option value="Vehicles & Tractors">Vehicles &amp; Tractors</option>
            <option value="Laboratory Equipment">Laboratory Equipment</option>
            <option value="IT & Electronics">IT &amp; Electronics</option>
            <option value="Furniture & Fixtures">Furniture &amp; Fixtures</option>
            <option value="Buildings & Facilities">Buildings &amp; Facilities</option>
          </select>
        </div>
      </div>

      <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-xl overflow-hidden text-xs">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-100 dark:bg-slate-800/80 text-slate-700 dark:text-slate-300 font-extrabold border-b border-slate-200 dark:border-slate-700">
                <th className="p-3.5">Asset Tag &amp; Name</th>
                <th className="p-3.5">Category &amp; Dept</th>
                <th className="p-3.5">Purchase Date</th>
                <th className="p-3.5 text-right">Initial Cost</th>
                <th className="p-3.5 text-right">GL Posted Depr.</th>
                <th className="p-3.5 text-right">Est. Accum Depr.</th>
                <th className="p-3.5 text-right">Net Book Value</th>
                <th className="p-3.5 text-center">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800 font-medium text-slate-800 dark:text-slate-200">
              {filteredAssets.length === 0 ? (
                <tr>
                  <td colSpan={8} className="p-8 text-center text-slate-400 font-bold">
                    No fixed assets recorded in database yet. Click &quot;Capitalize New Asset&quot; to add one.
                  </td>
                </tr>
              ) : (
                filteredAssets.map((ast) => {
                  const dep = calculateDepreciation(ast, asOfDate);
                  return (
                    <tr key={ast.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors">
                      <td className="p-3.5">
                        <div className="font-extrabold text-slate-900 dark:text-slate-100">{ast.name}</div>
                        <div className="font-mono text-[10px] text-amber-600 dark:text-amber-400 font-bold">{ast.assetTag}</div>
                      </td>
                      <td className="p-3.5">
                        <div className="font-bold">{ast.category}</div>
                        <div className="text-[10px] text-slate-500">{ast.department}</div>
                      </td>
                      <td className="p-3.5 font-mono text-slate-600 dark:text-slate-400">{ast.purchaseDate}</td>
                      <td className="p-3.5 text-right font-mono font-bold">KES {ast.initialCost.toLocaleString()}</td>
                      <td className="p-3.5 text-right font-mono font-bold text-indigo-600 dark:text-indigo-400">
                        KES {Number(ast.accumulatedDepreciationPosted || 0).toLocaleString()}
                      </td>
                      <td className="p-3.5 text-right font-mono font-bold text-amber-600 dark:text-amber-400">
                        KES {Math.round(dep.accumulatedDepreciation).toLocaleString()}
                      </td>
                      <td className="p-3.5 text-right font-mono font-extrabold text-emerald-700 dark:text-emerald-400">
                        KES {Math.round(dep.netBookValue).toLocaleString()}
                      </td>
                      <td className="p-3.5 text-center">
                        <div className="flex items-center justify-center space-x-1">
                          <button
                            onClick={() => setScheduleModalAsset(ast)}
                            title="View Depreciation Schedule"
                            className="p-1.5 bg-blue-50 dark:bg-blue-950/60 text-blue-600 dark:text-blue-400 hover:bg-blue-100 rounded-lg cursor-pointer"
                          >
                            <Eye className="w-3.5 h-3.5" />
                          </button>
                          {canEdit && (
                            <button
                              onClick={() => handleOpenEdit(ast)}
                              title="Edit Asset Details"
                              className="p-1.5 bg-amber-50 dark:bg-amber-950/60 text-amber-600 dark:text-amber-400 hover:bg-amber-100 rounded-lg cursor-pointer"
                            >
                              <Edit3 className="w-3.5 h-3.5" />
                            </button>
                          )}
                          {canApprove && !dep.isFullyDepreciated && (
                            <button
                              onClick={() => handleOpenPostDepr(ast)}
                              className="px-2 py-1 bg-emerald-700 hover:bg-emerald-800 text-white rounded-lg font-bold text-[10px] cursor-pointer"
                              title="Post Depreciation Expense to GL 5600 / 1180"
                            >
                              Post to GL
                            </button>
                          )}
                          {canDelete && (
                            <button
                              onClick={() => setDeletingAsset(ast)}
                              title="Delete Fixed Asset"
                              className="p-1.5 bg-rose-50 dark:bg-rose-950/60 text-rose-600 dark:text-rose-400 hover:bg-rose-100 rounded-lg cursor-pointer"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {isModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 max-w-lg w-full border border-slate-200 dark:border-slate-800 shadow-2xl relative text-xs space-y-4 my-8">
            <button onClick={() => setIsModalOpen(false)} className="absolute top-4 right-4 p-1 text-slate-400 hover:text-slate-600 rounded-lg cursor-pointer">
              <X className="w-5 h-5" />
            </button>

            <div className="flex items-center space-x-2 border-b border-slate-100 dark:border-slate-800 pb-3">
              <Calculator className="w-5 h-5 text-amber-500" />
              <h3 className="text-base font-extrabold text-slate-900 dark:text-slate-100">
                {editingAssetId ? 'Edit Fixed Asset Record' : 'Capitalize New VATC Fixed Asset'}
              </h3>
            </div>

            <form onSubmit={handleSaveAsset} className="space-y-3">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold mb-1">Asset Tag Number *</label>
                  <input
                    type="text"
                    required
                    value={formTag}
                    onChange={(e) => setFormTag(e.target.value)}
                    className="w-full p-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl font-mono font-bold"
                  />
                </div>
                <div>
                  <label className="block font-bold mb-1">Asset Name *</label>
                  <input
                    type="text"
                    required
                    value={formName}
                    onChange={(e) => setFormName(e.target.value)}
                    placeholder="e.g. Eco-Pulper Wet Mill"
                    className="w-full p-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl font-bold"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold mb-1">Category *</label>
                  <select
                    value={formCategory}
                    onChange={(e) => setFormCategory(e.target.value as any)}
                    className="w-full p-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl font-bold"
                  >
                    <option value="Processing Machinery">Processing Machinery</option>
                    <option value="Agricultural Infrastructure">Agricultural Infrastructure</option>
                    <option value="Vehicles & Tractors">Vehicles &amp; Tractors</option>
                    <option value="Laboratory Equipment">Laboratory Equipment</option>
                    <option value="IT & Electronics">IT &amp; Electronics</option>
                    <option value="Furniture & Fixtures">Furniture &amp; Fixtures</option>
                    <option value="Buildings & Facilities">Buildings &amp; Facilities</option>
                  </select>
                </div>
                <div>
                  <label className="block font-bold mb-1">Department</label>
                  <input
                    type="text"
                    value={formDept}
                    onChange={(e) => setFormDept(e.target.value)}
                    className="w-full p-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl font-bold"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block font-bold mb-1">Purchase Date *</label>
                  <input
                    type="date"
                    required
                    value={formDate}
                    onChange={(e) => setFormDate(e.target.value)}
                    className="w-full p-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl font-mono"
                  />
                </div>
                <div>
                  <label className="block font-bold mb-1">Cost (KES) *</label>
                  <input
                    type="number"
                    required
                    min={1}
                    value={formCost}
                    onChange={(e) => setFormCost(e.target.value ? Number(e.target.value) : '')}
                    className="w-full p-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl font-mono font-extrabold text-amber-600"
                  />
                </div>
                <div>
                  <label className="block font-bold mb-1">Salvage Value</label>
                  <input
                    type="number"
                    min={0}
                    value={formSalvage}
                    onChange={(e) => setFormSalvage(e.target.value ? Number(e.target.value) : '')}
                    className="w-full p-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl font-mono font-bold"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block font-bold mb-1">Useful Life (Yrs) *</label>
                  <input
                    type="number"
                    required
                    min={1}
                    max={50}
                    value={formLife}
                    onChange={(e) => setFormLife(e.target.value ? Number(e.target.value) : '')}
                    className="w-full p-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl font-mono font-bold"
                  />
                </div>
                <div>
                  <label className="block font-bold mb-1">Method</label>
                  <select
                    value={formMethod}
                    onChange={(e) => setFormMethod(e.target.value as any)}
                    className="w-full p-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl font-bold"
                  >
                    <option value="Straight-Line">Straight-Line</option>
                    <option value="Declining Balance (150%)">Declining 150%</option>
                    <option value="Declining Balance (200%)">Double Declining 200%</option>
                  </select>
                </div>
                {!editingAssetId && (
                  <div>
                    <label className="block font-bold mb-1">Funding GL Account</label>
                    <select
                      value={formFundingGl}
                      onChange={(e) => setFormFundingGl(e.target.value)}
                      className="w-full p-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl font-mono font-bold"
                    >
                      <option value="1120">1120 - Bank Account</option>
                      <option value="1020">1020 - M-Pesa Float</option>
                      <option value="2100">2100 - Accounts Payable</option>
                      <option value="3100">3100 - Capital Fund</option>
                    </select>
                  </div>
                )}
              </div>

              <div>
                <label className="block font-bold mb-1">Asset Notes</label>
                <textarea
                  rows={2}
                  value={formNotes}
                  onChange={(e) => setFormNotes(e.target.value)}
                  className="w-full p-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl"
                />
              </div>

              <div className="flex justify-end space-x-2 pt-3 border-t border-slate-100 dark:border-slate-800">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 font-bold rounded-xl cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="px-5 py-2 bg-emerald-700 hover:bg-emerald-800 text-white font-extrabold rounded-xl shadow-md cursor-pointer disabled:opacity-50"
                >
                  {isSubmitting ? 'Saving...' : editingAssetId ? 'Update Asset' : 'Capitalize & Save'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {postDeprAsset && (
        <div className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 max-w-md w-full border border-slate-200 dark:border-slate-800 shadow-2xl relative text-xs space-y-4">
            <button onClick={() => setPostDeprAsset(null)} className="absolute top-4 right-4 p-1 text-slate-400 hover:text-slate-600 cursor-pointer">
              <X className="w-5 h-5" />
            </button>
            <h3 className="text-base font-extrabold text-slate-900 dark:text-slate-100">
              Post Depreciation Journal — {postDeprAsset.assetTag}
            </h3>
            <p className="text-slate-500">
              Posts balanced entry <strong className="font-mono">DR 5600 Depreciation Expense / CR 1180 Accumulated Depreciation</strong> directly to P&amp;L and Balance Sheet.
            </p>
            <form onSubmit={handlePostDepreciationToGL} className="space-y-3">
              <div>
                <label className="block font-bold mb-1">Period (YYYY-MM)</label>
                <input
                  type="month"
                  required
                  value={postDeprPeriod}
                  onChange={(e) => setPostDeprPeriod(e.target.value)}
                  className="w-full p-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl font-mono"
                />
              </div>
              <div>
                <label className="block font-bold mb-1">Depreciation Charge (KES)</label>
                <input
                  type="number"
                  required
                  min={1}
                  value={postDeprAmount}
                  onChange={(e) => setPostDeprAmount(e.target.value ? Number(e.target.value) : '')}
                  className="w-full p-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl font-mono font-bold text-amber-600"
                />
              </div>
              <div className="flex justify-end space-x-2 pt-2">
                <button type="button" onClick={() => setPostDeprAsset(null)} className="px-4 py-2 bg-slate-100 dark:bg-slate-800 rounded-xl font-bold cursor-pointer">
                  Cancel
                </button>
                <button type="submit" disabled={isSubmitting} className="px-5 py-2 bg-emerald-700 hover:bg-emerald-800 text-white font-extrabold rounded-xl cursor-pointer disabled:opacity-50">
                  {isSubmitting ? 'Posting...' : 'Post Depreciation Entry'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {scheduleModalAsset && (
        <div className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 max-w-2xl w-full border border-slate-200 dark:border-slate-800 shadow-2xl relative text-xs space-y-4 my-8">
            <button onClick={() => setScheduleModalAsset(null)} className="absolute top-4 right-4 p-1 text-slate-400 hover:text-slate-600 rounded-lg cursor-pointer">
              <X className="w-5 h-5" />
            </button>

            <div className="flex items-center space-x-3 border-b border-slate-100 dark:border-slate-800 pb-3">
              <div className="p-2.5 bg-emerald-500/10 text-emerald-600 rounded-2xl">
                <FileSpreadsheet className="w-6 h-6" />
              </div>
              <div>
                <h3 className="text-base font-extrabold text-slate-900 dark:text-slate-100">
                  Depreciation Schedule: {scheduleModalAsset.name}
                </h3>
                <p className="text-slate-500 text-xs font-mono">
                  Tag: {scheduleModalAsset.assetTag} | Method: {scheduleModalAsset.depreciationMethod}
                </p>
              </div>
            </div>

            <div className="max-h-72 overflow-y-auto border border-slate-200 dark:border-slate-800 rounded-2xl">
              <table className="w-full text-left border-collapse">
                <thead className="sticky top-0 bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 font-extrabold border-b border-slate-200 dark:border-slate-700">
                  <tr>
                    <th className="p-2.5">Year #</th>
                    <th className="p-2.5 text-right">Start Book Value</th>
                    <th className="p-2.5 text-right">Depreciation Expense</th>
                    <th className="p-2.5 text-right">Accumulated Depr.</th>
                    <th className="p-2.5 text-right">Ending Book Value</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 dark:divide-slate-800 font-mono">
                  {(() => {
                    const rows = [];
                    const startYear = new Date(scheduleModalAsset.purchaseDate).getFullYear();
                    const depreciableBase = Math.max(0, scheduleModalAsset.initialCost - scheduleModalAsset.salvageValue);
                    const annualDep = depreciableBase / Math.max(1, scheduleModalAsset.usefulLifeYears);
                    let currentStartVal = scheduleModalAsset.initialCost;
                    let accum = 0;

                    for (let i = 1; i <= scheduleModalAsset.usefulLifeYears; i++) {
                      const exp = Math.min(annualDep, currentStartVal - scheduleModalAsset.salvageValue);
                      accum += exp;
                      const endVal = currentStartVal - exp;
                      rows.push(
                        <tr key={i} className="hover:bg-slate-50 dark:hover:bg-slate-800/50">
                          <td className="p-2.5 font-bold">Year {i} ({startYear + i - 1})</td>
                          <td className="p-2.5 text-right">KES {Math.round(currentStartVal).toLocaleString()}</td>
                          <td className="p-2.5 text-right font-bold text-amber-600">KES {Math.round(exp).toLocaleString()}</td>
                          <td className="p-2.5 text-right text-slate-500">KES {Math.round(accum).toLocaleString()}</td>
                          <td className="p-2.5 text-right font-bold text-emerald-700 dark:text-emerald-300">
                            KES {Math.round(endVal).toLocaleString()}
                          </td>
                        </tr>
                      );
                      currentStartVal = endVal;
                    }
                    return rows;
                  })()}
                </tbody>
              </table>
            </div>

            <div className="flex items-center justify-end pt-2 border-t border-slate-100 dark:border-slate-800">
              <button onClick={() => setScheduleModalAsset(null)} className="px-5 py-2 bg-slate-900 dark:bg-slate-800 text-white rounded-xl font-bold cursor-pointer">
                Close Schedule
              </button>
            </div>
          </div>
        </div>
      )}

      {deletingAsset && (
        <div className="fixed inset-0 z-50 bg-slate-950/75 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 max-w-md w-full border border-rose-300 dark:border-rose-800 shadow-2xl relative text-xs space-y-4">
            <h3 className="text-base font-extrabold text-rose-700 dark:text-rose-400">
              Confirm Fixed Asset Deletion
            </h3>
            <p className="text-slate-600 dark:text-slate-300 leading-relaxed">
              Remove <strong>{deletingAsset.name}</strong> (<span className="font-mono">{deletingAsset.assetTag}</span>) from the VATC fixed asset register? Historical GL postings remain preserved for audit integrity.
            </p>
            <div className="flex justify-end space-x-2 pt-2">
              <button
                type="button"
                onClick={() => setDeletingAsset(null)}
                className="px-4 py-2 bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 rounded-xl font-bold cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={isSubmitting}
                onClick={handleDeleteAsset}
                className="px-4 py-2 bg-rose-600 hover:bg-rose-700 text-white rounded-xl font-extrabold cursor-pointer disabled:opacity-50"
              >
                {isSubmitting ? 'Deleting...' : 'Delete Asset'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
