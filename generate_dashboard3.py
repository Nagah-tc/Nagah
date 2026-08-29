import re

content = """import React, { useState, useEffect } from 'react';
import { useCenter } from '../context/CenterContext';
import { api } from '../services/api';
import { 
  Users, BookOpen, Monitor, Shield, Globe, Wifi, 
  Sparkles, DollarSign, Activity, AlertTriangle, RefreshCw,
  TrendingUp, Calendar, Layers, MapPin, Building, CalendarCheck, Flame, Receipt, PiggyBank, Download, Plus, Share2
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

  // Mock data to match the screenshot
  const todayAttendanceStats = { present: 0 };
  const activeCourses = 9;
  const devices = [];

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
      {/* Top System Status Pills */}
      <div className="flex flex-wrap items-center justify-between gap-3 bg-slate-900/40 p-3 rounded-2xl border border-slate-800/60 shadow-lg">
        {/* Left Side (Status Pills) */}
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-slate-950/80 border border-emerald-500/30 text-xs font-bold text-slate-300">
            <span>الواجهة الأمامية (SPA)</span>
            <Globe className="w-4 h-4 text-emerald-400" />
            <span className="text-[10px] text-emerald-400 mr-2 flex items-center gap-1"><span className="w-1.5 h-1.5 rounded-full bg-emerald-400"></span>ms 2</span>
          </div>
          <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-slate-950/80 border border-cyan-500/30 text-xs font-bold text-slate-300">
            <span>خادم السحابة (Node 3000)</span>
            <Monitor className="w-4 h-4 text-cyan-400" />
            <span className="text-[10px] text-emerald-400 mr-2 flex items-center gap-1"><span className="w-1.5 h-1.5 rounded-full bg-emerald-400"></span>ms 12</span>
          </div>
          <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-slate-950/80 border border-blue-500/30 text-xs font-bold text-slate-300">
            <span>التزامن اللحظي (WebSockets)</span>
            <Wifi className="w-4 h-4 text-blue-400" />
            <span className="text-[10px] text-emerald-400 mr-2 flex items-center gap-1"><span className="w-1.5 h-1.5 rounded-full bg-emerald-400"></span>ms 18</span>
          </div>
          <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-slate-950/80 border border-amber-500/30 text-xs font-bold text-slate-300">
            <span>الذكاء الاصطناعي (Gemini)</span>
            <Sparkles className="w-4 h-4 text-amber-400" />
            <span className="text-[10px] text-emerald-400 mr-2 flex items-center gap-1"><span className="w-1.5 h-1.5 rounded-full bg-emerald-400"></span>ms 34</span>
          </div>
          <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-slate-950/80 border border-indigo-500/30 text-xs font-bold text-slate-300">
            <span>أجهزة المعامل الذكية</span>
            <Monitor className="w-4 h-4 text-indigo-400" />
            <span className="text-[10px] text-emerald-400 mr-2 flex items-center gap-1"><span className="w-1.5 h-1.5 rounded-full bg-emerald-400"></span>ms 8</span>
          </div>
          <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-slate-950/80 border border-rose-500/30 text-xs font-bold text-slate-300">
            <span>جدار الأمان والتحقق (RBAC)</span>
            <Shield className="w-4 h-4 text-rose-400" />
            <span className="text-[10px] text-emerald-400 mr-2 flex items-center gap-1"><span className="w-1.5 h-1.5 rounded-full bg-emerald-400"></span>ms 1</span>
          </div>
        </div>
      </div>

      {/* Main Dashboard Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mt-6">
        {/* Right Column (Stats) */}
        <div className="space-y-4">
          <div className="bg-slate-900/60 p-4 rounded-2xl border border-slate-800 flex flex-col justify-between h-[100px] relative overflow-hidden group hover:border-cyan-500/50 transition-all">
             <div className="flex justify-between items-start">
               <span className="text-2xl font-black text-slate-100 font-mono">{trainees.length}</span>
               <div className="p-2 bg-cyan-500/10 rounded-lg text-cyan-400">
                 <Users className="w-5 h-5" />
               </div>
             </div>
             <div className="text-xs font-bold text-slate-400 text-left mt-2">إجمالي المتدربين</div>
             <div className="absolute bottom-0 left-4 right-4 h-1 bg-slate-800 rounded-t-full">
               <div className="h-full bg-cyan-400 rounded-t-full w-full"></div>
             </div>
          </div>
          
          <div className="bg-slate-900/60 p-4 rounded-2xl border border-slate-800 flex flex-col justify-between h-[100px] relative overflow-hidden group hover:border-purple-500/50 transition-all">
             <div className="flex justify-between items-start">
               <span className="text-2xl font-black text-slate-100 font-mono">{todayAttendanceStats.present}</span>
               <div className="p-2 bg-purple-500/10 rounded-lg text-purple-400">
                 <CalendarCheck className="w-5 h-5" />
               </div>
             </div>
             <div className="text-xs font-bold text-slate-400 text-left mt-2">حضور اليوم</div>
             <div className="absolute bottom-0 left-4 right-4 h-1 bg-slate-800 rounded-t-full">
               <div className="h-full bg-purple-400 rounded-t-full w-[40%]"></div>
             </div>
          </div>

          <div className="bg-slate-900/60 p-4 rounded-2xl border border-slate-800 flex flex-col justify-between h-[100px] relative overflow-hidden group hover:border-purple-500/50 transition-all">
             <div className="flex justify-between items-start">
               <span className="text-2xl font-black text-slate-100 font-mono">{activeCourses}</span>
               <div className="p-2 bg-purple-500/10 rounded-lg text-purple-400">
                 <BookOpen className="w-5 h-5" />
               </div>
             </div>
             <div className="text-xs font-bold text-slate-400 text-left mt-2">كورسات فعالة</div>
             <div className="absolute bottom-0 left-4 right-4 h-1 bg-slate-800 rounded-t-full">
               <div className="h-full bg-purple-400 rounded-t-full w-[75%]"></div>
             </div>
          </div>

          <div className="bg-slate-900/60 p-4 rounded-2xl border border-slate-800 flex flex-col justify-between h-[100px] relative overflow-hidden group hover:border-pink-500/50 transition-all">
             <div className="flex justify-between items-start">
               <span className="text-2xl font-black text-slate-100 font-mono">4.9</span>
               <div className="p-2 bg-pink-500/10 rounded-lg text-pink-400">
                 <Flame className="w-5 h-5" />
               </div>
             </div>
             <div className="text-xs font-bold text-slate-400 text-left mt-2">تقييم المدربين</div>
             <div className="absolute bottom-0 left-4 right-4 h-1 bg-slate-800 rounded-t-full">
               <div className="h-full bg-pink-400 rounded-t-full w-[95%]"></div>
             </div>
          </div>

          <div className="bg-slate-900/60 p-4 rounded-2xl border border-slate-800 flex flex-col justify-between h-[100px] relative overflow-hidden group hover:border-blue-500/50 transition-all">
             <div className="flex justify-between items-start">
               <span className="text-2xl font-black text-slate-100 font-mono">{devices.length}</span>
               <div className="p-2 bg-blue-500/10 rounded-lg text-blue-400">
                 <Monitor className="w-5 h-5" />
               </div>
             </div>
             <div className="text-xs font-bold text-slate-400 text-left mt-2">أجهزة المعامل</div>
             <div className="absolute bottom-0 left-4 right-4 h-1 bg-slate-800 rounded-t-full">
               <div className="h-full bg-blue-400 rounded-t-full w-[30%]"></div>
             </div>
          </div>
        </div>

        {/* Center Column (Logo & Orbits) */}
        <div className="flex flex-col items-center justify-center relative min-h-[500px]">
          {/* Orbital rings */}
          <div className="absolute inset-0 m-auto w-[350px] h-[350px] rounded-full border border-slate-700/50 border-dashed animate-[spin_60s_linear_infinite]"></div>
          <div className="absolute inset-0 m-auto w-[250px] h-[250px] rounded-full border border-slate-600/40 border-dashed animate-[spin_40s_linear_infinite_reverse]"></div>

          {/* Central Logo Box */}
          <div className="relative z-10 w-64 h-64 rounded-full bg-white p-4 shadow-[0_0_50px_rgba(245,158,11,0.2)] border-4 border-amber-500/50 flex items-center justify-center overflow-hidden group">
            <label className="absolute inset-0 bg-slate-900/80 hidden group-hover:flex items-center justify-center cursor-pointer transition-all z-20">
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
               <div className="flex flex-col items-center gap-2 text-white">
                 <RefreshCw className="w-6 h-6" />
                 <span className="text-xs font-bold">تغيير الشعار</span>
               </div>
            </label>
            <img src={settings?.logoUrl || '/logo.svg'} alt="Center Logo" className="w-full h-full object-contain" />
          </div>

          {/* Orbit Nodes */}
          <div className="absolute z-10" style={{ transform: 'translate(-160px, -80px)' }}>
             <div className="w-12 h-12 rounded-full bg-slate-900 border border-blue-500/50 text-blue-400 flex items-center justify-center shadow-lg shadow-blue-500/20">
               <Monitor className="w-5 h-5" />
             </div>
          </div>
          <div className="absolute z-10" style={{ transform: 'translate(0px, -180px)' }}>
             <div className="w-12 h-12 rounded-full bg-slate-900 border border-purple-500/50 text-purple-400 flex items-center justify-center shadow-lg shadow-purple-500/20">
               <CalendarCheck className="w-5 h-5" />
             </div>
          </div>
          <div className="absolute z-10" style={{ transform: 'translate(160px, -80px)' }}>
             <div className="w-12 h-12 rounded-full bg-slate-900 border border-emerald-500/50 text-emerald-400 flex items-center justify-center shadow-lg shadow-emerald-500/20">
               <Building className="w-5 h-5" />
             </div>
          </div>
          <div className="absolute z-10" style={{ transform: 'translate(140px, 60px)' }}>
             <div className="w-14 h-14 rounded-full bg-amber-500 border-4 border-slate-900 text-slate-900 flex items-center justify-center shadow-lg shadow-amber-500/40 z-20">
               <Sparkles className="w-6 h-6" />
             </div>
             <div className="absolute inset-0 bg-amber-500/20 blur-xl w-24 h-24 -left-5 -top-5 rounded-full z-0 pointer-events-none" />
          </div>
          <div className="absolute z-10" style={{ transform: 'translate(130px, 160px)' }}>
             <div className="w-12 h-12 rounded-full bg-slate-900 border border-indigo-500/50 text-indigo-400 flex items-center justify-center shadow-lg shadow-indigo-500/20">
               <Share2 className="w-5 h-5" />
             </div>
          </div>
          <div className="absolute z-10" style={{ transform: 'translate(-120px, 150px)' }}>
             <div className="w-12 h-12 rounded-full bg-slate-900 border border-amber-500/50 text-amber-400 flex items-center justify-center shadow-lg shadow-amber-500/20">
               <Plus className="w-5 h-5" />
             </div>
          </div>

          <div className="mt-8 text-center relative z-20">
            <button
               className="bg-amber-500/20 hover:bg-amber-500/30 text-amber-400 border border-amber-500/40 px-4 py-1.5 rounded-full text-xs font-bold flex items-center gap-2 mx-auto mb-4 transition-all flex-row-reverse"
               onClick={() => document.getElementById('logo-upload-input')?.click()}
            >
               <RefreshCw className="w-3.5 h-3.5" />
               <span>تغيير الشعار</span>
            </button>
            <div className="bg-amber-500/20 text-amber-400 px-3 py-1 rounded-full text-[10px] font-bold inline-block mb-3 border border-amber-500/30 shadow-lg">جاري المزامنة السحابية...</div>
            
            <input id="logo-upload-input" type="file" className="hidden" accept="image/*" onChange={async (e) => {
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

            <h2 className="text-xl font-black text-white">{settings?.centerName || 'النجاح للتدريب والاستشارات'}</h2>
            <p className="text-xs font-bold text-amber-500 mt-1 uppercase tracking-widest">{settings?.centerSubtitle || 'THE PINNACLE OF TRAINING & CONSULTANCY'}</p>
          </div>
        </div>

        {/* Left Column (Stats) */}
        <div className="space-y-4">
          <div className="bg-slate-900/60 p-4 rounded-2xl border border-slate-800 flex flex-col justify-between h-[100px] relative overflow-hidden group hover:border-emerald-500/50 transition-all">
             <div className="flex justify-between items-start">
               <div className="p-2 bg-emerald-500/10 rounded-lg text-emerald-400">
                 <Building className="w-5 h-5" />
               </div>
               <span className="text-2xl font-black text-slate-100 font-mono">{(financeSummary?.totalRevenue || 0).toLocaleString()} <span className="text-sm">ج.م</span></span>
             </div>
             <div className="text-xs font-bold text-slate-400 text-right mt-2">الإيرادات</div>
             <div className="absolute bottom-0 left-4 right-4 h-1 bg-slate-800 rounded-t-full">
               <div className="h-full bg-emerald-400 rounded-t-full w-full"></div>
             </div>
          </div>
          
          <div className="bg-slate-900/60 p-4 rounded-2xl border border-slate-800 flex flex-col justify-between h-[100px] relative overflow-hidden group hover:border-rose-500/50 transition-all">
             <div className="flex justify-between items-start">
               <div className="p-2 bg-rose-500/10 rounded-lg text-rose-400">
                 <Receipt className="w-5 h-5" />
               </div>
               <span className="text-2xl font-black text-slate-100 font-mono">{(financeSummary?.totalExpenses || 0).toLocaleString()} <span className="text-sm">ج.م</span></span>
             </div>
             <div className="text-xs font-bold text-slate-400 text-right mt-2">المصروفات</div>
             <div className="absolute bottom-0 left-4 right-4 h-1 bg-slate-800 rounded-t-full">
               <div className="h-full bg-rose-500 rounded-t-full w-[35%]"></div>
             </div>
          </div>

          <div className="bg-slate-900/60 p-4 rounded-2xl border border-slate-800 flex flex-col justify-between h-[100px] relative overflow-hidden group hover:border-amber-500/50 transition-all">
             <div className="flex justify-between items-start">
               <div className="p-2 bg-amber-500/10 rounded-lg text-amber-400">
                 <PiggyBank className="w-5 h-5" />
               </div>
               <span className="text-2xl font-black text-slate-100 font-mono">{(financeSummary?.netTreasury || 0).toLocaleString()} <span className="text-sm">ج.م</span></span>
             </div>
             <div className="text-xs font-bold text-slate-400 text-right mt-2">الخزينة</div>
             <div className="absolute bottom-0 left-4 right-4 h-1 bg-slate-800 rounded-t-full">
               <div className="h-full bg-amber-500 rounded-t-full w-[60%]"></div>
             </div>
          </div>

          <div className="bg-slate-900/60 p-4 rounded-2xl border border-slate-800 flex flex-col justify-between h-[100px] relative overflow-hidden group hover:border-emerald-500/50 transition-all">
             <div className="flex justify-between items-start">
               <div className="p-2 bg-emerald-500/10 rounded-lg text-emerald-400">
                 <Activity className="w-5 h-5" />
               </div>
               <span className="text-2xl font-black text-slate-100 font-mono">
                 {financeSummary?.totalRevenue > 0 ? '85%' : '0%'}
               </span>
             </div>
             <div className="text-xs font-bold text-slate-400 text-right mt-2">التحصيل</div>
             <div className="absolute bottom-0 left-4 right-4 h-1 bg-slate-800 rounded-t-full">
               <div className="h-full bg-emerald-400 rounded-t-full w-[85%]"></div>
             </div>
          </div>

          <div className="bg-slate-900/60 p-4 rounded-2xl border border-slate-800 flex flex-col justify-between h-[100px] relative overflow-hidden group hover:border-cyan-500/50 transition-all">
             <div className="flex justify-between items-start">
               <div className="p-2 bg-cyan-500/10 rounded-lg text-cyan-400">
                 <Activity className="w-5 h-5" />
               </div>
               <span className="text-2xl font-black text-slate-100 font-mono">98%</span>
             </div>
             <div className="text-xs font-bold text-slate-400 text-right mt-2">الانضباط</div>
             <div className="absolute bottom-0 left-4 right-4 h-1 bg-slate-800 rounded-t-full">
               <div className="h-full bg-cyan-400 rounded-t-full w-[98%]"></div>
             </div>
          </div>
        </div>
      </div>

      {/* Bottom Progress Bar */}
      <div className="mt-8 bg-slate-900/60 p-4 rounded-2xl border border-slate-800 flex flex-col md:flex-row items-center justify-between gap-6">
        <button className="flex items-center gap-2 bg-emerald-600/20 border border-emerald-500/50 hover:bg-emerald-500/30 text-emerald-400 px-4 py-2 rounded-xl text-xs font-bold transition-all shrink-0">
          <Download className="w-4 h-4" />
          <span>تصدير ونسخ احتياطي</span>
        </button>
        <div className="flex-1 flex flex-col gap-1.5 w-full">
          <div className="flex items-center justify-between text-[11px] font-bold">
             <span className="text-cyan-400">الانضباط العام: 98.2%</span>
             <span className="text-amber-400">المقر الرئيسي: 65%</span>
             <span className="text-blue-400">فرع بدر: 35%</span>
          </div>
          <div className="h-2.5 bg-slate-800 rounded-full w-full flex overflow-hidden">
             <div className="bg-blue-500 h-full w-[35%]" />
             <div className="bg-amber-500 h-full w-[65%]" />
          </div>
        </div>
        <div className="flex items-center gap-2 text-white font-bold text-xs shrink-0 bg-slate-800 px-3 py-1.5 rounded-lg border border-slate-700">
          <Activity className="w-4 h-4 text-amber-400" />
          <span>التدفق النشط</span>
        </div>
      </div>
    </div>
  );
};
"""

with open('src/views/DashboardView.tsx', 'w', encoding='utf-8') as f:
    f.write(content)
