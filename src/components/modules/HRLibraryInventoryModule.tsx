import React, { useState } from 'react';
import { useApp } from '../../context/AppContext';
import { ExportButtons } from '../common/ExportButtons';
import { Users, BookOpen, Home, Box, CheckCircle2, ShieldCheck, Clock, Plus } from 'lucide-react';

export const HRLibraryInventoryModule: React.FC = () => {
  const { staffMembers, libraryBooks, hostelRooms, inventoryItems } = useApp();
  const [activeTab, setActiveTab] = useState<'hr' | 'library' | 'hostels' | 'inventory'>('hr');

  return (
    <div className="space-y-6">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white dark:bg-slate-900 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-2xs">
        <div>
          <div className="flex items-center space-x-2 text-emerald-700 dark:text-emerald-400 font-bold text-xs uppercase tracking-wider">
            <Box className="w-4 h-4" />
            <span>Institutional Operations Suite</span>
          </div>
          <h2 className="text-xl font-extrabold text-slate-900 dark:text-slate-100 tracking-tight mt-0.5">
            HR, Library Catalog, Hostels & Lab Inventory
          </h2>
        </div>

        <div className="flex items-center space-x-2">
          {[
            { id: 'hr', label: 'Staff HR', icon: Users },
            { id: 'library', label: 'Library Catalog', icon: BookOpen },
            { id: 'hostels', label: 'Hostel Rooms', icon: Home },
            { id: 'inventory', label: 'Lab & Equipment', icon: Box }
          ].map(t => {
            const Icon = t.icon;
            const isActive = activeTab === t.id;
            return (
              <button
                key={t.id}
                onClick={() => setActiveTab(t.id as any)}
                className={`flex items-center space-x-1.5 px-3 py-2 rounded-xl text-xs font-bold transition-all ${
                  isActive
                    ? 'bg-emerald-800 text-white shadow-2xs'
                    : 'bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300 hover:bg-slate-200'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                <span>{t.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* HR Staff Tab */}
      {activeTab === 'hr' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">
              Academic & Operational Staff Directory ({staffMembers.length})
            </h3>
            <ExportButtons title="VBIT_Staff_HR" data={staffMembers} />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {staffMembers.map(stf => (
              <div key={stf.id} className="bg-white dark:bg-slate-900 rounded-2xl p-5 border border-slate-200 dark:border-slate-800 shadow-2xs flex items-start space-x-4">
                <img
                  src={stf.avatarUrl}
                  alt={stf.fullName}
                  className="w-14 h-14 rounded-2xl object-cover border-2 border-emerald-700 shrink-0"
                />
                <div className="flex-1 min-w-0 space-y-1">
                  <div className="flex items-center justify-between">
                    <h4 className="text-sm font-extrabold text-slate-900 dark:text-slate-100">{stf.fullName}</h4>
                    <span className="px-2 py-0.5 text-[10px] font-bold bg-emerald-100 text-emerald-900 rounded-full">
                      {stf.status}
                    </span>
                  </div>
                  <div className="text-xs text-amber-800 dark:text-amber-400 font-semibold">{stf.designation}</div>
                  <div className="text-[11px] text-slate-400">{stf.department} • {stf.email}</div>
                  <div className="text-[10px] text-slate-500 pt-1">Phone: {stf.phone} | Emp ID: {stf.employeeNo}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Library Catalog Tab */}
      {activeTab === 'library' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">
              Agribusiness & Coffee Library Catalog ({libraryBooks.length})
            </h3>
            <ExportButtons title="VBIT_Library_Catalog" data={libraryBooks} />
          </div>

          <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 overflow-hidden shadow-2xs">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 dark:bg-slate-800/80 border-b border-slate-200 dark:border-slate-800 text-slate-500 uppercase font-semibold">
                <tr>
                  <th className="p-3.5">ISBN</th>
                  <th className="p-3.5">Book Title</th>
                  <th className="p-3.5">Author</th>
                  <th className="p-3.5">Category</th>
                  <th className="p-3.5 text-right">Available Copies</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-slate-700 dark:text-slate-300">
                {libraryBooks.map(b => (
                  <tr key={b.id} className="hover:bg-slate-50/80 dark:hover:bg-slate-800/40">
                    <td className="p-3.5 font-mono font-bold text-emerald-800 dark:text-emerald-400">{b.isbn}</td>
                    <td className="p-3.5 font-bold text-slate-900 dark:text-slate-100">{b.title}</td>
                    <td className="p-3.5">{b.author}</td>
                    <td className="p-3.5 font-semibold text-slate-600">{b.category}</td>
                    <td className="p-3.5 text-right font-extrabold text-emerald-600">
                      {b.availableCopies} / {b.copiesCount}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Hostels Tab */}
      {activeTab === 'hostels' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">
              Student Hostel Blocks & Room Allocation
            </h3>
            <ExportButtons title="VBIT_Hostels" data={hostelRooms} />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {hostelRooms.map(rm => (
              <div key={rm.id} className="bg-white dark:bg-slate-900 rounded-2xl p-5 border border-slate-200 dark:border-slate-800 shadow-2xs space-y-2">
                <div className="flex items-center justify-between">
                  <h4 className="text-sm font-extrabold text-slate-900 dark:text-slate-100">{rm.blockName} - Room {rm.roomNumber}</h4>
                  <span className="px-2 py-0.5 text-[10px] font-bold bg-amber-100 text-amber-900 rounded-md">
                    KES {rm.feePerSemester.toLocaleString()}/sem
                  </span>
                </div>
                <div className="text-xs text-slate-500">Gender: <b>{rm.genderTarget}</b></div>
                <div className="text-xs font-bold text-emerald-700">
                  Occupancy: {rm.occupiedCount} / {rm.capacity} beds occupied
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Inventory & Lab Tab */}
      {activeTab === 'inventory' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500">
              Wet Mill, Roasting & Agribusiness Lab Equipment Assets
            </h3>
            <ExportButtons title="VBIT_Lab_Inventory" data={inventoryItems} />
          </div>

          <div className="bg-white dark:bg-slate-900 rounded-2xl border border-slate-200 dark:border-slate-800 overflow-hidden shadow-2xs">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 dark:bg-slate-800/80 border-b border-slate-200 dark:border-slate-800 text-slate-500 uppercase font-semibold">
                <tr>
                  <th className="p-3.5">Asset Tag</th>
                  <th className="p-3.5">Equipment Name</th>
                  <th className="p-3.5">Category</th>
                  <th className="p-3.5">Quantity</th>
                  <th className="p-3.5">Condition</th>
                  <th className="p-3.5 text-right">Location</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-slate-700 dark:text-slate-300">
                {inventoryItems.map(inv => (
                  <tr key={inv.id} className="hover:bg-slate-50/80 dark:hover:bg-slate-800/40">
                    <td className="p-3.5 font-mono font-bold text-amber-800 dark:text-amber-400">{inv.itemCode}</td>
                    <td className="p-3.5 font-bold text-slate-900 dark:text-slate-100">{inv.itemName}</td>
                    <td className="p-3.5">{inv.category}</td>
                    <td className="p-3.5 font-extrabold">{inv.quantity}</td>
                    <td className="p-3.5">
                      <span className="px-2 py-0.5 text-[10px] font-bold bg-emerald-100 text-emerald-900 rounded-full">
                        {inv.condition}
                      </span>
                    </td>
                    <td className="p-3.5 text-right font-semibold text-slate-500">{inv.location}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};
