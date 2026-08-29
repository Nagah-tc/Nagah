import re

content = """import React, { useState, useEffect } from 'react';
import { useCenter } from '../context/CenterContext';
import { api } from '../services/api';
import { 
  Users, BookOpen, Monitor, Shield, Globe, Wifi, 
  Sparkles, DollarSign, Activity, AlertTriangle, RefreshCw,
  TrendingUp, Calendar, Layers, MapPin
} from 'lucide-react';
import { Trainee, Course, Group } from '../types';

interface DashboardViewProps {
  onNavigate: (view: string) => void;
}

export const DashboardView: React.FC<DashboardViewProps> = ({ onNavigate }) => {
  const { activeBranchId, branches, refreshKey, settings, showToast, refreshAll } = useCenter();
  const [trainees, setTrainees] = useState<Trainee[]>([]);
  const [courses, setCourses] = useState<Course[]>([]);
  const [groups, setGroups] = useState<Group[]>([]);
  const [financeSummary, setFinanceSummary] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    fetchData();
  }, [activeBranchId, refreshKey]);

  const fetchData = async () => {
    try {
      setIsLoading(true);
      const [trRes, crRes, grRes, fnRes] = await Promise.all([
        api.getTrainees(activeBranchId !== 'all' ? { branchId: activeBranchId } : {}),
        api.getCourses(),
        api.getGroups(),
        api.getFinanceSummary(activeBranchId !== 'all' ? { branchId: activeBranchId } : {})
      ]);
      setTrainees(trRes || []);
      setCourses(crRes || []);
      setGroups(grRes || []);
      setFinanceSummary(fnRes || null);
    } catch (err) {
      console.error('Failed to load dashboard data', err);
    } finally {
      setIsLoading(false);
    }
  };

  const activeBranch = branches.find(b => b.id === activeBranchId);
  const today = new Date().toLocaleDateString('ar-EG', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' });

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-96">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-amber-500"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6 dir-rtl text-slate-100 font-sans pb-10">
      
      {/* Header section */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 bg-slate-900/60 p-6 rounded-2xl border border-slate-800">
        <div>
          <h1 className="text-2xl font-black text-white flex items-center gap-2">
            مرحباً بك في لوحة القيادة <Sparkles className="w-6 h-6 text-amber-400" />
          </h1>
          <p className="text-sm text-slate-400 mt-1">
            {activeBranch ? `فرع: ${activeBranch.name}` : 'جميع الفروع (المركز الرئيسي)'} - {today}
          </p>
        </div>
        <div className="flex items-center gap-3">
          <button onClick={() => fetchData()} className="p-2 bg-slate-800 rounded-lg hover:bg-slate-700 text-slate-300 transition-colors">
            <RefreshCw className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* Main Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-gradient-to-br from-emerald-900/40 to-slate-900/40 p-5 rounded-2xl border border-emerald-500/20 shadow-lg relative overflow-hidden group">
          <div className="flex justify-between items-start">
            <div>
              <p className="text-xs font-bold text-emerald-400 mb-1">إجمالي الإيرادات</p>
              <h3 className="text-2xl font-black font-mono">{(financeSummary?.totalRevenue || 0).toLocaleString()} <span className="text-sm font-sans font-normal text-slate-400">ج.م</span></h3>
            </div>
            <div className="p-2.5 bg-emerald-500/20 rounded-xl text-emerald-400">
              <TrendingUp className="w-6 h-6" />
            </div>
          </div>
          <div className="absolute bottom-0 left-0 h-1 bg-emerald-500/20 w-full">
            <div className="h-full bg-emerald-500 w-[70%]"></div>
          </div>
        </div>

        <div className="bg-gradient-to-br from-rose-900/40 to-slate-900/40 p-5 rounded-2xl border border-rose-500/20 shadow-lg relative overflow-hidden group">
          <div className="flex justify-between items-start">
            <div>
              <p className="text-xs font-bold text-rose-400 mb-1">إجمالي المصروفات</p>
              <h3 className="text-2xl font-black font-mono">{(financeSummary?.totalExpenses || 0).toLocaleString()} <span className="text-sm font-sans font-normal text-slate-400">ج.م</span></h3>
            </div>
            <div className="p-2.5 bg-rose-500/20 rounded-xl text-rose-400">
              <DollarSign className="w-6 h-6" />
            </div>
          </div>
          <div className="absolute bottom-0 left-0 h-1 bg-rose-500/20 w-full">
            <div className="h-full bg-rose-500 w-[30%]"></div>
          </div>
        </div>

        <div className="bg-gradient-to-br from-blue-900/40 to-slate-900/40 p-5 rounded-2xl border border-blue-500/20 shadow-lg relative overflow-hidden group">
          <div className="flex justify-between items-start">
            <div>
              <p className="text-xs font-bold text-blue-400 mb-1">إجمالي المتدربين</p>
              <h3 className="text-2xl font-black font-mono">{trainees.length}</h3>
            </div>
            <div className="p-2.5 bg-blue-500/20 rounded-xl text-blue-400">
              <Users className="w-6 h-6" />
            </div>
          </div>
        </div>

        <div className="bg-gradient-to-br from-purple-900/40 to-slate-900/40 p-5 rounded-2xl border border-purple-500/20 shadow-lg relative overflow-hidden group">
          <div className="flex justify-between items-start">
            <div>
              <p className="text-xs font-bold text-purple-400 mb-1">المجموعات والكورسات</p>
              <h3 className="text-2xl font-black font-mono">{groups.length} <span className="text-sm font-sans font-normal text-slate-400">مجموعة</span></h3>
            </div>
            <div className="p-2.5 bg-purple-500/20 rounded-xl text-purple-400">
              <Layers className="w-6 h-6" />
            </div>
          </div>
        </div>
      </div>

      {/* Central Identity Module - As Requested */}
      <div className="mt-6 bg-slate-900/80 rounded-2xl border border-amber-500/30 p-8 shadow-[0_0_40px_rgba(245,158,11,0.05)] relative overflow-hidden">
        {/* Animated Background Gradients */}
        <div className="absolute top-0 right-0 w-96 h-96 bg-amber-500/5 rounded-full blur-3xl pointer-events-none"></div>
        <div className="absolute bottom-0 left-0 w-96 h-96 bg-blue-500/5 rounded-full blur-3xl pointer-events-none"></div>
        
        <div className="text-center mb-8 relative z-10">
          <h2 className="text-xl font-black text-amber-400 mb-2">النظام المترابط المتكامل (Global Sync)</h2>
          <p className="text-sm text-slate-400 max-w-2xl mx-auto">
            قم بتحديث شعار المركز من هنا، وسيتم تطبيقه بشكل لحظي على جميع الأنظمة الفرعية، الفواتير، التقارير، وشاشات المدربين والطلاب.
          </p>
        </div>

        <div className="flex flex-col items-center justify-center relative min-h-[350px]">
          {/* Orbital rings */}
          <div className="absolute inset-0 m-auto w-[280px] h-[280px] rounded-full border border-slate-700/50 border-dashed animate-[spin_60s_linear_infinite]"></div>
          <div className="absolute inset-0 m-auto w-[180px] h-[180px] rounded-full border border-slate-600/40 border-dashed animate-[spin_40s_linear_infinite_reverse]"></div>

          {/* Central Logo Box */}
          <div className="relative z-10 w-48 h-48 rounded-full bg-white p-3 shadow-[0_0_30px_rgba(245,158,11,0.2)] border-4 border-amber-500/50 flex items-center justify-center overflow-hidden group">
            <label className="absolute inset-0 bg-slate-900/80 hidden group-hover:flex flex-col items-center justify-center cursor-pointer transition-all z-20">
               <input type="file" className="hidden" accept="image/*" onChange={async (e) => {
                  const file = e.target.files?.[0];
                  if (!file) return;
                  const reader = new FileReader();
                  reader.onloadend = async () => {
                     try {
                        const base64 = reader.result as string;
                        await api.updateSettings({ logoUrl: base64 });
                        showToast('تم تحديث الشعار بنجاح في كافة الأنظمة', 'success');
                        refreshAll();
                     } catch (err) {
                        showToast('فشل تحديث الشعار', 'error');
                     }
                  };
                  reader.readAsDataURL(file);
               }} />
               <RefreshCw className="w-8 h-8 text-white mb-2" />
               <span className="text-xs font-bold text-white">تغيير الشعار</span>
            </label>
            <img src={settings?.logoUrl || '/logo.svg'} alt="Center Logo" className="w-full h-full object-contain" />
          </div>

          {/* Orbit Nodes */}
          <div className="absolute z-10" style={{ transform: 'translate(-140px, -70px)' }}>
             <div className="w-10 h-10 rounded-full bg-slate-900 border border-blue-500/50 text-blue-400 flex items-center justify-center shadow-lg shadow-blue-500/20" title="أجهزة المعامل">
               <Monitor className="w-4 h-4" />
             </div>
          </div>
          <div className="absolute z-10" style={{ transform: 'translate(0px, -140px)' }}>
             <div className="w-10 h-10 rounded-full bg-slate-900 border border-purple-500/50 text-purple-400 flex items-center justify-center shadow-lg shadow-purple-500/20" title="منصة الطلاب">
               <Users className="w-4 h-4" />
             </div>
          </div>
          <div className="absolute z-10" style={{ transform: 'translate(140px, -70px)' }}>
             <div className="w-10 h-10 rounded-full bg-slate-900 border border-emerald-500/50 text-emerald-400 flex items-center justify-center shadow-lg shadow-emerald-500/20" title="نظام الحضور">
               <Calendar className="w-4 h-4" />
             </div>
          </div>
          <div className="absolute z-10" style={{ transform: 'translate(120px, 90px)' }}>
             <div className="w-10 h-10 rounded-full bg-slate-900 border border-amber-500/50 text-amber-400 flex items-center justify-center shadow-lg shadow-amber-500/20" title="التقارير والفواتير">
               <DollarSign className="w-4 h-4" />
             </div>
          </div>
          <div className="absolute z-10" style={{ transform: 'translate(-120px, 90px)' }}>
             <div className="w-10 h-10 rounded-full bg-slate-900 border border-rose-500/50 text-rose-400 flex items-center justify-center shadow-lg shadow-rose-500/20" title="جدار الأمان">
               <Shield className="w-4 h-4" />
             </div>
          </div>
        </div>
      </div>

    </div>
  );
};
"""

with open('src/views/DashboardView.tsx', 'w', encoding='utf-8') as f:
    f.write(content)
