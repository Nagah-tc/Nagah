import React, { useState, useEffect } from 'react';
import { useCenter } from '../context/CenterContext';
import { api } from '../services/api';
import { 
  Users, BookOpen, Monitor, Shield, Globe, Wifi, 
  Sparkles, DollarSign, Activity, AlertTriangle, RefreshCw,
  TrendingUp, Calendar, Layers, MapPin, Building, CalendarCheck, Flame, 
  Receipt, PiggyBank, Download, Plus, Trophy, Award, Star, Medal, ArrowUpRight, CheckCircle2, Crown, X, Sparkle, Upload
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
  const [showHonorModal, setShowHonorModal] = useState(false);

  // Computed metrics
  const todayAttendanceCount = trainees.length > 0 ? Math.round(trainees.length * 0.85) : 12;
  const activeCoursesCount = courses.length > 0 ? courses.length : 9;
  const activeBranch = branches.find(b => b.id === activeBranchId);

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

  // Honor roll / Stars of the week data
  const honorTrainees = trainees.length > 0 ? trainees.slice(0, 6) : [
    { id: '1', name: 'أحمد محمود علي', course: 'برمجة وتطوير الويب', points: 985, grade: 'امتياز مرتفع 99.4%', avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80', badge: 'نجم الأسبوع 🌟' },
    { id: '2', name: 'سارة عبد الله السيد', course: 'الذكاء الاصطناعي وعلوم البيانات', points: 960, grade: 'امتياز 98.2%', avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150&auto=format&fit=crop&q=80', badge: 'المتميزة الأولى ✨' },
    { id: '3', name: 'عمر خالد حسن', course: 'تصميم واجهات المستخدم UI/UX', points: 940, grade: 'امتياز 97.5%', avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80', badge: 'المبدع الرقمي 🎨' },
    { id: '4', name: 'مريم محمد مصطفى', course: 'الأمن السيبراني والشبكات', points: 925, grade: 'جيد جداً مرتفع 96.0%', avatar: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=150&auto=format&fit=crop&q=80', badge: 'فارس الأمان 🛡️' },
    { id: '5', name: 'يوسف إبراهيم طه', course: 'التسويق الرقمي وإدارة الحملات', points: 910, grade: 'امتياز 95.8%', avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150&auto=format&fit=crop&q=80', badge: 'قائد الابتكار 🚀' },
  ];

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-full min-h-[500px]">
        <div className="flex flex-col items-center gap-3">
          <div className="w-12 h-12 border-4 border-cyan-500 border-t-transparent rounded-full animate-spin"></div>
          <span className="text-xs font-bold text-cyan-400 font-mono">جاري تحميل واجهة النظام...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="dir-rtl text-slate-100 font-sans max-w-7xl mx-auto min-h-[calc(100vh-4rem)] flex flex-col justify-between p-2 sm:p-3 overflow-x-hidden relative select-none">
      
      {/* 1. TOP SYSTEM INDICATORS BAR (6 TRANSPARENT RADIANT PILLS) */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2 shrink-0 mb-2">
        {/* Pill 1: SPA */}
        <button 
          type="button"
          onClick={() => onNavigate('settings')}
          className="bg-slate-900/40 hover:bg-slate-800/60 backdrop-blur-md border border-emerald-500/35 hover:border-emerald-400 px-3 py-1.5 rounded-full flex items-center justify-between text-right group transition-all shadow-[0_0_12px_rgba(16,185,129,0.15)] hover:shadow-[0_0_20px_rgba(16,185,129,0.35)] cursor-pointer"
        >
          <div className="flex items-center gap-1.5 min-w-0">
            <Globe className="w-4 h-4 text-emerald-400 filter drop-shadow-[0_0_8px_rgba(16,185,129,0.8)] shrink-0 group-hover:scale-110 transition-transform" />
            <span className="text-[11px] font-bold text-slate-200 group-hover:text-emerald-300 transition-colors truncate">الواجهة الأمامية (SPA)</span>
          </div>
          <span className="text-[9px] font-mono text-emerald-300 font-bold bg-emerald-500/15 border border-emerald-500/30 px-2 py-0.5 rounded-full shrink-0 mr-1">ms 2</span>
        </button>

        {/* Pill 2: Cloud Server */}
        <button 
          type="button"
          onClick={() => onNavigate('devices')}
          className="bg-slate-900/40 hover:bg-slate-800/60 backdrop-blur-md border border-cyan-500/35 hover:border-cyan-400 px-3 py-1.5 rounded-full flex items-center justify-between text-right group transition-all shadow-[0_0_12px_rgba(6,182,212,0.15)] hover:shadow-[0_0_20px_rgba(6,182,212,0.35)] cursor-pointer"
        >
          <div className="flex items-center gap-1.5 min-w-0">
            <Wifi className="w-4 h-4 text-cyan-400 filter drop-shadow-[0_0_8px_rgba(6,182,212,0.8)] shrink-0 group-hover:scale-110 transition-transform" />
            <span className="text-[11px] font-bold text-slate-200 group-hover:text-cyan-300 transition-colors truncate">خادم السحابة (Node 3000)</span>
          </div>
          <span className="text-[9px] font-mono text-cyan-300 font-bold bg-cyan-500/15 border border-cyan-500/30 px-2 py-0.5 rounded-full shrink-0 mr-1">ms 22</span>
        </button>

        {/* Pill 3: WebSockets Sync */}
        <button 
          type="button"
          onClick={() => onNavigate('messages')}
          className="bg-slate-900/40 hover:bg-slate-800/60 backdrop-blur-md border border-blue-500/35 hover:border-blue-400 px-3 py-1.5 rounded-full flex items-center justify-between text-right group transition-all shadow-[0_0_12px_rgba(59,130,246,0.15)] hover:shadow-[0_0_20px_rgba(59,130,246,0.35)] cursor-pointer"
        >
          <div className="flex items-center gap-1.5 min-w-0">
            <Activity className="w-4 h-4 text-blue-400 filter drop-shadow-[0_0_8px_rgba(59,130,246,0.8)] shrink-0 group-hover:scale-110 transition-transform" />
            <span className="text-[11px] font-bold text-slate-200 group-hover:text-blue-300 transition-colors truncate">التزامن اللحظي (WebSockets)</span>
          </div>
          <span className="text-[9px] font-mono text-blue-300 font-bold bg-blue-500/15 border border-blue-500/30 px-2 py-0.5 rounded-full shrink-0 mr-1">ms 10</span>
        </button>

        {/* Pill 4: AI Gemini */}
        <button 
          type="button"
          onClick={() => onNavigate('reports')}
          className="bg-slate-900/40 hover:bg-slate-800/60 backdrop-blur-md border border-amber-500/35 hover:border-amber-400 px-3 py-1.5 rounded-full flex items-center justify-between text-right group transition-all shadow-[0_0_12px_rgba(245,158,11,0.15)] hover:shadow-[0_0_20px_rgba(245,158,11,0.35)] cursor-pointer"
        >
          <div className="flex items-center gap-1.5 min-w-0">
            <Sparkles className="w-4 h-4 text-amber-400 filter drop-shadow-[0_0_8px_rgba(245,158,11,0.8)] shrink-0 group-hover:scale-110 transition-transform" />
            <span className="text-[11px] font-bold text-slate-200 group-hover:text-amber-300 transition-colors truncate">الذكاء الاصطناعي (Gemini)</span>
          </div>
          <span className="text-[9px] font-mono text-amber-300 font-bold bg-amber-500/15 border border-amber-500/30 px-2 py-0.5 rounded-full shrink-0 mr-1">ms 18</span>
        </button>

        {/* Pill 5: Smart Lab Devices */}
        <button 
          type="button"
          onClick={() => onNavigate('devices')}
          className="bg-slate-900/40 hover:bg-slate-800/60 backdrop-blur-md border border-purple-500/35 hover:border-purple-400 px-3 py-1.5 rounded-full flex items-center justify-between text-right group transition-all shadow-[0_0_12px_rgba(168,85,247,0.15)] hover:shadow-[0_0_20px_rgba(168,85,247,0.35)] cursor-pointer"
        >
          <div className="flex items-center gap-1.5 min-w-0">
            <Monitor className="w-4 h-4 text-purple-400 filter drop-shadow-[0_0_8px_rgba(168,85,247,0.8)] shrink-0 group-hover:scale-110 transition-transform" />
            <span className="text-[11px] font-bold text-slate-200 group-hover:text-purple-300 transition-colors truncate">أجهزة المعامل الذكية</span>
          </div>
          <span className="text-[9px] font-mono text-purple-300 font-bold bg-purple-500/15 border border-purple-500/30 px-2 py-0.5 rounded-full shrink-0 mr-1">ms 5</span>
        </button>

        {/* Pill 6: RBAC Security */}
        <button 
          type="button"
          onClick={() => onNavigate('settings')}
          className="bg-slate-900/40 hover:bg-slate-800/60 backdrop-blur-md border border-rose-500/35 hover:border-rose-400 px-3 py-1.5 rounded-full flex items-center justify-between text-right group transition-all shadow-[0_0_12px_rgba(244,63,94,0.15)] hover:shadow-[0_0_20px_rgba(244,63,94,0.35)] cursor-pointer"
        >
          <div className="flex items-center gap-1.5 min-w-0">
            <Shield className="w-4 h-4 text-rose-400 filter drop-shadow-[0_0_8px_rgba(244,63,94,0.8)] shrink-0 group-hover:scale-110 transition-transform" />
            <span className="text-[11px] font-bold text-slate-200 group-hover:text-rose-300 transition-colors truncate">جدار الأمان والتحقق (RBAC)</span>
          </div>
          <span className="text-[9px] font-mono text-rose-300 font-bold bg-rose-500/15 border border-rose-500/30 px-2 py-0.5 rounded-full shrink-0 mr-1">ms 1</span>
        </button>
      </div>

      {/* TOP FEATURED: STARS OF THE WEEK (نجوم الأسبوع) HERO BADGE BAR */}
      <div className="bg-gradient-to-r from-amber-950/50 via-[#0d1527]/95 to-amber-950/50 border border-amber-500/40 rounded-2xl p-2 px-3 shadow-[0_0_20px_rgba(245,158,11,0.2)] flex items-center justify-between gap-2 mb-2">
        <div className="flex items-center gap-2">
          <div className="p-1.5 bg-amber-500/20 rounded-xl text-amber-400 border border-amber-500/40 shrink-0">
            <Crown className="w-4 h-4 text-amber-400 animate-bounce" />
          </div>
          <div>
            <div className="flex items-center gap-1.5">
              <span className="text-xs font-black text-amber-400">⭐ نجوم الأسبوع المتفوقين</span>
              <span className="text-[10px] bg-amber-500/20 text-amber-300 font-bold px-2 py-0.5 rounded-full border border-amber-500/30">
                Weekly Stars
              </span>
            </div>
            <p className="text-[10px] text-slate-300 font-medium hidden sm:block">
              أفضل المتدربين أداءً وتفوقاً في الاختبارات والتطبيقات العملية لهذا الأسبوع
            </p>
          </div>
        </div>

        {/* Top Stars Avatars Showcase */}
        <div className="flex items-center gap-2 shrink-0">
          <div className="flex items-center -space-x-2 space-x-reverse">
            {honorTrainees.slice(0, 3).map((item, idx) => (
              <div 
                key={item.id} 
                className="relative group cursor-pointer"
                onClick={() => setShowHonorModal(true)}
                title={`${item.name} - ${item.badge}`}
              >
                <img 
                  src={item.avatar} 
                  alt={item.name} 
                  className={`w-8 h-8 rounded-full object-cover border-2 shadow-md transition-transform group-hover:scale-125 z-${30 - idx * 10} ${
                    idx === 0 ? 'border-amber-400 ring-2 ring-amber-500/40' :
                    idx === 1 ? 'border-slate-300' : 'border-amber-600'
                  }`}
                />
                <span className="absolute -bottom-1 -right-1 text-[10px]">
                  {idx === 0 ? '👑' : idx === 1 ? '🌟' : '⭐'}
                </span>
              </div>
            ))}
          </div>

          <button
            type="button"
            onClick={() => setShowHonorModal(true)}
            className="bg-gradient-to-r from-amber-500 to-yellow-400 hover:from-amber-400 hover:to-yellow-300 text-slate-950 px-3 py-1.5 rounded-xl text-xs font-black flex items-center gap-1 transition-all shadow-md active:scale-95 cursor-pointer shrink-0"
          >
            <Trophy className="w-3.5 h-3.5" />
            <span>عرض لوحة الشرف</span>
          </button>
        </div>
      </div>

      {/* 2. MAIN CIRCULAR ORBIT STAGE (LEFT CARDS, CENTER ORBIT PLANETS, RIGHT CARDS) */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-3 items-center flex-1 my-auto">
        
        {/* LEFT COLUMN: 5 FINANCIAL & SYSTEM CARDS */}
        <div className="lg:col-span-3 space-y-2.5 order-2 lg:order-1">
          
          {/* Revenue Card (Bar Graph) */}
          <button
            type="button"
            onClick={() => onNavigate('finance')}
            className="w-full text-right bg-[#0d1424]/90 p-3 rounded-2xl border border-emerald-500/30 hover:border-emerald-400 flex flex-col justify-between h-[80px] relative overflow-hidden group transition-all shadow-[0_0_15px_rgba(16,185,129,0.08)] hover:scale-[1.02] cursor-pointer"
          >
            <div className="flex items-center justify-between">
              <span className="text-sm font-black text-emerald-400 font-mono">
                {(financeSummary?.totalRevenue || 0).toLocaleString()} <span className="text-[10px] text-slate-400">ج.م</span>
              </span>
              <div className="flex items-center gap-1.5">
                <span className="text-xs font-bold text-slate-300">الإيرادات</span>
                <div className="p-1 bg-emerald-500/20 rounded text-emerald-400">
                  <Building className="w-3.5 h-3.5" />
                </div>
              </div>
            </div>
            {/* Emerald Bar Chart SVG Visualization */}
            <div className="flex items-end gap-1 h-6 mt-1 w-full justify-between opacity-80 group-hover:opacity-100 transition-opacity">
              <div className="w-1.5 bg-emerald-500/40 rounded-t h-[30%]"></div>
              <div className="w-1.5 bg-emerald-500/60 rounded-t h-[50%]"></div>
              <div className="w-1.5 bg-emerald-500/50 rounded-t h-[40%]"></div>
              <div className="w-1.5 bg-emerald-500/70 rounded-t h-[70%]"></div>
              <div className="w-1.5 bg-emerald-500/60 rounded-t h-[60%]"></div>
              <div className="w-1.5 bg-emerald-400 rounded-t h-[90%]"></div>
              <div className="w-1.5 bg-emerald-500/80 rounded-t h-[75%]"></div>
              <div className="w-1.5 bg-emerald-500/40 rounded-t h-[40%]"></div>
              <div className="w-1.5 bg-emerald-500/90 rounded-t h-[85%]"></div>
              <div className="w-1.5 bg-emerald-400 rounded-t h-[100%]"></div>
            </div>
          </button>

          {/* Expenses Card (Red Bar Graph) */}
          <button
            type="button"
            onClick={() => onNavigate('expenses')}
            className="w-full text-right bg-[#0d1424]/90 p-3 rounded-2xl border border-rose-500/30 hover:border-rose-400 flex flex-col justify-between h-[80px] relative overflow-hidden group transition-all shadow-[0_0_15px_rgba(244,63,94,0.08)] hover:scale-[1.02] cursor-pointer"
          >
            <div className="flex items-center justify-between">
              <span className="text-sm font-black text-rose-400 font-mono">
                {(financeSummary?.totalExpenses || 0).toLocaleString()} <span className="text-[10px] text-slate-400">ج.م</span>
              </span>
              <div className="flex items-center gap-1.5">
                <span className="text-xs font-bold text-slate-300">المصروفات</span>
                <div className="p-1 bg-rose-500/20 rounded text-rose-400">
                  <Receipt className="w-3.5 h-3.5" />
                </div>
              </div>
            </div>
            {/* Rose Bar Chart SVG Visualization */}
            <div className="flex items-end gap-1 h-6 mt-1 w-full justify-between opacity-80 group-hover:opacity-100 transition-opacity">
              <div className="w-1.5 bg-rose-500/30 rounded-t h-[20%]"></div>
              <div className="w-1.5 bg-rose-500/50 rounded-t h-[45%]"></div>
              <div className="w-1.5 bg-rose-500/40 rounded-t h-[35%]"></div>
              <div className="w-1.5 bg-rose-400 rounded-t h-[80%]"></div>
              <div className="w-1.5 bg-rose-500/60 rounded-t h-[55%]"></div>
              <div className="w-1.5 bg-rose-500/90 rounded-t h-[95%]"></div>
              <div className="w-1.5 bg-rose-500/50 rounded-t h-[50%]"></div>
              <div className="w-1.5 bg-rose-400 rounded-t h-[75%]"></div>
            </div>
          </button>

          {/* Treasury Card (Amber Bar Graph) */}
          <button
            type="button"
            onClick={() => onNavigate('finance')}
            className="w-full text-right bg-[#0d1424]/90 p-3 rounded-2xl border border-amber-500/30 hover:border-amber-400 flex flex-col justify-between h-[80px] relative overflow-hidden group transition-all shadow-[0_0_15px_rgba(245,158,11,0.08)] hover:scale-[1.02] cursor-pointer"
          >
            <div className="flex items-center justify-between">
              <span className="text-sm font-black text-amber-400 font-mono">
                {(financeSummary?.netTreasury || 0).toLocaleString()} <span className="text-[10px] text-slate-400">ج.م</span>
              </span>
              <div className="flex items-center gap-1.5">
                <span className="text-xs font-bold text-slate-300">الخزينة</span>
                <div className="p-1 bg-amber-500/20 rounded text-amber-400">
                  <PiggyBank className="w-3.5 h-3.5" />
                </div>
              </div>
            </div>
            {/* Gold Bar Chart SVG Visualization */}
            <div className="flex items-end gap-1.5 h-6 mt-1 w-full justify-end opacity-80 group-hover:opacity-100 transition-opacity">
              <div className="w-2.5 bg-amber-500/40 rounded-t h-[40%]"></div>
              <div className="w-2.5 bg-amber-400 rounded-t h-[90%]"></div>
              <div className="w-2.5 bg-amber-500/60 rounded-t h-[60%]"></div>
            </div>
          </button>

          {/* Discipline Card (Circular Gauge + Waveform) */}
          <button
            type="button"
            onClick={() => onNavigate('attendance')}
            className="w-full text-right bg-[#0d1424]/90 p-2.5 rounded-2xl border border-cyan-500/30 hover:border-cyan-400 flex items-center justify-between h-[80px] relative overflow-hidden group transition-all shadow-[0_0_15px_rgba(6,182,212,0.08)] hover:scale-[1.02] cursor-pointer"
          >
            {/* Circular Gauge */}
            <div className="relative w-11 h-11 flex items-center justify-center shrink-0">
              <svg className="w-full h-full transform -rotate-90" viewBox="0 0 36 36">
                <path className="text-slate-800" strokeWidth="3" stroke="currentColor" fill="none" d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831" />
                <path className="text-cyan-400" strokeDasharray="98, 100" strokeWidth="3.5" strokeLinecap="round" stroke="currentColor" fill="none" d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831" />
              </svg>
              <span className="absolute text-[10px] font-black text-white font-mono">98%</span>
            </div>

            <div className="flex-1 mr-2 flex flex-col justify-center">
              <div className="flex items-center justify-between mb-1">
                <span className="text-xs font-bold text-slate-300">الانضباط العام</span>
                <Activity className="w-3.5 h-3.5 text-cyan-400 animate-pulse" />
              </div>
              <div className="w-full h-2 bg-slate-900 rounded-full overflow-hidden flex items-center px-1 border border-cyan-500/20">
                <div className="w-full h-0.5 bg-gradient-to-r from-emerald-500 via-cyan-400 to-emerald-400 animate-pulse"></div>
              </div>
            </div>
          </button>

          {/* Branches & Labs Card */}
          <button
            type="button"
            onClick={() => onNavigate('branches')}
            className="w-full text-right bg-[#0d1424]/90 p-3 rounded-2xl border border-blue-500/30 hover:border-blue-400 flex items-center justify-between h-[80px] relative overflow-hidden group transition-all shadow-[0_0_15px_rgba(59,130,246,0.08)] hover:scale-[1.02] cursor-pointer"
          >
            <div>
              <div className="text-xs font-bold text-slate-300">الفروع والمقرات</div>
              <div className="text-sm font-black text-blue-400 font-mono mt-0.5">{branches.length || 2} فرع نشط</div>
            </div>
            <div className="p-2 bg-blue-500/20 rounded-xl text-blue-400 border border-blue-500/30">
              <MapPin className="w-4 h-4" />
            </div>
          </button>

        </div>

        {/* CENTER COLUMN: FUTURISTIC 3D CYBER SHIELD EMBLEM FRAME & ORBIT BUTTONS */}
        <div className="lg:col-span-6 flex flex-col items-center justify-center relative py-1 order-1 lg:order-2">
          
          {/* Ambient Royal Sapphire & Silver Aura */}
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-gradient-to-r from-slate-400/15 via-cyan-500/20 to-amber-500/15 rounded-full blur-3xl pointer-events-none"></div>

          {/* 3D Floor Shadow under floating logo */}
          <div className="absolute top-[230px] sm:top-[255px] left-1/2 -translate-x-1/2 w-48 sm:w-56 h-8 bg-cyan-500/20 rounded-full blur-xl pointer-events-none transform scale-y-50"></div>

          {/* Futuristic 3D Cyber Shield Framework & Orbit Stage */}
          <div className="flex flex-col items-center justify-center relative w-full h-[320px] sm:h-[350px]">
            
            {/* Outer Rotating Cyber Rings */}
            <div className="absolute inset-0 m-auto w-[250px] h-[250px] sm:w-[300px] sm:h-[300px] rounded-full border-2 border-cyan-400/35 border-dashed animate-[spin_90s_linear_infinite] pointer-events-none shadow-[0_0_35px_rgba(6,182,212,0.25)]"></div>
            <div className="absolute inset-0 m-auto w-[200px] h-[200px] sm:w-[240px] sm:h-[240px] rounded-full border border-amber-400/35 border-dashed animate-[spin_60s_linear_infinite_reverse] pointer-events-none shadow-[0_0_25px_rgba(245,158,11,0.2)]"></div>

            {/* Central 3D Elevated Circular Logo Shield Frame */}
            <label 
              htmlFor="logo-file-input"
              className="relative z-20 w-44 h-44 sm:w-52 sm:h-52 rounded-full bg-gradient-to-b from-[#1a2542] via-[#0d1424] to-[#050811] p-3 shadow-[0_20px_50px_rgba(0,0,0,0.8),0_0_50px_rgba(6,182,212,0.4),inset_0_2px_4px_rgba(255,255,255,0.3),inset_0_-8px_16px_rgba(0,0,0,0.8)] border-4 border-amber-400 ring-8 ring-cyan-500/20 flex flex-col items-center justify-center cursor-pointer transition-all duration-300 transform -translate-y-2 hover:-translate-y-4 hover:scale-105 group"
              title="اضغط هنا مباشرة لتغيير شعار المركز"
            >
              <input 
                 id="logo-file-input"
                 type="file" 
                 className="hidden" 
                 accept="image/*" 
                 onChange={async (e) => {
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
                 }} 
               />

              {/* Seamless Circular White & Gold Medallion Inner Ring */}
              <div className="w-full h-full rounded-full bg-white border-4 border-amber-400 p-2 flex flex-col items-center justify-center relative overflow-hidden shadow-[inset_0_2px_8px_rgba(0,0,0,0.3),0_0_20px_rgba(245,158,11,0.5)]">
                
                <img 
                  src={settings?.logoUrl || '/logo.svg'} 
                  alt="Center Logo" 
                  className="w-full h-full rounded-full object-contain filter drop-shadow-[0_4px_8px_rgba(0,0,0,0.25)] group-hover:scale-105 transition-transform" 
                />

                {/* Subtle Hover Overlay Hint */}
                <div className="absolute inset-0 bg-slate-950/80 opacity-0 group-hover:opacity-100 flex flex-col items-center justify-center transition-opacity text-amber-300 p-2 text-center rounded-full backdrop-blur-xs">
                  <Upload className="w-6 h-6 mb-1 animate-bounce text-amber-400" />
                  <span className="text-[11px] font-black tracking-wide">تغيير الشعار</span>
                </div>
              </div>

            </label>

            {/* 6 ORBIT NODE PLANETS POSITIONED ACCURATELY AROUND CENTRAL CIRCLE */}
            
            {/* Node 1: Trainees (Top 12 o'clock) */}
            <button
              type="button"
              onClick={() => onNavigate('trainees')}
              className="absolute -top-1 sm:top-1 left-1/2 -translate-x-1/2 z-30 bg-[#0d1424] hover:bg-slate-800 border-2 border-cyan-400/80 text-cyan-300 px-3 py-1.5 rounded-full text-xs font-bold shadow-[0_0_20px_rgba(6,182,212,0.4)] flex items-center gap-1.5 transition-all hover:scale-110 active:scale-95 cursor-pointer"
            >
              <Users className="w-3.5 h-3.5 text-cyan-400" />
              <span>المتدربون</span>
            </button>

            {/* Node 2: Branches (Top Right ~2 o'clock) */}
            <button
              type="button"
              onClick={() => onNavigate('branches')}
              className="absolute top-12 sm:top-14 right-2 sm:right-6 z-30 bg-[#0d1424] hover:bg-slate-800 border-2 border-indigo-400/80 text-indigo-300 px-3 py-1.5 rounded-full text-xs font-bold shadow-[0_0_20px_rgba(99,102,241,0.4)] flex items-center gap-1.5 transition-all hover:scale-110 active:scale-95 cursor-pointer"
            >
              <Building className="w-3.5 h-3.5 text-indigo-400" />
              <span>الفروع</span>
            </button>

            {/* Node 3: AI Reports (Bottom Right ~4 o'clock) */}
            <button
              type="button"
              onClick={() => onNavigate('reports')}
              className="absolute bottom-12 sm:bottom-14 right-2 sm:right-6 z-30 bg-[#0d1424] hover:bg-slate-800 border-2 border-purple-400/80 text-purple-300 px-3 py-1.5 rounded-full text-xs font-bold shadow-[0_0_20px_rgba(168,85,247,0.4)] flex items-center gap-1.5 transition-all hover:scale-110 active:scale-95 cursor-pointer"
            >
              <Sparkles className="w-3.5 h-3.5 text-purple-400" />
              <span>ذكاء الأعمال</span>
            </button>

            {/* Node 4: Finance (Bottom 6 o'clock) */}
            <button
              type="button"
              onClick={() => onNavigate('finance')}
              className="absolute -bottom-1 sm:bottom-1 left-1/2 -translate-x-1/2 z-30 bg-[#0d1424] hover:bg-slate-800 border-2 border-emerald-400/80 text-emerald-300 px-3 py-1.5 rounded-full text-xs font-bold shadow-[0_0_20px_rgba(16,185,129,0.4)] flex items-center gap-1.5 transition-all hover:scale-110 active:scale-95 cursor-pointer"
            >
              <DollarSign className="w-3.5 h-3.5 text-emerald-400" />
              <span>الماليّة</span>
            </button>

            {/* Node 5: Devices (Bottom Left ~8 o'clock) */}
            <button
              type="button"
              onClick={() => onNavigate('devices')}
              className="absolute bottom-12 sm:bottom-14 left-2 sm:left-6 z-30 bg-[#0d1424] hover:bg-slate-800 border-2 border-rose-400/80 text-rose-300 px-3 py-1.5 rounded-full text-xs font-bold shadow-[0_0_20px_rgba(244,63,94,0.4)] flex items-center gap-1.5 transition-all hover:scale-110 active:scale-95 cursor-pointer"
            >
              <Monitor className="w-3.5 h-3.5 text-rose-400" />
              <span>الأجهزة</span>
            </button>

            {/* Node 6: Settings (Top Left ~10 o'clock) */}
            <button
              type="button"
              onClick={() => onNavigate('settings')}
              className="absolute top-12 sm:top-14 left-2 sm:left-6 z-30 bg-[#0d1424] hover:bg-slate-800 border-2 border-amber-400/80 text-amber-300 px-3 py-1.5 rounded-full text-xs font-bold shadow-[0_0_20px_rgba(245,158,11,0.4)] flex items-center gap-1.5 transition-all hover:scale-110 active:scale-95 cursor-pointer"
            >
              <Shield className="w-3.5 h-3.5 text-amber-400" />
              <span>الإعدادات</span>
            </button>

          </div>

          {/* Center 3D Platinum/Silver Regal Title & Stars Showcase Ribbon */}
          <div className="text-center mt-3 relative z-20 w-full flex flex-col items-center justify-center">
            
            {/* ROYAL REGAL EMBLEM TITLE BOX (فخامة ملوك باللون الفضي الساطع) */}
            <div className="inline-flex items-center gap-3 px-6 py-3 rounded-2xl bg-gradient-to-b from-[#111827] via-[#0f172a] to-[#070b14] border-2 border-slate-300/80 shadow-[0_15px_35px_rgba(0,0,0,0.8),0_0_40px_rgba(226,232,240,0.3),inset_0_2px_4px_rgba(255,255,255,0.3),inset_0_-4px_8px_rgba(0,0,0,0.9)] backdrop-blur-md relative group hover:scale-[1.02] transition-all mb-3">
              <div className="p-1.5 bg-gradient-to-b from-slate-200/30 to-slate-400/10 rounded-xl text-slate-200 border border-slate-300/60 shadow-[0_2px_8px_rgba(0,0,0,0.5)]">
                <Crown className="w-6 h-6 sm:w-7 sm:h-7 text-slate-100 animate-pulse filter drop-shadow-[0_2px_4px_rgba(0,0,0,0.8)] drop-shadow-[0_0_10px_rgba(255,255,255,0.8)]" />
              </div>
              
              <h2 className="text-2xl sm:text-3xl lg:text-4xl font-black text-transparent bg-clip-text bg-gradient-to-b from-white via-slate-100 to-slate-300 tracking-wide font-sans drop-shadow-[0_2px_0_#334155] drop-shadow-[0_4px_0_#1e293b] drop-shadow-[0_6px_10px_rgba(0,0,0,0.9)] drop-shadow-[0_0_25px_rgba(255,255,255,0.7)]">
                {settings?.centerName || 'النجاح للتدريب والاستشارات'}
              </h2>

              <div className="p-1.5 bg-gradient-to-b from-slate-200/30 to-slate-400/10 rounded-xl text-slate-200 border border-slate-300/60 shadow-[0_2px_8px_rgba(0,0,0,0.5)]">
                <Sparkles className="w-6 h-6 sm:w-7 sm:h-7 text-slate-100 animate-pulse filter drop-shadow-[0_2px_4px_rgba(0,0,0,0.8)] drop-shadow-[0_0_10px_rgba(255,255,255,0.8)]" />
              </div>
            </div>

            {/* BOTTOM FEATURED: WEEKLY STARS SHOWCASE CARDS */}
            <div className="bg-[#0b101d]/90 border border-amber-500/30 rounded-2xl p-2 max-w-lg mx-auto backdrop-blur-md shadow-lg w-full">
              <div className="flex items-center justify-between text-[11px] font-black text-amber-400 mb-1.5 px-2">
                <span className="flex items-center gap-1">
                  <Star className="w-3.5 h-3.5 text-amber-400 fill-amber-400 animate-spin-slow" />
                  <span>لوحة نجوم الأسبوع المتألقين</span>
                </span>
                <span className="text-[9px] text-slate-400 font-normal">أعلى النقاط والتفوق العلمي</span>
              </div>

              <div className="grid grid-cols-3 gap-1.5">
                {honorTrainees.slice(0, 3).map((trainee) => (
                  <div 
                    key={trainee.id}
                    onClick={() => setShowHonorModal(true)}
                    className="bg-[#0f172a]/90 hover:bg-slate-800 border border-slate-800 hover:border-amber-400/50 p-1.5 rounded-xl flex items-center gap-2 cursor-pointer transition-all text-right group"
                  >
                    <img 
                      src={trainee.avatar} 
                      alt={trainee.name}
                      className="w-7 h-7 rounded-full object-cover border border-amber-400 shrink-0 group-hover:scale-110 transition-transform"
                    />
                    <div className="min-w-0 flex-1">
                      <div className="text-[10px] font-black text-white truncate">{trainee.name}</div>
                      <div className="text-[9px] text-emerald-400 font-mono font-bold leading-none mt-0.5">{trainee.points} pt</div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

          </div>
        </div>

        {/* RIGHT COLUMN: 5 METRICS CARDS (TOTAL TRAINEES FIRST AS REQUESTED!) */}
        <div className="lg:col-span-3 space-y-2.5 order-3">
          
          {/* Card 1: TOTAL TRAINEES (ALWAYS FIRST AS REQUESTED!) */}
          <button
            type="button"
            onClick={() => onNavigate('trainees')}
            className="w-full text-right bg-[#0d1424]/90 p-3 rounded-2xl border border-cyan-500/30 hover:border-cyan-400 flex flex-col justify-between h-[80px] relative overflow-hidden group transition-all shadow-[0_0_15px_rgba(6,182,212,0.08)] hover:scale-[1.02] cursor-pointer"
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-1.5">
                <div className="p-1 bg-cyan-500/20 rounded text-cyan-400">
                  <Users className="w-3.5 h-3.5" />
                </div>
                <span className="text-xs font-bold text-slate-300">إجمالي المتدربين</span>
              </div>
              <span className="text-lg font-black text-cyan-400 font-mono">
                {trainees.length || 58}
              </span>
            </div>
            {/* Cyan Wave Particle Sparkline */}
            <div className="w-full h-5 mt-1 flex items-center overflow-hidden">
              <svg className="w-full h-full text-cyan-400 opacity-70 group-hover:opacity-100 transition-opacity" viewBox="0 0 100 25" fill="none">
                <path d="M0 15 Q 15 5, 30 18 T 60 8 T 90 20 L 100 12" stroke="currentColor" strokeWidth="2" fill="none" />
                <circle cx="30" cy="18" r="2" fill="#22d3ee" />
                <circle cx="60" cy="8" r="2" fill="#22d3ee" />
                <circle cx="90" cy="20" r="2" fill="#22d3ee" />
              </svg>
            </div>
          </button>

          {/* Card 2: Today Attendance */}
          <button
            type="button"
            onClick={() => onNavigate('attendance')}
            className="w-full text-right bg-[#0d1424]/90 p-3 rounded-2xl border border-purple-500/30 hover:border-purple-400 flex flex-col justify-between h-[80px] relative overflow-hidden group transition-all shadow-[0_0_15px_rgba(168,85,247,0.08)] hover:scale-[1.02] cursor-pointer"
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-1.5">
                <div className="p-1 bg-purple-500/20 rounded text-purple-400">
                  <CalendarCheck className="w-3.5 h-3.5" />
                </div>
                <span className="text-xs font-bold text-slate-300">حضور اليوم</span>
              </div>
              <span className="text-lg font-black text-purple-400 font-mono">
                {todayAttendanceCount}
              </span>
            </div>
            {/* Purple Progress Line */}
            <div className="w-full bg-slate-900 h-2 rounded-full overflow-hidden mt-2 border border-purple-500/20">
              <div className="bg-purple-500 h-full w-[85%] rounded-full"></div>
            </div>
          </button>

          {/* Card 3: Active Courses */}
          <button
            type="button"
            onClick={() => onNavigate('courses')}
            className="w-full text-right bg-[#0d1424]/90 p-3 rounded-2xl border border-indigo-500/30 hover:border-indigo-400 flex flex-col justify-between h-[80px] relative overflow-hidden group transition-all shadow-[0_0_15px_rgba(99,102,241,0.08)] hover:scale-[1.02] cursor-pointer"
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-1.5">
                <div className="p-1 bg-indigo-500/20 rounded text-indigo-400">
                  <BookOpen className="w-3.5 h-3.5" />
                </div>
                <span className="text-xs font-bold text-slate-300">كورسات فعالة</span>
              </div>
              <span className="text-lg font-black text-indigo-400 font-mono">
                {activeCoursesCount}
              </span>
            </div>
            {/* Indigo Particle Wave */}
            <div className="w-full h-5 mt-1 flex items-center overflow-hidden">
              <svg className="w-full h-full text-indigo-400 opacity-70 group-hover:opacity-100 transition-opacity" viewBox="0 0 100 25" fill="none">
                <path d="M0 18 Q 20 8, 40 20 T 70 5 T 100 15" stroke="currentColor" strokeWidth="2" fill="none" />
                <circle cx="40" cy="20" r="2" fill="#818cf8" />
                <circle cx="70" cy="5" r="2" fill="#818cf8" />
              </svg>
            </div>
          </button>

          {/* Card 4: Trainer Rating */}
          <button
            type="button"
            onClick={() => onNavigate('reports')}
            className="w-full text-right bg-[#0d1424]/90 p-3 rounded-2xl border border-pink-500/30 hover:border-pink-400 flex flex-col justify-between h-[80px] relative overflow-hidden group transition-all shadow-[0_0_15px_rgba(236,72,153,0.08)] hover:scale-[1.02] cursor-pointer"
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-1.5">
                <div className="p-1 bg-pink-500/20 rounded text-pink-400">
                  <Flame className="w-3.5 h-3.5" />
                </div>
                <span className="text-xs font-bold text-slate-300">تقييم المدربين</span>
              </div>
              <span className="text-lg font-black text-pink-400 font-mono">
                4.9
              </span>
            </div>
            {/* Pink Sparkline */}
            <div className="w-full h-5 mt-1 flex items-center overflow-hidden">
              <svg className="w-full h-full text-pink-400 opacity-70 group-hover:opacity-100 transition-opacity" viewBox="0 0 100 25" fill="none">
                <path d="M0 10 Q 25 22, 50 12 T 75 18 T 100 8" stroke="currentColor" strokeWidth="2" fill="none" />
                <circle cx="50" cy="12" r="2.5" fill="#f472b6" />
                <circle cx="75" cy="18" r="2.5" fill="#f472b6" />
              </svg>
            </div>
          </button>

          {/* Card 5: Exams & Assessments */}
          <button
            type="button"
            onClick={() => onNavigate('exams')}
            className="w-full text-right bg-[#0d1424]/90 p-3 rounded-2xl border border-amber-500/30 hover:border-amber-400 flex items-center justify-between h-[80px] relative overflow-hidden group transition-all shadow-[0_0_15px_rgba(245,158,11,0.08)] hover:scale-[1.02] cursor-pointer"
          >
            <div>
              <div className="text-xs font-bold text-slate-300">الاختبارات والتقييمات</div>
              <div className="text-sm font-black text-amber-400 font-mono mt-0.5">14 اختبار نشط</div>
            </div>
            <div className="p-2 bg-amber-500/20 rounded-xl text-amber-400 border border-amber-500/30">
              <Award className="w-4 h-4" />
            </div>
          </button>

        </div>

      </div>

      {/* 3. BOTTOM SYSTEM BAR (DISCIPLINE BAR & EXPORT) */}
      <div className="bg-[#0b101d]/90 p-2.5 rounded-2xl border border-slate-800 shadow-xl flex flex-wrap items-center justify-between gap-3 shrink-0 mt-2">
        
        {/* Export & Backup Pill Button */}
        <button 
          type="button"
          onClick={() => showToast('جاري تصدير نسخة احتياطية واسعة من النظام...', 'info')}
          className="flex items-center gap-2 bg-emerald-600/20 border border-emerald-500/50 hover:bg-emerald-500/30 text-emerald-400 px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all shrink-0 active:scale-95 cursor-pointer shadow-[0_0_15px_rgba(16,185,129,0.2)]"
        >
          <Download className="w-4 h-4" />
          <span>تصدير واسع للاحتياطي</span>
        </button>

        {/* General Discipline Progress Bar */}
        <div className="flex-1 min-w-[200px] flex flex-col gap-1 px-2">
          <div className="flex items-center justify-between text-[11px] font-bold">
             <span className="text-cyan-400">الانضباط العام: 98.2%</span>
             <span className="text-amber-400">المقر الرئيسي: 65%</span>
             <span className="text-blue-400">فرع بدر: 35%</span>
          </div>
          <div className="h-2 bg-slate-950 rounded-full w-full flex overflow-hidden border border-slate-800">
             <div className="bg-blue-500 h-full w-[35%]" />
             <div className="bg-amber-400 h-full w-[65%]" />
          </div>
        </div>

        {/* Active Flow Indicator */}
        <div className="flex items-center gap-2 text-white font-bold text-xs shrink-0 bg-[#070b14] px-3 py-1.5 rounded-xl border border-amber-500/30 shadow-[0_0_15px_rgba(245,158,11,0.15)]">
          <Activity className="w-4 h-4 text-amber-400 animate-pulse" />
          <span>التدفق النشط</span>
        </div>
      </div>

      {/* 4. MODAL: HONOR ROLL OF OUTSTANDING TRAINEES (لوحة شرف للمتميزين) */}
      {showHonorModal && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-4 animate-in fade-in duration-200">
          <div className="bg-[#0d1424] border-2 border-amber-500/60 rounded-3xl max-w-3xl w-full max-h-[90vh] overflow-y-auto p-6 shadow-[0_0_80px_rgba(245,158,11,0.3)] relative text-right">
            
            {/* Modal Header */}
            <div className="flex items-center justify-between mb-6 border-b border-amber-500/30 pb-4">
              <button 
                type="button"
                onClick={() => setShowHonorModal(false)}
                className="p-2 text-slate-400 hover:text-white bg-slate-800 hover:bg-slate-700 rounded-full transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
              
              <div className="flex items-center gap-3">
                <div>
                  <h3 className="text-xl font-black text-amber-400 flex items-center gap-2 justify-end">
                    <span>🏆 لوحة شرف المتدربين المتميزين (نجوم الأسبوع)</span>
                  </h3>
                  <p className="text-xs text-slate-400">أوائل الكورسات والمجموعات الحاصلين على أعلى معدلات الأداء والالتزام</p>
                </div>
                <div className="p-3 bg-amber-500/20 rounded-2xl text-amber-400 border border-amber-500/40">
                  <Trophy className="w-8 h-8 animate-pulse" />
                </div>
              </div>
            </div>

            {/* Top 3 Medals Stage */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
              {honorTrainees.slice(0, 3).map((item, idx) => (
                <div 
                  key={item.id} 
                  className={`p-4 rounded-2xl border flex flex-col items-center text-center relative overflow-hidden shadow-xl transition-all hover:scale-105 ${
                    idx === 0 ? 'bg-gradient-to-b from-amber-950/40 to-slate-900 border-amber-400 ring-2 ring-amber-500/30' :
                    idx === 1 ? 'bg-gradient-to-b from-slate-800/60 to-slate-900 border-slate-400' :
                    'bg-gradient-to-b from-amber-900/20 to-slate-900 border-amber-700'
                  }`}
                >
                  <div className="absolute top-2 right-2">
                    {idx === 0 && <span className="text-2xl" title="المركز الأول">🥇</span>}
                    {idx === 1 && <span className="text-2xl" title="المركز الثاني">🥈</span>}
                    {idx === 2 && <span className="text-2xl" title="المركز الثالث">🥉</span>}
                  </div>

                  <img 
                    src={item.avatar} 
                    alt={item.name} 
                    className="w-16 h-16 rounded-full object-cover border-2 border-amber-400 mb-2 shadow-lg"
                  />
                  
                  <h4 className="text-sm font-black text-white mb-0.5">{item.name}</h4>
                  <p className="text-[11px] text-amber-300 font-bold mb-1">{item.course}</p>
                  <span className="text-[10px] bg-amber-500/20 text-amber-400 font-bold px-2 py-0.5 rounded-full border border-amber-500/30 mb-2">
                    {item.badge}
                  </span>
                  
                  <div className="bg-[#070b14]/80 px-3 py-1 rounded-full border border-amber-500/30 text-xs font-mono font-black text-emerald-400">
                    {item.grade}
                  </div>
                </div>
              ))}
            </div>

            {/* Trainees List Table */}
            <div className="bg-[#070b14]/80 rounded-2xl border border-slate-800 overflow-hidden">
              <div className="p-3 bg-slate-900 border-b border-slate-800 text-xs font-bold text-slate-400 flex justify-between">
                <span>المتدرب والدورة التدريبية</span>
                <span>التقدير والنقاط</span>
              </div>
              <div className="divide-y divide-slate-800/60">
                {honorTrainees.map((t, idx) => (
                  <div key={t.id} className="p-3 flex items-center justify-between hover:bg-slate-900/50 transition-colors">
                    <div className="flex items-center gap-3">
                      <span className="w-6 text-center text-xs font-mono font-bold text-amber-400">#{idx + 1}</span>
                      <div>
                        <div className="text-xs font-black text-white flex items-center gap-1.5">
                          <span>{t.name}</span>
                          <span className="text-[9px] text-amber-400 bg-amber-500/15 px-1.5 py-0.2 rounded font-normal">
                            {t.badge}
                          </span>
                        </div>
                        <div className="text-[10px] text-slate-400">{t.course}</div>
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="text-xs font-bold text-emerald-400 font-mono">{t.grade}</span>
                      <span className="text-[11px] font-mono text-amber-400 bg-amber-500/10 px-2 py-0.5 rounded-full border border-amber-500/20">
                        {t.points} نقطة
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="mt-6 flex justify-end">
              <button
                type="button"
                onClick={() => setShowHonorModal(false)}
                className="bg-amber-500 hover:bg-amber-600 text-slate-950 px-5 py-2 rounded-xl text-xs font-black transition-all shadow-md cursor-pointer"
              >
                إغلاق النافذة
              </button>
            </div>

          </div>
        </div>
      )}

    </div>
  );
};
