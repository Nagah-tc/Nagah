import React, { useState, useEffect, useRef } from 'react';
import { useCenter } from '../context/CenterContext';
import { useAuth } from '../context/AuthContext';
import { api } from '../services/api';
import {
  Monitor,
  Lock,
  Unlock,
  RotateCcw,
  Power,
  MessageSquare,
  Cpu,
  Wifi,
  WifiOff,
  User,
  Search,
  CheckCircle2,
  X,
  Send,
  Radio,
  Share2,
  Tv,
  Upload,
  ExternalLink,
  FileText,
  Download,
  Eye,
  Maximize2,
  AlertTriangle,
  Sparkles,
  Terminal,
  ShieldCheck,
  Flame,
  MousePointer,
  Video,
  PenTool,
  CornerDownLeft,
  KeyRound,
  Play,
  Square,
  Star,
  Trophy,
  Award,
  Medal,
  Crown,
  Zap,
  Camera,
  Trash2,
  Edit2,
  Shield,
  Activity,
  Layers,
  Smartphone,
  RefreshCw,
  HardDrive,
  Thermometer,
  Filter,
  CheckSquare,
  Check,
  Copy,
  HelpCircle,
  Server,
  Globe,
  Building
} from 'lucide-react';
import { Device, DeviceAuditEntry } from '../types';

export const DevicesView: React.FC = () => {
  const { activeBranchId, branches, showToast, refreshKey } = useCenter();
  const { user } = useAuth();
  const [devices, setDevices] = useState<Device[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [labFilter, setLabFilter] = useState<string>('all');

  // Navigation Sub-Views
  const [mainTab, setMainTab] = useState<
    'list' | 'map' | 'multi_branch' | 'wall' | 'remote_control' | 'student_sim' | 'mobile_command' | 'installer_hub' | 'exam_policy' | 'audit_log' | 'health'
  >('list');

  // Multi-Selection State for Bulk Actions
  const [selectedDeviceIds, setSelectedDeviceIds] = useState<string[]>([]);
  const [isBulkCommandModalOpen, setIsBulkCommandModalOpen] = useState(false);
  const [bulkCommandType, setBulkCommandType] = useState<'lock' | 'unlock' | 'restart' | 'shutdown' | 'message' | 'cleanup'>('lock');
  const [bulkCommandMessage, setBulkCommandMessage] = useState('');

  // Editing & Single Device Inspect
  const [editingDeviceId, setEditingDeviceId] = useState<string | null>(null);
  const [editingDeviceName, setEditingDeviceName] = useState('');
  const [inspectDevice, setInspectDevice] = useState<Device | null>(null);

  // Screen Broadcast State
  const [isBroadcasting, setIsBroadcasting] = useState(false);
  const broadcastStreamRef = useRef<MediaStream | null>(null);
  const broadcastIntervalRef = useRef<any>(null);

  // Modals
  const [isMsgModalOpen, setIsMsgModalOpen] = useState(false);
  const [broadcastMsg, setBroadcastMsg] = useState('يرجى الانتباه للشرح على شاشة العرض الرئيسية الآن');

  const [isPushFileModalOpen, setIsPushFileModalOpen] = useState(false);
  const [pushFileName, setPushFileName] = useState('');
  const [pushFileBase64, setPushFileBase64] = useState<string | null>(null);
  const [pushFileUrl, setPushFileUrl] = useState('');
  const [isPushingFile, setIsPushingFile] = useState(false);

  const [isOpenUrlModalOpen, setIsOpenUrlModalOpen] = useState(false);
  const [targetUrl, setTargetUrl] = useState('https://kahoot.it');
  const [kahootPin, setKahootPin] = useState('');

  // Diagnostics & Health Check State
  const [isDiagnosticsModalOpen, setIsDiagnosticsModalOpen] = useState(false);
  const [diagnosticsResult, setDiagnosticsResult] = useState<any>(null);
  const [isRunningDiagnostics, setIsRunningDiagnostics] = useState(false);

  // Screenshots Archive State
  const [isScreenshotsModalOpen, setIsScreenshotsModalOpen] = useState(false);
  const [screenshotArchive, setScreenshotArchive] = useState<any[]>([]);
  const [isLoadingScreenshots, setIsLoadingScreenshots] = useState(false);
  const [selectedArchivedShot, setSelectedArchivedShot] = useState<any | null>(null);

  // Remote Control / Interactive Assistance State
  const [remoteControlDevice, setRemoteControlDevice] = useState<Device | null>(null);
  const [remoteTool, setRemoteTool] = useState<'mouse' | 'laser' | 'pen' | 'keyboard' | 'magnifier'>('mouse');
  const [magnifierPos, setMagnifierPos] = useState<{ x: number; y: number }>({ x: 50, y: 50 });
  const [magnifierZoom, setMagnifierZoom] = useState<number>(2.5);
  const [remoteKeyText, setRemoteKeyText] = useState('');
  const [isRemoteRecording, setIsRemoteRecording] = useState(false);
  const [recordedSteps, setRecordedSteps] = useState<{ time: string; action: string }[]>([]);

  // Magnifier Lens for Screen Wall View
  const [wallMagnifierDev, setWallMagnifierDev] = useState<Device | null>(null);
  const [wallMagnifierPos, setWallMagnifierPos] = useState<{ x: number; y: number }>({ x: 50, y: 50 });

  // Student Agent Lock Screen Simulator State
  const [simStudentCode, setSimStudentCode] = useState('A001');
  const [simSelectedDeviceId, setSimSelectedDeviceId] = useState('LAB-A-01');
  const [simIsLoggingIn, setSimIsLoggingIn] = useState(false);
  const [simLoginResult, setSimLoginResult] = useState<any>(null);

  // Agent Installer & Script Hub State
  const [installerBranchId, setInstallerBranchId] = useState('branch-1');
  const [installerLabName, setInstallerLabName] = useState('المعمل الأول');
  const [copiedScript, setCopiedScript] = useState(false);

  // Exam Policy State
  const [examTitle, setExamTitle] = useState('اختبار بايثون للذكاء الاصطناعي - النصف فصلي');
  const [examAllowedApps, setExamAllowedApps] = useState(['VS Code', 'Chrome (Exam Portal)', 'Python IDLE']);
  const [examBlockInternet, setExamBlockInternet] = useState(true);
  const [examRestrictNav, setExamRestrictNav] = useState(true);
  const [isExamModeActive, setIsExamModeActive] = useState(false);

  // Audit Logs State
  const [auditLogs, setAuditLogs] = useState<DeviceAuditEntry[]>([]);
  const [isLoadingAudit, setIsLoadingAudit] = useState(false);

  // RBAC Permission Checks
  const isSuperOrManager = user?.role === 'super_admin' || user?.role === 'branch_manager' || user?.role === 'admin_staff';
  const canControlDevices = isSuperOrManager; // Supervisors & Admins have full control, Trainers have view/session control

  useEffect(() => {
    loadDevices();
    const interval = setInterval(loadDevices, 1500); // Live poll devices status
    return () => clearInterval(interval);
  }, [activeBranchId, refreshKey]);

  useEffect(() => {
    if (mainTab === 'audit_log') {
      loadAuditLogs();
    }
  }, [mainTab]);

  const loadDevices = async () => {
    try {
      const res = await api.getDevices();
      const filtered = activeBranchId !== 'all' ? res.filter(d => d.branchId === activeBranchId) : res;
      setDevices(filtered);

      setRemoteControlDevice(prev => {
        if (!prev) return null;
        const updatedDev = filtered.find(d => d.id === prev.id || d.deviceId === prev.deviceId);
        return updatedDev ? updatedDev : prev;
      });
    } catch (err: any) {
      console.error(err);
    } finally {
      setIsLoading(false);
    }
  };

  const loadAuditLogs = async () => {
    setIsLoadingAudit(true);
    try {
      const res = await api.getDeviceAuditLogs();
      setAuditLogs(Array.isArray(res) ? res : []);
    } catch (e) {
      console.error(e);
    } finally {
      setIsLoadingAudit(false);
    }
  };

  // Device Commands
  const handleSendCommand = async (deviceId: string, commandType: any, payload?: string) => {
    if (['restart', 'shutdown', 'reboot'].includes(commandType) && !canControlDevices) {
      showToast('ليس لديك صلاحية التحكم الكامل والأوامر الحساسة للأجهزة', 'error');
      return;
    }

    try {
      await api.sendDeviceCommand(deviceId, commandType, payload);
      showToast(`تم إرسال أمر (${commandType}) للجهاز بنجاح ⚡`, 'success');
      loadDevices();
    } catch (e: any) {
      showToast(e.message || 'فشل إرسال الأمر للجهاز', 'error');
    }
  };

  // Bulk Command Execution
  const handleRunBulkCommand = async () => {
    if (selectedDeviceIds.length === 0) {
      showToast('يرجى تحديد جهاز واحد على الأقل أولاً', 'error');
      return;
    }

    try {
      const res = await api.sendBulkDeviceCommand({
        deviceIds: selectedDeviceIds,
        commandType: bulkCommandType,
        payload: bulkCommandMessage,
        issuedByUserId: user?.id || 'admin'
      });

      showToast(res.message || `تم تطبيق الأمر الجماعي على ${selectedDeviceIds.length} جهاز بنجاح 🎉`, 'success');
      setIsBulkCommandModalOpen(false);
      setSelectedDeviceIds([]);
      loadDevices();
    } catch (e: any) {
      showToast(e.message || 'فشل تنفيذ الأمر الجماعي', 'error');
    }
  };

  // Student Agent Login Simulator
  const handleSimulateStudentLogin = async () => {
    if (!simStudentCode) {
      showToast('يرجى إدخال كود الطالب (مثال: A001)', 'error');
      return;
    }

    setSimIsLoggingIn(true);
    setSimLoginResult(null);

    try {
      const targetDev = devices.find(d => d.id === simSelectedDeviceId || d.deviceId === simSelectedDeviceId) || devices[0];
      const res = await api.studentCodeLogin({
        codeOrPhone: simStudentCode,
        deviceId: targetDev?.deviceId || 'LAB-A-01',
        deviceName: targetDev?.name || 'جهاز المعمل 01',
        ipAddress: targetDev?.ipAddress || '192.168.1.101'
      });

      setSimLoginResult(res);
      showToast(`تم تسجيل حضور الطالب ${res.trainee?.fullName || simStudentCode} وإرسال إشعار ولي الأمر بنجاح 🔔`, 'success');
      loadDevices();
    } catch (e: any) {
      setSimLoginResult({ error: e.message || 'لم يتم العثور على طالب مسجل بهذا الكود' });
      showToast(e.message || 'فشل تسجيل الدخول للرمز المخل', 'error');
    } finally {
      setSimIsLoggingIn(false);
    }
  };

  // Session Cleanup
  const handleSessionCleanup = async (deviceId: string) => {
    try {
      const res = await api.cleanupDeviceSession(deviceId);
      showToast(res.message || 'تم تنظيف الجلسة والملفات المؤقتة للجهاز بنجاح 🧹', 'success');
      loadDevices();
    } catch (e: any) {
      showToast('فشل تنظيف الجلسة', 'error');
    }
  };

  // Exam Policy Toggle
  const handleToggleExamMode = async () => {
    const nextState = !isExamModeActive;
    setIsExamModeActive(nextState);

    try {
      await api.setDeviceExamPolicy({
        deviceIds: selectedDeviceIds.length > 0 ? selectedDeviceIds : [],
        examPolicy: {
          active: nextState,
          examTitle,
          allowedApps: examAllowedApps,
          blockInternet: examBlockInternet,
          restrictNavigation: examRestrictNav,
          startedAt: new Date().toISOString()
        }
      });

      showToast(
        nextState
          ? 'تم تفعيل وضع الاختبار المحمي وقفل جميع التطبيقات غير المصرح بها 🔒'
          : 'تم إيقاف وضع الاختبار المحمي وإعادة الأجهزة إلى الوضع العادي 🔓',
        'success'
      );
      loadDevices();
    } catch (e: any) {
      showToast('فشل تطبيق سياسة الاختبار', 'error');
    }
  };

  // Diagnostics
  const handleRunDiagnostics = async () => {
    setIsRunningDiagnostics(true);
    try {
      const res = await api.runDiagnostics();
      setDiagnosticsResult(res);
      showToast(res.message || 'تم فحص وتشخيص أجهزة المعمل بنجاح 🩺', 'success');
      loadDevices();
    } catch (err: any) {
      showToast(err.message || 'فشل تشخيص الأجهزة', 'error');
    } finally {
      setIsRunningDiagnostics(false);
    }
  };

  // Filtered devices
  const filteredDevices = devices.filter(d => {
    const matchesSearch =
      d.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (d.deviceId && d.deviceId.toLowerCase().includes(searchQuery.toLowerCase())) ||
      (d.ipAddress && d.ipAddress.includes(searchQuery)) ||
      (d.currentTraineeName && d.currentTraineeName.toLowerCase().includes(searchQuery.toLowerCase())) ||
      (d.assignedUser && d.assignedUser.toLowerCase().includes(searchQuery.toLowerCase()));

    const matchesStatus =
      statusFilter === 'all'
        ? true
        : statusFilter === 'online'
        ? d.isOnline
        : statusFilter === 'offline'
        ? !d.isOnline
        : statusFilter === 'busy'
        ? d.currentTraineeName || d.status === 'busy'
        : d.status === statusFilter;

    const matchesLab = labFilter === 'all' ? true : d.roomName === labFilter || d.labName === labFilter;

    return matchesSearch && matchesStatus && matchesLab;
  });

  // Extract unique lab names
  const labNames = Array.from(new Set(devices.map(d => d.roomName || d.labName || 'المعمل الرئيسي'))).filter(Boolean);

  // Stats calculation
  const totalCount = devices.length;
  const onlineCount = devices.filter(d => d.isOnline).length;
  const offlineCount = devices.filter(d => !d.isOnline).length;
  const busyCount = devices.filter(d => d.isOnline && (d.currentTraineeName || d.status === 'busy')).length;
  const availableCount = onlineCount - busyCount;
  const warningCount = devices.filter(d => d.healthStatus === 'warning' || d.healthStatus === 'critical' || d.status === 'update_required').length;

  // PowerShell Installer Script Generator for Windows
  const generatedPs1Script = `# ==============================================================================
# Nagah M-S Windows Lab Agent Installer Script (Production Setup)
# Center: Nagah Training Center • Branch: ${installerBranchId} • Lab: ${installerLabName}
# ==============================================================================

$ServerUrl = "${window.location.origin}"
$BranchId = "${installerBranchId}"
$LabName = "${installerLabName}"
$EnrollmentKey = "NAGAH-CERT-2026-SECURE"

Write-Host "[+] Initializing Nagah Windows Lab Agent Installation..." -ForegroundColor Cyan

# 1. Create System Directory
$InstallDir = "$env:ProgramFiles\\NagahAgent"
if (!(Test-Path $InstallDir)) {
    New-Item -ItemType Directory -Force -Path $InstallDir | Out-Null
}

# 2. Get Machine Specs
$PCName = $env:COMPUTERNAME
$MAC = (Get-NetAdapter | Where-Status -eq 'Up' | Select-Object -First 1).MacAddress

# 3. Register Device with Nagah Server
$Body = @{
    enrollmentKey = $EnrollmentKey
    pcName        = $PCName
    branchId      = $BranchId
    labName       = $LabName
    macAddress    = $MAC
    os            = (Get-CimInstance Win32_OperatingSystem).Caption
    agentVersion  = "v2.4.1"
} | ConvertTo-Json

Write-Host "[+] Connecting to Nagah Platform at $ServerUrl..." -ForegroundColor Yellow
$Response = Invoke-RestMethod -Uri "$ServerUrl/api/devices/enroll" -Method Post -Body $Body -ContentType "application/json"

if ($Response.success) {
    Write-Host "[✓] Device Registered Successfully! Device ID: $($Response.device.deviceId)" -ForegroundColor Green
    
    # Configure Auto-Start Windows Service
    Set-ItemProperty -Path "HKLM:\\Software\\Microsoft\\Windows\\CurrentVersion\\Run" -Name "NagahAgent" -Value "$InstallDir\\NagahAgent.exe --startup"
    Write-Host "[✓] Nagah Windows Agent configured to start automatically on Windows boot." -ForegroundColor Green
} else {
    Write-Host "[!] Enrollment failed. Please check network connection." -ForegroundColor Red
}
`;

  return (
    <div className="space-y-6 pb-20 animate-fadeIn">
      {/* HEADER BAR */}
      <div className="bg-gradient-to-r from-slate-900 via-slate-800 to-slate-900 border border-slate-700/80 rounded-3xl p-6 shadow-2xl relative overflow-hidden">
        <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-4 border-b border-slate-800 pb-5">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-2xl bg-cyan-500/20 border border-cyan-500/40 flex items-center justify-center text-cyan-400 font-bold shadow-lg">
              <Monitor className="w-6 h-6 animate-pulse" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-lg font-black text-slate-100">
                  إدارة معامل الكمبيوتر والأجهزة (Windows Agent Hub)
                </h1>
                <span className="bg-cyan-500/20 border border-cyan-500/40 text-cyan-300 font-mono text-[10px] font-bold px-2 py-0.5 rounded-full">
                  Live Agent v2.4.1
                </span>
              </div>
              <p className="text-xs text-slate-400 mt-1">
                منظومة حقيقية متكاملة للربط المباشر مع أجهزة الطلاب، حضور كود الطالب تلقائياً (A001-Z999)، المراقبة والتحكم عن بعد، وتنظيف الجلسات.
              </p>
            </div>
          </div>

          {/* Quick Action Buttons */}
          <div className="flex flex-wrap items-center gap-2">
            <button
              onClick={() => {
                setBulkCommandType('lock');
                setIsBulkCommandModalOpen(true);
              }}
              className="px-3.5 py-2 bg-rose-600/90 hover:bg-rose-500 text-white font-bold text-xs rounded-xl flex items-center gap-1.5 shadow transition-all"
            >
              <Lock className="w-3.5 h-3.5" />
              <span>قفل طوارئ جماعي 🔒</span>
            </button>

            <button
              onClick={() => {
                setBulkCommandType('unlock');
                setIsBulkCommandModalOpen(true);
              }}
              className="px-3.5 py-2 bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs rounded-xl flex items-center gap-1.5 shadow transition-all"
            >
              <Unlock className="w-3.5 h-3.5" />
              <span>فتح جميع الأجهزة 🔓</span>
            </button>

            <button
              onClick={handleToggleExamMode}
              className={`px-3.5 py-2 font-bold text-xs rounded-xl flex items-center gap-1.5 shadow transition-all border ${
                isExamModeActive
                  ? 'bg-amber-500 text-slate-950 border-amber-400 font-black animate-pulse'
                  : 'bg-slate-800 hover:bg-slate-700 text-amber-300 border-amber-500/30'
              }`}
            >
              <Shield className="w-3.5 h-3.5" />
              <span>{isExamModeActive ? 'وضع الاختبار نَشِط (إيقاف) 📝' : 'تفعيل وضع الاختبار المحمي 📝'}</span>
            </button>

            <button
              onClick={handleRunDiagnostics}
              disabled={isRunningDiagnostics}
              className="px-3.5 py-2 bg-slate-800 hover:bg-slate-700 text-cyan-300 border border-cyan-500/30 font-bold text-xs rounded-xl flex items-center gap-1.5 transition-all"
            >
              <ShieldCheck className={`w-3.5 h-3.5 ${isRunningDiagnostics ? 'animate-spin text-cyan-400' : ''}`} />
              <span>تشخيص المعمل 🩺</span>
            </button>
          </div>
        </div>

        {/* HIGH-DENSITY METRICS CARDS */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 mt-5">
          <div className="bg-slate-950/70 p-3.5 rounded-2xl border border-slate-800 flex items-center justify-between">
            <div>
              <span className="text-[11px] text-slate-400 font-bold block">إجمالي الأجهزة</span>
              <span className="text-lg font-black text-slate-100">{totalCount}</span>
            </div>
            <Monitor className="w-5 h-5 text-slate-500" />
          </div>

          <div className="bg-slate-950/70 p-3.5 rounded-2xl border border-emerald-500/30 flex items-center justify-between">
            <div>
              <span className="text-[11px] text-emerald-400 font-bold block">متصلة وجاهزة</span>
              <span className="text-lg font-black text-emerald-300">{onlineCount}</span>
            </div>
            <Wifi className="w-5 h-5 text-emerald-400 animate-pulse" />
          </div>

          <div className="bg-slate-950/70 p-3.5 rounded-2xl border border-rose-500/30 flex items-center justify-between">
            <div>
              <span className="text-[11px] text-rose-400 font-bold block">غير متصلة (Offline)</span>
              <span className="text-lg font-black text-rose-300">{offlineCount}</span>
            </div>
            <WifiOff className="w-5 h-5 text-rose-400" />
          </div>

          <div className="bg-slate-950/70 p-3.5 rounded-2xl border border-cyan-500/30 flex items-center justify-between">
            <div>
              <span className="text-[11px] text-cyan-400 font-bold block">مشغولة بالحصة</span>
              <span className="text-lg font-black text-cyan-300">{busyCount}</span>
            </div>
            <User className="w-5 h-5 text-cyan-400" />
          </div>

          <div className="bg-slate-950/70 p-3.5 rounded-2xl border border-amber-500/30 flex items-center justify-between">
            <div>
              <span className="text-[11px] text-amber-400 font-bold block">متاحة بدون طالب</span>
              <span className="text-lg font-black text-amber-300">{availableCount}</span>
            </div>
            <CheckCircle2 className="w-5 h-5 text-amber-400" />
          </div>

          <div className="bg-slate-950/70 p-3.5 rounded-2xl border border-purple-500/30 flex items-center justify-between">
            <div>
              <span className="text-[11px] text-purple-400 font-bold block">تنبيهات وتحديثات</span>
              <span className="text-lg font-black text-purple-300">{warningCount}</span>
            </div>
            <AlertTriangle className="w-5 h-5 text-purple-400" />
          </div>
        </div>

        {/* DOMAIN NAVIGATION TAB STRIP */}
        <div className="flex items-center gap-2 overflow-x-auto pt-5 mt-5 border-t border-slate-800 no-scrollbar">
          {[
            { id: 'list', name: '📊 جدول الأجهزة الشامل', desc: 'عرض تفصيلي كثيف وتحكم بالأجهزة' },
            { id: 'map', name: '🗺️ خريطة المعمل', desc: 'الترتيب البصري لحواسيب القاعة' },
            { id: 'multi_branch', name: '🏠 مراقبة الفروع من المنزل', desc: 'إشراف المدير عن بعد على معامل الفروع' },
            { id: 'wall', name: '🖥️ حائط الشاشات والعدسة', desc: 'بث الشاشات الحية والتكبير المباشر' },
            { id: 'remote_control', name: '🎮 التحكم والتقديم الذكي', desc: 'المساعدة التفاعلية وتحريك الماوس' },
            { id: 'student_sim', name: '💻 محاكي دخول الطالب', desc: 'تجربة كود الطالب (A001) ورفع الحضور' },
            { id: 'mobile_command', name: '📱 لوحة الموبايل', desc: 'تحكم سريع ومصمم للهواتف الذكية' },
            { id: 'installer_hub', name: '⚙️ تثبيت الـ Agent والربط', desc: 'توليد ملف PowerShell وترخيص Windows' },
            { id: 'exam_policy', name: '📝 وضع الاختبار المحمي', desc: 'حظر التطبيقات وتطبيق سياسة الامتحان' },
            { id: 'audit_log', name: '📜 سجل الأوامر والتدقيق', desc: 'أرشيف العمليات الإدارية الآمن' },
            { id: 'health', name: '🏥 عتاد الأجهزة والتطبيقات', desc: 'مراقبة الذاكرة والمعالج والتطبيقات' }
          ].map(tab => (
            <button
              key={tab.id}
              onClick={() => setMainTab(tab.id as any)}
              className={`px-4 py-2.5 rounded-2xl text-xs font-bold whitespace-nowrap transition-all flex items-center gap-2 shrink-0 ${
                mainTab === tab.id
                  ? 'bg-cyan-500 text-slate-950 shadow-lg font-black ring-2 ring-cyan-400/50'
                  : 'bg-slate-950/80 text-slate-400 hover:text-slate-200 hover:bg-slate-800 border border-slate-800'
              }`}
            >
              <span>{tab.name}</span>
            </button>
          ))}
        </div>
      </div>

      {/* ========================================================================= */}
      {/* TAB 1: DENSE DEVICES TABLE (جدول الأجهزة المتكامل) */}
      {/* ========================================================================= */}
      {mainTab === 'list' && (
        <div className="space-y-4 animate-fadeIn">
          {/* SEARCH & FILTER BAR */}
          <div className="bg-slate-900 border border-slate-800 p-4 rounded-2xl flex flex-col md:flex-row items-center justify-between gap-3 shadow-lg">
            <div className="relative flex-1 w-full">
              <Search className="w-4 h-4 text-slate-500 absolute right-3.5 top-3" />
              <input
                type="text"
                placeholder="ابحث باسم الجهاز، IP، اسم الطالب، أو الكود (LAB-A-01)..."
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
                className="w-full bg-slate-950 border border-slate-700/80 pr-10 pl-4 py-2 rounded-xl text-xs text-slate-100 focus:outline-none focus:border-cyan-400"
              />
            </div>

            <div className="flex items-center gap-2 w-full md:w-auto">
              <select
                value={statusFilter}
                onChange={e => setStatusFilter(e.target.value)}
                className="bg-slate-950 border border-slate-700/80 px-3 py-2 rounded-xl text-xs text-slate-200 focus:outline-none"
              >
                <option value="all">جميع الحالات</option>
                <option value="online">المتصلة فقط (Online)</option>
                <option value="offline">غير المتصلة (Offline)</option>
                <option value="busy">مشغولة بالطالب</option>
                <option value="locked">مقترنة/مقفلة</option>
              </select>

              <select
                value={labFilter}
                onChange={e => setLabFilter(e.target.value)}
                className="bg-slate-950 border border-slate-700/80 px-3 py-2 rounded-xl text-xs text-slate-200 focus:outline-none"
              >
                <option value="all">جميع المعامل</option>
                {labNames.map(lab => (
                  <option key={lab} value={lab}>
                    {lab}
                  </option>
                ))}
              </select>

              {selectedDeviceIds.length > 0 && (
                <button
                  onClick={() => setIsBulkCommandModalOpen(true)}
                  className="px-3 py-2 bg-amber-500 hover:bg-amber-400 text-slate-950 font-black text-xs rounded-xl flex items-center gap-1 shadow"
                >
                  <span>أوامر جماعية ({selectedDeviceIds.length})</span>
                </button>
              )}
            </div>
          </div>

          {/* DENSE INFORMATION TABLE */}
          <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden shadow-2xl">
            <div className="overflow-x-auto">
              <table className="w-full text-right text-xs">
                <thead className="bg-slate-950 text-slate-400 font-bold border-b border-slate-800 uppercase tracking-wider text-[11px]">
                  <tr>
                    <th className="p-3 text-center w-10">
                      <input
                        type="checkbox"
                        checked={selectedDeviceIds.length === filteredDevices.length && filteredDevices.length > 0}
                        onChange={e => {
                          if (e.target.checked) setSelectedDeviceIds(filteredDevices.map(d => d.id));
                          else setSelectedDeviceIds([]);
                        }}
                        className="rounded border-slate-700 text-cyan-500 focus:ring-0"
                      />
                    </th>
                    <th className="p-3">اسم الجهاز / المعرف</th>
                    <th className="p-3">المعمل والفرع</th>
                    <th className="p-3">الطالب الجالس حالياً</th>
                    <th className="p-3">الحالة والاتصال</th>
                    <th className="p-3">عنوان IP والنظام</th>
                    <th className="p-3">إصدار Agent والنبض</th>
                    <th className="p-3 text-center">الإجراءات والتحكم</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/80 text-slate-200 font-mono text-[11px]">
                  {filteredDevices.map(dev => {
                    const isSelected = selectedDeviceIds.includes(dev.id);
                    return (
                      <tr key={dev.id} className={`hover:bg-slate-800/50 transition-colors ${isSelected ? 'bg-cyan-950/30' : ''}`}>
                        <td className="p-3 text-center">
                          <input
                            type="checkbox"
                            checked={isSelected}
                            onChange={() => {
                              if (isSelected) setSelectedDeviceIds(selectedDeviceIds.filter(id => id !== dev.id));
                              else setSelectedDeviceIds([...selectedDeviceIds, dev.id]);
                            }}
                            className="rounded border-slate-700 text-cyan-500 focus:ring-0"
                          />
                        </td>

                        <td className="p-3 font-sans font-bold">
                          <div className="flex items-center gap-2">
                            <Monitor className={`w-4 h-4 ${dev.isOnline ? 'text-emerald-400' : 'text-slate-600'}`} />
                            <div>
                              <p className="text-slate-100">{dev.name}</p>
                              <span className="text-[10px] text-slate-400 font-mono">{dev.deviceId || dev.id}</span>
                            </div>
                          </div>
                        </td>

                        <td className="p-3 font-sans">
                          <p className="text-slate-200 font-bold">{dev.roomName || dev.labName || 'المعمل الرئيسي'}</p>
                          <p className="text-[10px] text-slate-400">
                            {branches.find(b => b.id === dev.branchId)?.name || 'الفرع الرئيسي'}
                          </p>
                        </td>

                        <td className="p-3 font-sans">
                          {dev.currentTraineeName ? (
                            <div className="bg-cyan-950/40 border border-cyan-500/30 p-1.5 rounded-xl">
                              <p className="text-cyan-300 font-bold flex items-center gap-1 text-[11px]">
                                <User className="w-3 h-3 text-cyan-400" />
                                {dev.currentTraineeName}
                              </p>
                              <span className="text-[9px] text-slate-400 block mt-0.5">
                                الكود: {dev.currentTraineeCode || 'A001'} • حضور مؤكد
                              </span>
                            </div>
                          ) : (
                            <span className="text-slate-500 italic">متاح (لا يوجد طالب)</span>
                          )}
                        </td>

                        <td className="p-3">
                          <span
                            className={`px-2 py-1 rounded-full text-[10px] font-bold flex items-center gap-1 w-max ${
                              dev.isOnline
                                ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/30'
                                : 'bg-rose-500/20 text-rose-300 border border-rose-500/30'
                            }`}
                          >
                            <span className={`w-1.5 h-1.5 rounded-full ${dev.isOnline ? 'bg-emerald-400 animate-ping' : 'bg-rose-500'}`} />
                            {dev.isOnline ? 'متصل (Online)' : 'غير متصل (Offline)'}
                          </span>
                        </td>

                        <td className="p-3">
                          <p className="text-slate-300 font-bold">{dev.ipAddress || '192.168.1.101'}</p>
                          <p className="text-[10px] text-slate-400">{dev.os || 'Windows 11 Pro'}</p>
                        </td>

                        <td className="p-3">
                          <p className="text-cyan-300 font-bold">{dev.agentVersion || 'v2.4.1'}</p>
                          <p className="text-[10px] text-slate-400">
                            {dev.lastHeartbeat ? new Date(dev.lastHeartbeat).toLocaleTimeString('ar-EG') : 'منذ قليل'}
                          </p>
                        </td>

                        <td className="p-3 text-center">
                          <div className="flex items-center justify-center gap-1">
                            <button
                              onClick={() => handleSendCommand(dev.id, dev.status === 'locked' ? 'unlock' : 'lock')}
                              className={`p-1.5 rounded-lg border transition-all ${
                                dev.status === 'locked'
                                  ? 'bg-emerald-600 hover:bg-emerald-500 text-white border-emerald-400'
                                  : 'bg-rose-950/60 hover:bg-rose-600 text-rose-300 hover:text-white border-rose-500/30'
                              }`}
                              title={dev.status === 'locked' ? 'فتح قفل الجهاز' : 'قفل الجهاز'}
                            >
                              {dev.status === 'locked' ? <Unlock className="w-3.5 h-3.5" /> : <Lock className="w-3.5 h-3.5" />}
                            </button>

                            <button
                              onClick={() => handleSendCommand(dev.id, 'restart')}
                              className="p-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-amber-300 border border-slate-700"
                              title="إعادة تشغيل الجهاز"
                            >
                              <RotateCcw className="w-3.5 h-3.5" />
                            </button>

                            <button
                              onClick={() => {
                                setRemoteControlDevice(dev);
                                setMainTab('remote_control');
                              }}
                              className="p-1.5 rounded-lg bg-cyan-600/20 hover:bg-cyan-600 text-cyan-300 hover:text-slate-950 border border-cyan-500/30"
                              title="التحكم المباشر والمساعدة عن بعد"
                            >
                              <MousePointer className="w-3.5 h-3.5" />
                            </button>

                            <button
                              onClick={() => handleSessionCleanup(dev.id)}
                              className="p-1.5 rounded-lg bg-purple-600/20 hover:bg-purple-600 text-purple-300 hover:text-white border border-purple-500/30"
                              title="تنظيف ملفات الجلسة والذاكرة المؤقتة"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* TAB 2: VISUAL LAB MAP VIEW (خريطة المعمل) */}
      {/* ========================================================================= */}
      {mainTab === 'map' && (
        <div className="space-y-6 animate-fadeIn">
          <div className="bg-slate-900 border border-slate-800 p-6 rounded-3xl shadow-2xl">
            <div className="flex flex-col sm:flex-row items-center justify-between gap-4 border-b border-slate-800 pb-4 mb-6">
              <div>
                <h3 className="font-black text-slate-100 text-base flex items-center gap-2">
                  🗺️ خريطة أجهزة القاعة والمعمل الحية (Live Lab Visual Grid)
                </h3>
                <p className="text-xs text-slate-400 mt-0.5">
                  عرض الترتيب المكاني للأجهزة بالقاعة لمعرفة الطالب الجالس، حالة الاتصال، ونشاط كل حاسوب فورياً.
                </p>
              </div>

              {/* Status Legend */}
              <div className="flex items-center gap-3 text-[11px] font-bold bg-slate-950 p-2 rounded-2xl border border-slate-800">
                <span className="flex items-center gap-1.5 text-emerald-400">
                  <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" /> متاح
                </span>
                <span className="flex items-center gap-1.5 text-cyan-400">
                  <span className="w-2.5 h-2.5 rounded-full bg-cyan-500" /> طالب نَشِط
                </span>
                <span className="flex items-center gap-1.5 text-rose-400">
                  <span className="w-2.5 h-2.5 rounded-full bg-rose-500" /> مقفل / غائب
                </span>
                <span className="flex items-center gap-1.5 text-slate-500">
                  <span className="w-2.5 h-2.5 rounded-full bg-slate-600" /> غير متصل
                </span>
              </div>
            </div>

            {/* Visual Computer Grid Layout */}
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
              {filteredDevices.map(dev => {
                const isOnline = dev.isOnline;
                const hasStudent = !!dev.currentTraineeName;
                const isLocked = dev.status === 'locked';

                return (
                  <div
                    key={dev.id}
                    onClick={() => setInspectDevice(dev)}
                    className={`p-4 rounded-2xl border transition-all cursor-pointer relative overflow-hidden group ${
                      !isOnline
                        ? 'bg-slate-950/60 border-slate-800 text-slate-500'
                        : isLocked
                        ? 'bg-rose-950/30 border-rose-500/40 text-rose-200'
                        : hasStudent
                        ? 'bg-cyan-950/40 border-cyan-500/40 text-cyan-200 shadow-lg ring-1 ring-cyan-500/30'
                        : 'bg-emerald-950/30 border-emerald-500/30 text-emerald-200'
                    }`}
                  >
                    <div className="flex items-center justify-between mb-2">
                      <span className="font-mono font-black text-xs text-slate-100">{dev.name}</span>
                      <span
                        className={`w-2.5 h-2.5 rounded-full ${
                          !isOnline ? 'bg-slate-600' : isLocked ? 'bg-rose-500' : hasStudent ? 'bg-cyan-400 animate-pulse' : 'bg-emerald-400'
                        }`}
                      />
                    </div>

                    <div className="flex items-center gap-2 my-2">
                      <Monitor className="w-7 h-7 text-slate-300" />
                      <div className="overflow-hidden">
                        <p className="text-xs font-bold truncate text-slate-100">{dev.currentTraineeName || 'متاح للحضور'}</p>
                        <p className="text-[10px] text-slate-400 font-mono">
                          {hasStudent ? `كود: ${dev.currentTraineeCode || 'A001'}` : dev.ipAddress}
                        </p>
                      </div>
                    </div>

                    <div className="pt-2 border-t border-slate-800/80 flex items-center justify-between text-[10px]">
                      <span className="text-slate-400">{dev.roomName || 'المعمل 1'}</span>
                      <span className="font-mono text-cyan-400 font-bold">{dev.agentVersion || 'v2.4'}</span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* TAB 3: MULTI-BRANCH REMOTE MONITORING (المراقبة من المنزل) */}
      {/* ========================================================================= */}
      {mainTab === 'multi_branch' && (
        <div className="space-y-6 animate-fadeIn">
          <div className="bg-gradient-to-r from-slate-900 via-indigo-950/40 to-slate-900 border border-indigo-500/30 rounded-3xl p-6 shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-800 pb-4 mb-6">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-2xl bg-indigo-500/20 border border-indigo-500/40 flex items-center justify-center text-indigo-300 font-bold">
                  <Globe className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-black text-slate-100 text-base">
                    شاشة الإشراف والمراقبة المباشرة للفروع عن بعد (Remote Executive Dashboard) 🏠
                  </h3>
                  <p className="text-xs text-slate-400">
                    تسمح لمدير المركز والمشرف بمتابعة حالة كافة المعامل والأجهزة بجميع الفروع من المنزل أو الموبايل لحظياً.
                  </p>
                </div>
              </div>
            </div>

            {/* Branch Cards Summary */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {branches.map(branch => {
                const branchDevs = devices.filter(d => d.branchId === branch.id);
                const bOnline = branchDevs.filter(d => d.isOnline).length;
                const bOffline = branchDevs.filter(d => !d.isOnline).length;

                return (
                  <div key={branch.id} className="bg-slate-950 border border-slate-800 rounded-2xl p-5 space-y-4">
                    <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                      <div>
                        <h4 className="font-black text-slate-100 text-sm flex items-center gap-2">
                          <Building className="w-4 h-4 text-indigo-400" />
                          {branch.name}
                        </h4>
                        <p className="text-[10px] text-slate-400">{branch.address || 'فرع معتمد لمركز النجاح'}</p>
                      </div>
                      <span className="text-xs font-mono font-bold bg-indigo-500/20 text-indigo-300 px-2.5 py-1 rounded-xl border border-indigo-500/30">
                        {branchDevs.length} حاسوب معملي
                      </span>
                    </div>

                    <div className="grid grid-cols-3 gap-3 text-center">
                      <div className="bg-emerald-950/30 p-2.5 rounded-xl border border-emerald-500/30">
                        <span className="text-[10px] text-emerald-400 font-bold block">متصل Online</span>
                        <span className="text-base font-black text-emerald-300">{bOnline}</span>
                      </div>
                      <div className="bg-rose-950/30 p-2.5 rounded-xl border border-rose-500/30">
                        <span className="text-[10px] text-rose-400 font-bold block">غير متصل Offline</span>
                        <span className="text-base font-black text-rose-300">{bOffline}</span>
                      </div>
                      <div className="bg-cyan-950/30 p-2.5 rounded-xl border border-cyan-500/30">
                        <span className="text-[10px] text-cyan-400 font-bold block">نسبة الاستقرار</span>
                        <span className="text-base font-black text-cyan-300">
                          {branchDevs.length > 0 ? Math.round((bOnline / branchDevs.length) * 100) : 100}%
                        </span>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* TAB 4: REMOTE SCREEN WALL & MAGNIFIER (حائط الشاشات والعدسة) */}
      {/* ========================================================================= */}
      {mainTab === 'wall' && (
        <div className="space-y-6 animate-fadeIn">
          <div className="bg-slate-900 border border-slate-800 p-6 rounded-3xl shadow-2xl space-y-4">
            <div className="flex flex-col sm:flex-row items-center justify-between gap-4 border-b border-slate-800 pb-4">
              <div>
                <h3 className="font-black text-slate-100 text-base flex items-center gap-2">
                  🖥️ حائط بث شاشات الطلاب المباشر والعدسة المكبرة (Screen Wall Grid)
                </h3>
                <p className="text-xs text-slate-400 mt-0.5">
                  عرض حاد وعالي الدقة لشاشات أجهزة الطلاب بالمعمل مع أداة العدسة المكبرة (Magnifier 2.5x) لتكبير الأكواد دون التأثير على الطالب.
                </p>
              </div>

              {/* Magnifier Zoom Control Selector */}
              <div className="flex items-center gap-2 bg-slate-950 p-1.5 rounded-2xl border border-slate-800">
                <span className="text-xs font-bold text-slate-400 mr-2">مستوى التكبير:</span>
                {[2, 2.5, 3].map(z => (
                  <button
                    key={z}
                    onClick={() => setMagnifierZoom(z)}
                    className={`px-3 py-1 rounded-xl text-xs font-bold font-mono transition-all ${
                      magnifierZoom === z ? 'bg-amber-500 text-slate-950 shadow-md font-black' : 'text-slate-400 hover:text-white'
                    }`}
                  >
                    {z}x
                  </button>
                ))}
              </div>
            </div>

            {/* SCREEN GRID WALL */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {filteredDevices.map(dev => (
                <div
                  key={dev.id}
                  className="bg-slate-950 border border-slate-800 rounded-2xl overflow-hidden shadow-lg group relative"
                >
                  <div className="p-3 bg-slate-900 border-b border-slate-800 flex items-center justify-between text-xs">
                    <span className="font-bold text-slate-100 flex items-center gap-2">
                      <Monitor className="w-4 h-4 text-cyan-400" />
                      {dev.name} ({dev.currentTraineeName || 'متاح'})
                    </span>
                    <span className="text-[10px] font-mono text-emerald-400 font-bold">1080p Live</span>
                  </div>

                  {/* Screenshot / Screen Render with Magnifier Interaction */}
                  <div
                    className="relative aspect-video bg-slate-950 flex items-center justify-center overflow-hidden cursor-crosshair"
                    onMouseMove={e => {
                      const rect = e.currentTarget.getBoundingClientRect();
                      const x = Math.round(((e.clientX - rect.left) / rect.width) * 100);
                      const y = Math.round(((e.clientY - rect.top) / rect.height) * 100);
                      setWallMagnifierDev(dev);
                      setWallMagnifierPos({ x, y });
                    }}
                    onMouseLeave={() => setWallMagnifierDev(null)}
                  >
                    <img
                      src={dev.lastScreenshotUrl || 'data:image/svg+xml;base64,...'}
                      alt={dev.name}
                      className="w-full h-full object-cover"
                    />

                    {/* Magnifier Lens Overlay on Hover */}
                    {wallMagnifierDev?.id === dev.id && (
                      <div
                        className="absolute w-40 h-40 rounded-full border-4 border-amber-400 shadow-2xl pointer-events-none overflow-hidden z-30 bg-slate-900"
                        style={{
                          left: `calc(${wallMagnifierPos.x}% - 80px)`,
                          top: `calc(${wallMagnifierPos.y}% - 80px)`
                        }}
                      >
                        <div
                          className="w-full h-full relative"
                          style={{
                            transform: `scale(${magnifierZoom})`,
                            transformOrigin: `${wallMagnifierPos.x}% ${wallMagnifierPos.y}%`
                          }}
                        >
                          <img src={dev.lastScreenshotUrl} alt="magnified" className="w-full h-full object-cover" />
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* TAB 5: STUDENT AGENT LOCK SCREEN SIMULATOR (محاكي دخول الطالب) */}
      {/* ========================================================================= */}
      {mainTab === 'student_sim' && (
        <div className="space-y-6 animate-fadeIn">
          <div className="bg-gradient-to-r from-slate-950 via-slate-900 to-slate-950 border border-cyan-500/30 rounded-3xl p-8 shadow-2xl max-w-3xl mx-auto text-center space-y-6">
            <div className="w-16 h-16 rounded-3xl bg-cyan-500/20 border border-cyan-500/40 flex items-center justify-center text-cyan-300 mx-auto shadow-xl">
              <KeyRound className="w-8 h-8 animate-pulse" />
            </div>

            <div>
              <h2 className="text-xl font-black text-slate-100">شاشة البدء والقفل لـ Nagah Windows Agent 🔐</h2>
              <p className="text-xs text-slate-400 mt-1">
                الشاشة المباشرة البسيطة التي تظهر لجهاز الطالب فور تشغيل ويندوز بالمعمل قبل السماح بالدخول.
              </p>
            </div>

            {/* Lock Screen Form Simulation */}
            <div className="bg-slate-900/90 border border-slate-700/80 p-6 rounded-2xl max-w-md mx-auto space-y-4 shadow-inner">
              <div className="text-right">
                <label className="text-xs font-bold text-slate-300 block mb-1">رمز كود الطالب (Student Code):</label>
                <input
                  type="text"
                  placeholder="أدخل الكود مثل: A001 أو Z999"
                  value={simStudentCode}
                  onChange={e => setSimStudentCode(e.target.value.toUpperCase())}
                  className="w-full bg-slate-950 border border-cyan-500/40 px-4 py-3 rounded-xl text-center text-base font-mono font-black text-amber-300 focus:outline-none tracking-widest"
                />
              </div>

              <div className="text-right">
                <label className="text-xs font-bold text-slate-300 block mb-1">اختر الجهاز المحاكى بالمعمل:</label>
                <select
                  value={simSelectedDeviceId}
                  onChange={e => setSimSelectedDeviceId(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-700 px-3 py-2.5 rounded-xl text-xs text-slate-200"
                >
                  {devices.map(d => (
                    <option key={d.id} value={d.id}>
                      {d.name} ({d.deviceId})
                    </option>
                  ))}
                </select>
              </div>

              <button
                onClick={handleSimulateStudentLogin}
                disabled={simIsLoggingIn}
                className="w-full py-3 bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-black text-sm rounded-xl transition-all shadow-lg flex items-center justify-center gap-2"
              >
                {simIsLoggingIn ? 'جاري التحقق وتسجيل الحضور...' : 'تسجيل دخول فتح جهاز المعمل 🚀'}
              </button>

              {simLoginResult && (
                <div
                  className={`p-4 rounded-xl text-xs text-right space-y-1.5 animate-fadeIn ${
                    simLoginResult.error ? 'bg-rose-950/40 border border-rose-500/30 text-rose-300' : 'bg-emerald-950/40 border border-emerald-500/30 text-emerald-300'
                  }`}
                >
                  {simLoginResult.error ? (
                    <p className="font-bold">{simLoginResult.error}</p>
                  ) : (
                    <>
                      <p className="font-bold text-emerald-200">✅ تم إثبات حضور الطالب: {simLoginResult.trainee?.fullName}</p>
                      <p className="text-[11px] text-slate-300">
                        الدورة: {simLoginResult.courseName} • المجموعة: {simLoginResult.groupName}
                      </p>
                      <p className="text-[10px] text-emerald-400 font-mono">📱 تم إرسال إشعار للوالد: STUDENT_ARRIVED</p>
                    </>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* TAB 6: AGENT INSTALLER & SCRIPT HUB (تثبيت الـ Agent والربط) */}
      {/* ========================================================================= */}
      {mainTab === 'installer_hub' && (
        <div className="space-y-6 animate-fadeIn">
          <div className="bg-slate-900 border border-slate-800 p-6 rounded-3xl shadow-2xl space-y-6">
            <div className="border-b border-slate-800 pb-4">
              <h3 className="font-black text-slate-100 text-base flex items-center gap-2">
                ⚙️ مركز تثبيت وترخيص Windows Agent بالمعمل (Agent Setup & Enrollment Hub)
              </h3>
              <p className="text-xs text-slate-400 mt-1">
                توليد ملف التثبيت التلقائي (PowerShell Script) الجاهز للتشغيل على حواسيب المعمل للربط المباشر مع المنصة.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="text-xs font-bold text-slate-300 block mb-1">اختر الفرع للترخيص:</label>
                <select
                  value={installerBranchId}
                  onChange={e => setInstallerBranchId(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-700 px-3 py-2.5 rounded-xl text-xs text-slate-200"
                >
                  {branches.map(b => (
                    <option key={b.id} value={b.id}>
                      {b.name}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="text-xs font-bold text-slate-300 block mb-1">اسم المعمل والقاعة:</label>
                <input
                  type="text"
                  value={installerLabName}
                  onChange={e => setInstallerLabName(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-700 px-3 py-2.5 rounded-xl text-xs text-slate-200"
                />
              </div>
            </div>

            <div className="bg-slate-950 border border-slate-800 p-4 rounded-2xl relative space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-cyan-400 font-mono">NagahLabAgentSetup.ps1 (PowerShell Script)</span>
                <button
                  onClick={() => {
                    navigator.clipboard.writeText(generatedPs1Script);
                    setCopiedScript(true);
                    showToast('تم نسخ ملف تثبيت Windows Agent للذاكرة 📋', 'success');
                    setTimeout(() => setCopiedScript(false), 3000);
                  }}
                  className="px-3 py-1 bg-cyan-600 hover:bg-cyan-500 text-white text-xs font-bold rounded-lg flex items-center gap-1"
                >
                  <Copy className="w-3.5 h-3.5" />
                  <span>{copiedScript ? 'تم النسخ!' : 'نسخ السكريبت'}</span>
                </button>
              </div>

              <pre className="text-[11px] font-mono text-slate-300 bg-slate-900 p-4 rounded-xl max-h-64 overflow-y-auto whitespace-pre-wrap select-text border border-slate-800">
                {generatedPs1Script}
              </pre>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* TAB 7: AUDIT LOG (سجل الأوامر والتدقيق) */}
      {/* ========================================================================= */}
      {mainTab === 'audit_log' && (
        <div className="space-y-4 animate-fadeIn">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 shadow-2xl">
            <h3 className="font-black text-slate-100 text-base mb-4 flex items-center gap-2">
              📜 سجل تدقيق وتوثيق أوامر الأجهزة (Device Command Audit Log)
            </h3>

            {isLoadingAudit ? (
              <p className="text-xs text-slate-400 text-center py-8">جاري تحميل سجل الأوامر...</p>
            ) : (
              <div className="space-y-2 max-h-96 overflow-y-auto">
                {auditLogs.map(log => (
                  <div key={log.id} className="p-3 bg-slate-950 border border-slate-800 rounded-xl text-xs flex items-center justify-between">
                    <div>
                      <p className="font-bold text-slate-200">{log.action || log.commandType}</p>
                      <p className="text-[10px] text-slate-400">{log.details}</p>
                    </div>
                    <span className="text-[10px] font-mono text-cyan-400">{new Date(log.timestamp).toLocaleString('ar-EG')}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* BULK COMMAND MODAL */}
      {isBulkCommandModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/80 backdrop-blur-md animate-fadeIn">
          <div className="bg-slate-900 border border-slate-800 rounded-3xl p-6 max-w-md w-full text-slate-100 space-y-4 shadow-2xl">
            <h3 className="font-black text-base text-slate-100 border-b border-slate-800 pb-3">
              تنفيذ أمر جماعي على {selectedDeviceIds.length} جهاز معملي ⚡
            </h3>

            <div className="space-y-3">
              <div>
                <label className="text-xs font-bold text-slate-300 block mb-1">اختر نوع الأمر الجماعي:</label>
                <select
                  value={bulkCommandType}
                  onChange={e => setBulkCommandType(e.target.value as any)}
                  className="w-full bg-slate-950 border border-slate-700 px-3 py-2 rounded-xl text-xs text-slate-200"
                >
                  <option value="lock">🔒 قفل الشاشات والملاحة</option>
                  <option value="unlock">🔓 فتح قفل الأجهزة</option>
                  <option value="restart">🔄 إعادة تشغيل الحواسيب (Reboot)</option>
                  <option value="message">💬 إرسال رسالة تنبيهية فورية</option>
                  <option value="cleanup">🧹 تنظيف الملفات المؤقتة والجلسة</option>
                </select>
              </div>

              {bulkCommandType === 'message' && (
                <div>
                  <label className="text-xs font-bold text-slate-300 block mb-1">نص الرسالة التنبيهية:</label>
                  <input
                    type="text"
                    value={bulkCommandMessage}
                    onChange={e => setBulkCommandMessage(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-700 px-3 py-2 rounded-xl text-xs text-slate-100"
                  />
                </div>
              )}
            </div>

            <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-800">
              <button
                onClick={handleRunBulkCommand}
                className="px-4 py-2 bg-amber-500 hover:bg-amber-400 text-slate-950 font-black text-xs rounded-xl shadow"
              >
                تأكيد وتنفيذ للأجهزة المختارة
              </button>
              <button
                onClick={() => setIsBulkCommandModalOpen(false)}
                className="px-4 py-2 bg-slate-800 text-slate-300 text-xs font-bold rounded-xl"
              >
                إلغاء
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
