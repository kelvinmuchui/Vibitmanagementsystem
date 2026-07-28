import React, { useState } from 'react';
import {
  Calculator,
  Plus,
  Trash2,
  Edit3,
  Search,
  Download,
  Calendar,
  Building2,
  TrendingDown,
  Layers,
  X,
  CheckCircle2,
  Sliders,
  Eye,
  FileSpreadsheet,
  AlertTriangle,
  RefreshCw,
  Info
} from 'lucide-react';

export interface AssetRecord {
  id: string;
  assetTag: string;
  name: string;
  category: 'Processing Machinery' | 'Agricultural Infrastructure' | 'Vehicles & Tractors' | 'Laboratory Equipment' | 'IT & Electronics' | 'Furniture & Fixtures' | 'Buildings & Facilities';
  department: string;
  purchaseDate: string;
  initialCost: number;
  salvageValue: number;
  usefulLifeYears: number;
  depreciationMethod: 'Straight-Line' | 'Declining Balance (150%)' | 'Declining Balance (200%)';
  notes?: string;
}

const INITIAL_ASSETS: AssetRecord[] = [
  {
    id: 'ast-001',
    assetTag: 'VBIT-EQ-2021-01',
    name: 'Wet Mill Eco-Pulper & Drying Beds',
    category: 'Processing Machinery',
    department: 'Coffee Milling & Processing',
    purchaseDate: '2021-01-15',
    initialCost: 12000000,
    salvageValue: 2000000,
    usefulLifeYears: 10,
    depreciationMethod: 'Straight-Line',
    notes: 'Heavy duty eco-pulper used for practical trainee milling & commercial processing.'
  },
  {
    id: 'ast-002',
    assetTag: 'VBIT-AG-2022-04',
    name: 'Agribusiness Smart Greenhouse & Irrigation',
    category: 'Agricultural Infrastructure',
    department: 'Agronomy & Crop Science',
    purchaseDate: '2022-03-10',
    initialCost: 8500000,
    salvageValue: 500000,
    usefulLifeYears: 8,
    depreciationMethod: 'Straight-Line',
    notes: 'Automated drip irrigation and temperature-controlled seedling propagation unit.'
  },
  {
    id: 'ast-003',
    assetTag: 'VBIT-VH-2020-09',
    name: '4WD Field Demonstration Bus & Tractors',
    category: 'Vehicles & Tractors',
    department: 'Campus Logistics & Field Operations',
    purchaseDate: '2020-08-01',
    initialCost: 14500000,
    salvageValue: 2500000,
    usefulLifeYears: 6,
    depreciationMethod: 'Straight-Line',
    notes: 'Primary transport for student farm visits and heavy field tillage.'
  },
  {
    id: 'ast-004',
    assetTag: 'VBIT-LAB-2023-02',
    name: 'Cupping & Quality Control Sensory Lab Equipment',
    category: 'Laboratory Equipment',
    department: 'Quality Assurance & Tasting',
    purchaseDate: '2023-05-20',
    initialCost: 6000000,
    salvageValue: 600000,
    usefulLifeYears: 5,
    depreciationMethod: 'Straight-Line',
    notes: 'Precision roasters, moisture meters, sensory tables and spectrophotometer.'
  },
  {
    id: 'ast-005',
    assetTag: 'VBIT-IT-2023-11',
    name: 'Campus Fiber Network & LMS Server Rack',
    category: 'IT & Electronics',
    department: 'IT Infrastructure & Digital Learning',
    purchaseDate: '2023-11-01',
    initialCost: 4200000,
    salvageValue: 200000,
    usefulLifeYears: 4,
    depreciationMethod: 'Straight-Line',
    notes: 'Core enterprise switch, high-density Wi-Fi APs and student portal servers.'
  },
  {
    id: 'ast-006',
    assetTag: 'VBIT-FN-2022-08',
    name: 'Lecture Hall & Trainee Hostel Furniture',
    category: 'Furniture & Fixtures',
    department: 'Administration & Hospitality',
    purchaseDate: '2022-09-15',
    initialCost: 3800000,
    salvageValue: 300000,
    usefulLifeYears: 7,
    depreciationMethod: 'Straight-Line',
    notes: 'Ergonomic trainee desks, hostel beds, and dining hall seating.'
  }
];

export const AssetDepreciationCalculator: React.FC = () => {
  const [assets, setAssets] = useState<AssetRecord[]>(INITIAL_ASSETS);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [asOfDate, setAsOfDate] = useState<string>('2026-07-31');

  // Modal State for Add/Edit Asset
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingAssetId, setEditingAssetId] = useState<string | null>(null);

  // Form Fields
  const [formTag, setFormTag] = useState('');
  const [formName, setFormName] = useState('');
  const [formCategory, setFormCategory] = useState<AssetRecord['category']>('Processing Machinery');
  const [formDept, setFormDept] = useState('');
  const [formDate, setFormDate] = useState('2024-01-01');
  const [formCost, setFormCost] = useState<number | ''>(500000);
  const [formSalvage, setFormSalvage] = useState<number | ''>(50000);
  const [formLife, setFormLife] = useState<number | ''>(5);
  const [formMethod, setFormMethod] = useState<AssetRecord['depreciationMethod']>('Straight-Line');
  const [formNotes, setFormNotes] = useState('');

  // Schedule View Modal State
  const [scheduleModalAsset, setScheduleModalAsset] = useState<AssetRecord | null>(null);

  // Helper calculations for an asset straight-line
  const calculateDepreciation = (asset: AssetRecord, targetDateStr: string) => {
    const purchase = new Date(asset.purchaseDate);
    const target = new Date(targetDateStr);

    // Calculate elapsed time in years
    const diffTime = Math.max(0, target.getTime() - purchase.getTime());
    const elapsedDays = diffTime / (1000 * 60 * 60 * 24);
    const elapsedYears = elapsedDays / 365.25;

    const depreciableBase = Math.max(0, asset.initialCost - asset.salvageValue);
    const annualDepreciation = asset.usefulLifeYears > 0 ? depreciableBase / asset.usefulLifeYears : 0;
    const monthlyDepreciation = annualDepreciation / 12;

    let accumulatedDepreciation = 0;

    if (asset.depreciationMethod === 'Straight-Line') {
      accumulatedDepreciation = Math.min(depreciableBase, annualDepreciation * elapsedYears);
    } else if (asset.depreciationMethod === 'Declining Balance (150%)') {
      const rate = (1 / asset.usefulLifeYears) * 1.5;
      let bookVal = asset.initialCost;
      const fullYears = Math.floor(elapsedYears);
      for (let y = 0; y < fullYears; y++) {
        const dep = Math.min(bookVal - asset.salvageValue, bookVal * rate);
        bookVal -= dep;
      }
      const partialYr = elapsedYears - fullYears;
      if (partialYr > 0 && bookVal > asset.salvageValue) {
        const dep = Math.min(bookVal - asset.salvageValue, bookVal * rate * partialYr);
        bookVal -= dep;
      }
      accumulatedDepreciation = asset.initialCost - bookVal;
    } else {
      // 200% Double Declining
      const rate = (1 / asset.usefulLifeYears) * 2.0;
      let bookVal = asset.initialCost;
      const fullYears = Math.floor(elapsedYears);
      for (let y = 0; y < fullYears; y++) {
        const dep = Math.min(bookVal - asset.salvageValue, bookVal * rate);
        bookVal -= dep;
      }
      const partialYr = elapsedYears - fullYears;
      if (partialYr > 0 && bookVal > asset.salvageValue) {
        const dep = Math.min(bookVal - asset.salvageValue, bookVal * rate * partialYr);
        bookVal -= dep;
      }
      accumulatedDepreciation = asset.initialCost - bookVal;
    }

    const netBookValue = Math.max(asset.salvageValue, asset.initialCost - accumulatedDepreciation);
    const isFullyDepreciated = netBookValue <= asset.salvageValue;

    return {
      annualDepreciation,
      monthlyDepreciation,
      elapsedYears,
      accumulatedDepreciation,
      netBookValue,
      isFullyDepreciated
    };
  };

  // Filter Assets
  const filteredAssets = assets.filter(ast => {
    const matchesSearch =
      ast.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      ast.assetTag.toLowerCase().includes(searchQuery.toLowerCase()) ||
      ast.department.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCat = selectedCategory === 'all' || ast.category === selectedCategory;
    return matchesSearch && matchesCat;
  });

  // Calculate Aggregates
  const totalCost = filteredAssets.reduce((acc, a) => acc + a.initialCost, 0);
  const totalAccumulated = filteredAssets.reduce((acc, a) => acc + calculateDepreciation(a, asOfDate).accumulatedDepreciation, 0);
  const totalNetBookValue = filteredAssets.reduce((acc, a) => acc + calculateDepreciation(a, asOfDate).netBookValue, 0);
  const totalAnnualExpense = filteredAssets.reduce((acc, a) => acc + calculateDepreciation(a, asOfDate).annualDepreciation, 0);

  // Open Add Modal
  const handleOpenAdd = () => {
    setEditingAssetId(null);
    setFormTag(`VBIT-AST-${new Date().getFullYear()}-${Math.floor(10 + Math.random() * 90)}`);
    setFormName('');
    setFormCategory('Processing Machinery');
    setFormDept('Agronomy & Processing');
    setFormDate(new Date().toISOString().split('T')[0]);
    setFormCost(1000000);
    setFormSalvage(100000);
    setFormLife(5);
    setFormMethod('Straight-Line');
    setFormNotes('');
    setIsModalOpen(true);
  };

  // Open Edit Modal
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

  // Save Asset
  const handleSaveAsset = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formName || !formCost || !formLife) return;

    if (editingAssetId) {
      setAssets(
        assets.map(a =>
          a.id === editingAssetId
            ? {
                ...a,
                assetTag: formTag,
                name: formName,
                category: formCategory,
                department: formDept,
                purchaseDate: formDate,
                initialCost: Number(formCost),
                salvageValue: Number(formSalvage) || 0,
                usefulLifeYears: Number(formLife),
                depreciationMethod: formMethod,
                notes: formNotes
              }
            : a
        )
      );
    } else {
      const newAsset: AssetRecord = {
        id: `ast-${Date.now()}`,
        assetTag: formTag,
        name: formName,
        category: formCategory,
        department: formDept,
        purchaseDate: formDate,
        initialCost: Number(formCost),
        salvageValue: Number(formSalvage) || 0,
        usefulLifeYears: Number(formLife),
        depreciationMethod: formMethod,
        notes: formNotes
      };
      setAssets([newAsset, ...assets]);
    }

    setIsModalOpen(false);
  };

  // Delete Asset
  const handleDeleteAsset = (id: string, name: string) => {
    if (confirm(`Are you sure you want to remove asset "${name}" from the institutional register?`)) {
      setAssets(assets.filter(a => a.id !== id));
    }
  };

  // Download Asset Register CSV
  const handleExportCSV = () => {
    const headers = ['Asset Tag', 'Asset Name', 'Category', 'Department', 'Purchase Date', 'Cost (KES)', 'Salvage (KES)', 'Life (Yrs)', 'Accum Depr (KES)', 'Net Book Value (KES)'];
    const rows = filteredAssets.map(a => {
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
        Math.round(dep.accumulatedDepreciation),
        Math.round(dep.netBookValue)
      ];
    });

    const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows.map(e => e.join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `VBIT_Asset_Depreciation_Register_${asOfDate}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="space-y-6">
      {/* Top Banner & Date Selector */}
      <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 border border-slate-200 dark:border-slate-800 shadow-xl space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <div className="flex items-center space-x-2 text-amber-600 dark:text-amber-400 font-extrabold text-xs uppercase tracking-wider">
              <Calculator className="w-4 h-4" />
              <span>Institutional Fixed Asset & Balance Sheet Module</span>
            </div>
            <h2 className="text-xl font-extrabold text-slate-900 dark:text-slate-100 mt-0.5">
              Asset Straight-Line Depreciation Calculator
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400 mt-0.5">
              Automatically calculate straight-line depreciation, net book values, and annual expense schedules for TVETA & IFRS balance sheet accuracy.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="flex items-center space-x-2 bg-slate-50 dark:bg-slate-800 p-2 rounded-2xl border border-slate-200 dark:border-slate-700 text-xs">
              <Calendar className="w-4 h-4 text-amber-500 shrink-0" />
              <span className="font-bold text-slate-700 dark:text-slate-300">Valuation As Of:</span>
              <input
                type="date"
                value={asOfDate}
                onChange={e => setAsOfDate(e.target.value)}
                className="bg-white dark:bg-slate-900 border border-slate-300 dark:border-slate-600 rounded-xl px-2.5 py-1 font-mono font-bold text-slate-900 dark:text-slate-100"
              />
            </div>

            <button
              onClick={handleExportCSV}
              className="px-3.5 py-2 bg-slate-100 dark:bg-slate-800 hover:bg-slate-200 dark:hover:bg-slate-700 text-slate-800 dark:text-slate-200 font-bold text-xs rounded-xl flex items-center space-x-1.5 transition-all cursor-pointer border border-slate-200 dark:border-slate-700"
            >
              <Download className="w-4 h-4 text-emerald-600" />
              <span>Export CSV</span>
            </button>

            <button
              onClick={handleOpenAdd}
              className="px-4 py-2 bg-emerald-700 hover:bg-emerald-800 text-white font-extrabold text-xs rounded-xl shadow-md flex items-center space-x-2 transition-all cursor-pointer"
            >
              <Plus className="w-4 h-4 text-amber-300" />
              <span>Add New Asset</span>
            </button>
          </div>
        </div>

        {/* Aggregate Financial Metrics */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 pt-2">
          {/* Card 1: Total Cost */}
          <div className="p-4 rounded-2xl bg-slate-50 dark:bg-slate-800/60 border border-slate-200 dark:border-slate-800 space-y-1">
            <div className="flex items-center justify-between text-slate-500 dark:text-slate-400 font-bold text-[11px] uppercase tracking-wider">
              <span>Total Historical Cost</span>
              <Building2 className="w-4 h-4 text-blue-500" />
            </div>
            <div className="text-xl font-extrabold font-mono text-slate-900 dark:text-slate-100">
              KES {totalCost.toLocaleString()}
            </div>
            <div className="text-[10px] text-slate-500 font-medium">
              {filteredAssets.length} Registered Institutional Assets
            </div>
          </div>

          {/* Card 2: Accumulated Depreciation */}
          <div className="p-4 rounded-2xl bg-amber-500/10 border border-amber-500/30 space-y-1">
            <div className="flex items-center justify-between text-amber-700 dark:text-amber-400 font-bold text-[11px] uppercase tracking-wider">
              <span>Accumulated Depreciation</span>
              <TrendingDown className="w-4 h-4 text-amber-600" />
            </div>
            <div className="text-xl font-extrabold font-mono text-amber-600 dark:text-amber-400">
              KES {Math.round(totalAccumulated).toLocaleString()}
            </div>
            <div className="text-[10px] text-amber-700/80 dark:text-amber-400/80 font-medium">
              Total value written off to date
            </div>
          </div>

          {/* Card 3: Net Book Value */}
          <div className="p-4 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 space-y-1">
            <div className="flex items-center justify-between text-emerald-800 dark:text-emerald-300 font-bold text-[11px] uppercase tracking-wider">
              <span>Net Book Value (NBV)</span>
              <CheckCircle2 className="w-4 h-4 text-emerald-600" />
            </div>
            <div className="text-xl font-extrabold font-mono text-emerald-800 dark:text-emerald-300">
              KES {Math.round(totalNetBookValue).toLocaleString()}
            </div>
            <div className="text-[10px] text-emerald-700 dark:text-emerald-400 font-medium">
              Reflected on Balance Sheet PPE
            </div>
          </div>

          {/* Card 4: Annual Expense */}
          <div className="p-4 rounded-2xl bg-indigo-500/10 border border-indigo-500/30 space-y-1">
            <div className="flex items-center justify-between text-indigo-700 dark:text-indigo-400 font-bold text-[11px] uppercase tracking-wider">
              <span>Annual Depreciation Expense</span>
              <Calculator className="w-4 h-4 text-indigo-500" />
            </div>
            <div className="text-xl font-extrabold font-mono text-indigo-700 dark:text-indigo-300">
              KES {Math.round(totalAnnualExpense).toLocaleString()} / yr
            </div>
            <div className="text-[10px] text-indigo-600/80 dark:text-indigo-400/80 font-medium">
              Debited in P&L Operating Expenses
            </div>
          </div>
        </div>
      </div>

      {/* Search & Category Filter Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white dark:bg-slate-900 p-4 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm text-xs">
        <div className="relative flex-1">
          <Search className="w-4 h-4 absolute left-3 top-3 text-slate-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
            placeholder="Search assets by tag, name, or department..."
            className="w-full pl-9 pr-3 py-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-slate-100 font-medium"
          />
        </div>

        <div className="flex items-center space-x-2">
          <span className="font-bold text-slate-500 shrink-0">Category:</span>
          <select
            value={selectedCategory}
            onChange={e => setSelectedCategory(e.target.value)}
            className="p-2 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl font-bold text-slate-900 dark:text-slate-100"
          >
            <option value="all">All Categories ({assets.length})</option>
            <option value="Processing Machinery">Processing Machinery</option>
            <option value="Agricultural Infrastructure">Agricultural Infrastructure</option>
            <option value="Vehicles & Tractors">Vehicles & Tractors</option>
            <option value="Laboratory Equipment">Laboratory Equipment</option>
            <option value="IT & Electronics">IT & Electronics</option>
            <option value="Furniture & Fixtures">Furniture & Fixtures</option>
            <option value="Buildings & Facilities">Buildings & Facilities</option>
          </select>
        </div>
      </div>

      {/* Main Asset Table */}
      <div className="bg-white dark:bg-slate-900 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-xl overflow-hidden text-xs">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-100 dark:bg-slate-800/80 text-slate-700 dark:text-slate-300 font-extrabold border-b border-slate-200 dark:border-slate-700">
                <th className="p-3.5">Asset Tag & Name</th>
                <th className="p-3.5">Category & Dept</th>
                <th className="p-3.5">Purchase Date</th>
                <th className="p-3.5 text-right">Initial Cost</th>
                <th className="p-3.5 text-right">Salvage Value</th>
                <th className="p-3.5 text-center">Life (Yrs)</th>
                <th className="p-3.5 text-right">Annual Depr.</th>
                <th className="p-3.5 text-right">Accum. Depr.</th>
                <th className="p-3.5 text-right">Net Book Value</th>
                <th className="p-3.5 text-center">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800 font-medium text-slate-800 dark:text-slate-200">
              {filteredAssets.length === 0 ? (
                <tr>
                  <td colSpan={10} className="p-8 text-center text-slate-400 font-bold">
                    No institutional assets match your filter criteria.
                  </td>
                </tr>
              ) : (
                filteredAssets.map(ast => {
                  const dep = calculateDepreciation(ast, asOfDate);
                  return (
                    <tr key={ast.id} className="hover:bg-slate-50 dark:hover:bg-slate-800/50 transition-colors">
                      <td className="p-3.5">
                        <div className="font-extrabold text-slate-900 dark:text-slate-100">{ast.name}</div>
                        <div className="font-mono text-[10px] text-amber-600 dark:text-amber-400 font-bold">{ast.assetTag}</div>
                      </td>

                      <td className="p-3.5">
                        <div className="font-bold text-slate-800 dark:text-slate-200">{ast.category}</div>
                        <div className="text-[10px] text-slate-500">{ast.department}</div>
                      </td>

                      <td className="p-3.5 font-mono text-slate-600 dark:text-slate-400">
                        {ast.purchaseDate}
                      </td>

                      <td className="p-3.5 text-right font-mono font-bold text-slate-900 dark:text-slate-100">
                        KES {ast.initialCost.toLocaleString()}
                      </td>

                      <td className="p-3.5 text-right font-mono text-slate-500">
                        KES {ast.salvageValue.toLocaleString()}
                      </td>

                      <td className="p-3.5 text-center font-mono font-bold">
                        <span className="px-2 py-0.5 bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 rounded-md">
                          {ast.usefulLifeYears} yrs
                        </span>
                      </td>

                      <td className="p-3.5 text-right font-mono font-bold text-indigo-600 dark:text-indigo-400">
                        KES {Math.round(dep.annualDepreciation).toLocaleString()}
                      </td>

                      <td className="p-3.5 text-right font-mono font-bold text-amber-600 dark:text-amber-400">
                        KES {Math.round(dep.accumulatedDepreciation).toLocaleString()}
                      </td>

                      <td className="p-3.5 text-right">
                        <div className="font-mono font-extrabold text-emerald-700 dark:text-emerald-400 text-sm">
                          KES {Math.round(dep.netBookValue).toLocaleString()}
                        </div>
                        {dep.isFullyDepreciated && (
                          <span className="text-[9px] font-bold text-red-500 block">Fully Depreciated</span>
                        )}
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
                          <button
                            onClick={() => handleOpenEdit(ast)}
                            title="Edit Asset Details"
                            className="p-1.5 bg-amber-50 dark:bg-amber-950/60 text-amber-600 dark:text-amber-400 hover:bg-amber-100 rounded-lg cursor-pointer"
                          >
                            <Edit3 className="w-3.5 h-3.5" />
                          </button>
                          <button
                            onClick={() => handleDeleteAsset(ast.id, ast.name)}
                            title="Delete Asset"
                            className="p-1.5 bg-red-50 dark:bg-red-950/60 text-red-600 dark:text-red-400 hover:bg-red-100 rounded-lg cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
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

      {/* Add / Edit Asset Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 max-w-lg w-full border border-slate-200 dark:border-slate-800 shadow-2xl relative text-xs space-y-4 my-8">
            <button
              onClick={() => setIsModalOpen(false)}
              className="absolute top-4 right-4 p-1 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 rounded-lg cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="flex items-center space-x-2 border-b border-slate-100 dark:border-slate-800 pb-3">
              <Calculator className="w-5 h-5 text-amber-500" />
              <h3 className="text-base font-extrabold text-slate-900 dark:text-slate-100">
                {editingAssetId ? 'Edit Fixed Asset Record' : 'Register New Institutional Fixed Asset'}
              </h3>
            </div>

            <form onSubmit={handleSaveAsset} className="space-y-3">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-600 dark:text-slate-400 font-bold mb-1">Asset Tag Number *</label>
                  <input
                    type="text"
                    required
                    value={formTag}
                    onChange={e => setFormTag(e.target.value)}
                    className="w-full p-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl font-mono text-slate-900 dark:text-slate-100 font-bold"
                  />
                </div>

                <div>
                  <label className="block text-slate-600 dark:text-slate-400 font-bold mb-1">Asset Name / Description *</label>
                  <input
                    type="text"
                    required
                    value={formName}
                    onChange={e => setFormName(e.target.value)}
                    placeholder="e.g. Eco-Pulper Wet Mill Machine"
                    className="w-full p-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl font-bold text-slate-900 dark:text-slate-100"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-600 dark:text-slate-400 font-bold mb-1">Asset Category *</label>
                  <select
                    value={formCategory}
                    onChange={e => setFormCategory(e.target.value as any)}
                    className="w-full p-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl font-bold text-slate-900 dark:text-slate-100"
                  >
                    <option value="Processing Machinery">Processing Machinery</option>
                    <option value="Agricultural Infrastructure">Agricultural Infrastructure</option>
                    <option value="Vehicles & Tractors">Vehicles & Tractors</option>
                    <option value="Laboratory Equipment">Laboratory Equipment</option>
                    <option value="IT & Electronics">IT & Electronics</option>
                    <option value="Furniture & Fixtures">Furniture & Fixtures</option>
                    <option value="Buildings & Facilities">Buildings & Facilities</option>
                  </select>
                </div>

                <div>
                  <label className="block text-slate-600 dark:text-slate-400 font-bold mb-1">Department / Location</label>
                  <input
                    type="text"
                    value={formDept}
                    onChange={e => setFormDept(e.target.value)}
                    placeholder="e.g. Agronomy & Milling"
                    className="w-full p-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl font-bold text-slate-900 dark:text-slate-100"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-slate-600 dark:text-slate-400 font-bold mb-1">Purchase Date *</label>
                  <input
                    type="date"
                    required
                    value={formDate}
                    onChange={e => setFormDate(e.target.value)}
                    className="w-full p-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl font-mono text-slate-900 dark:text-slate-100"
                  />
                </div>

                <div>
                  <label className="block text-slate-600 dark:text-slate-400 font-bold mb-1">Initial Cost (KES) *</label>
                  <input
                    type="number"
                    required
                    min={1}
                    value={formCost}
                    onChange={e => setFormCost(e.target.value ? Number(e.target.value) : '')}
                    className="w-full p-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl font-mono text-amber-600 font-extrabold"
                  />
                </div>

                <div>
                  <label className="block text-slate-600 dark:text-slate-400 font-bold mb-1">Salvage Value (KES)</label>
                  <input
                    type="number"
                    min={0}
                    value={formSalvage}
                    onChange={e => setFormSalvage(e.target.value ? Number(e.target.value) : '')}
                    className="w-full p-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl font-mono text-slate-900 dark:text-slate-100 font-bold"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-600 dark:text-slate-400 font-bold mb-1">Useful Life (Years) *</label>
                  <input
                    type="number"
                    required
                    min={1}
                    max={50}
                    value={formLife}
                    onChange={e => setFormLife(e.target.value ? Number(e.target.value) : '')}
                    className="w-full p-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl font-mono font-bold text-slate-900 dark:text-slate-100"
                  />
                </div>

                <div>
                  <label className="block text-slate-600 dark:text-slate-400 font-bold mb-1">Depreciation Method</label>
                  <select
                    value={formMethod}
                    onChange={e => setFormMethod(e.target.value as any)}
                    className="w-full p-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl font-bold text-slate-900 dark:text-slate-100"
                  >
                    <option value="Straight-Line">Straight-Line Method (IFRS Standard)</option>
                    <option value="Declining Balance (150%)">Declining Balance (150%)</option>
                    <option value="Declining Balance (200%)">Double Declining Balance (200%)</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-slate-600 dark:text-slate-400 font-bold mb-1">Asset Notes / Context</label>
                <textarea
                  rows={2}
                  value={formNotes}
                  onChange={e => setFormNotes(e.target.value)}
                  placeholder="Warranty terms, maintenance schedule, physical location..."
                  className="w-full p-2.5 bg-slate-50 dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl text-slate-900 dark:text-slate-100 font-medium"
                />
              </div>

              <div className="flex items-center justify-end space-x-2 pt-3 border-t border-slate-100 dark:border-slate-800">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 font-bold rounded-xl cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-emerald-700 hover:bg-emerald-800 text-white font-extrabold rounded-xl shadow-md cursor-pointer flex items-center space-x-1.5"
                >
                  <CheckCircle2 className="w-4 h-4 text-amber-300" />
                  <span>{editingAssetId ? 'Update Asset Record' : 'Save Asset Record'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Depreciation Schedule Modal / Drawer */}
      {scheduleModalAsset && (
        <div className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white dark:bg-slate-900 rounded-3xl p-6 max-w-2xl w-full border border-slate-200 dark:border-slate-800 shadow-2xl relative text-xs space-y-4 my-8">
            <button
              onClick={() => setScheduleModalAsset(null)}
              className="absolute top-4 right-4 p-1 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 rounded-lg cursor-pointer"
            >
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

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 bg-slate-50 dark:bg-slate-800/60 p-3 rounded-2xl text-xs">
              <div>
                <span className="text-slate-500 font-bold block">Purchase Cost</span>
                <span className="font-mono font-bold text-slate-900 dark:text-slate-100">
                  KES {scheduleModalAsset.initialCost.toLocaleString()}
                </span>
              </div>
              <div>
                <span className="text-slate-500 font-bold block">Salvage Value</span>
                <span className="font-mono font-bold text-slate-900 dark:text-slate-100">
                  KES {scheduleModalAsset.salvageValue.toLocaleString()}
                </span>
              </div>
              <div>
                <span className="text-slate-500 font-bold block">Useful Life</span>
                <span className="font-mono font-bold text-slate-900 dark:text-slate-100">
                  {scheduleModalAsset.usefulLifeYears} Years
                </span>
              </div>
              <div>
                <span className="text-slate-500 font-bold block">Annual Depr.</span>
                <span className="font-mono font-bold text-emerald-600 dark:text-emerald-400">
                  KES {Math.round((scheduleModalAsset.initialCost - scheduleModalAsset.salvageValue) / scheduleModalAsset.usefulLifeYears).toLocaleString()}
                </span>
              </div>
            </div>

            {/* Projected Yearly Depreciation Table */}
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
                    const depreciableBase = scheduleModalAsset.initialCost - scheduleModalAsset.salvageValue;
                    const annualDep = depreciableBase / scheduleModalAsset.usefulLifeYears;

                    let currentStartVal = scheduleModalAsset.initialCost;
                    let accum = 0;

                    for (let i = 1; i <= scheduleModalAsset.usefulLifeYears; i++) {
                      const exp = Math.min(annualDep, currentStartVal - scheduleModalAsset.salvageValue);
                      accum += exp;
                      const endVal = currentStartVal - exp;

                      rows.push(
                        <tr key={i} className="hover:bg-slate-50 dark:hover:bg-slate-800/50">
                          <td className="p-2.5 font-bold text-slate-900 dark:text-slate-100">
                            Year {i} ({startYear + i - 1})
                          </td>
                          <td className="p-2.5 text-right text-slate-700 dark:text-slate-300">
                            KES {Math.round(currentStartVal).toLocaleString()}
                          </td>
                          <td className="p-2.5 text-right font-bold text-amber-600 dark:text-amber-400">
                            KES {Math.round(exp).toLocaleString()}
                          </td>
                          <td className="p-2.5 text-right text-slate-600 dark:text-slate-400">
                            KES {Math.round(accum).toLocaleString()}
                          </td>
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
              <button
                onClick={() => setScheduleModalAsset(null)}
                className="px-5 py-2 bg-slate-900 dark:bg-slate-800 text-white rounded-xl font-bold cursor-pointer"
              >
                Close Schedule
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
