const fs = require('fs');
let code = fs.readFileSync('src/views/SettingsView.tsx', 'utf8');

// 1. Add Branding tab to state
code = code.replace(/useState\<'backup_migration' \| 'general' \| 'roles_permissions' \| 'users' \| 'reset'\>\('backup_migration'\)/, `useState<'backup_migration' | 'general' | 'branding' | 'roles_permissions' | 'users' | 'reset'>('backup_migration')`);

// 2. Add Branding tab button
const generalTabBtn = `{/* General Center Settings */}`;
const brandingTabBtn = `<button
            onClick={() => setActiveMainTab('branding')}
            className={\`px-4 py-3 text-sm font-bold flex items-center gap-2 border-b-2 transition-colors \${
              activeMainTab === 'branding'
                ? 'border-amber-500 text-amber-400 bg-amber-500/10'
                : 'border-transparent text-slate-400 hover:text-slate-300 hover:bg-slate-800'
            }\`}
          >
            <ShieldCheck className="w-4 h-4" />
            الهوية والأختام
          </button>`;
          
code = code.replace(/<button\s+onClick=\{\(\) => setActiveMainTab\('general'\)\}[\s\S]*?الإعدادات العامة\s*<\/button>/, (match) => {
  return match + "\n" + brandingTabBtn;
});

// 3. Add Branding section UI
const brandingSection = `
      {/* TAB: Branding & Official Seals */}
      {activeMainTab === 'branding' && (
        <div className="space-y-6 animate-fadeIn">
          <div className="bg-slate-900 border border-slate-700 rounded-3xl p-6 shadow-xl relative overflow-hidden">
            <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-amber-500 to-yellow-500"></div>
            <div className="flex items-center gap-3 mb-6">
              <div className="p-3 bg-amber-500/20 text-amber-400 rounded-2xl">
                <ShieldCheck className="w-6 h-6" />
              </div>
              <div>
                <h3 className="text-xl font-black text-white">الهوية البصرية والأختام الرسمية</h3>
                <p className="text-sm text-slate-400 mt-1">
                  محرك الختم الرقمي الموحد (Centralized Branding Engine). سيتم دمج الختم والتوقيعات كعلامة مائية ونقش رسمي على كافة الإيصالات والشهادات.
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              {/* Seal Image Upload */}
              <div className="space-y-4 bg-slate-950/40 p-5 rounded-2xl border border-slate-800">
                <div>
                  <label className="text-sm font-bold text-slate-200 block mb-2">الختم الرسمي الشفاف (PNG)</label>
                  <p className="text-[10px] text-slate-500 mb-4">يُفضل خلفية شفافة وتصميم أحادي أو مزدوج اللون للحصول على أفضل دمج (Multiply Blend).</p>
                  
                  <div className="flex flex-col items-center justify-center border-2 border-dashed border-slate-700 hover:border-amber-500 rounded-2xl p-6 bg-slate-900 transition-colors relative group">
                    {settings.sealImageUrl ? (
                      <div className="relative">
                        <img src={settings.sealImageUrl} alt="الختم" className="h-32 object-contain mix-blend-screen opacity-90" />
                        <button 
                          onClick={() => setSettings({...settings, sealImageUrl: undefined})}
                          className="absolute -top-3 -right-3 bg-red-600 hover:bg-red-500 text-white p-1 rounded-full shadow-lg"
                        >
                          <X className="w-4 h-4" />
                        </button>
                      </div>
                    ) : (
                      <>
                        <Upload className="w-8 h-8 text-slate-500 mb-2 group-hover:text-amber-400 transition-colors" />
                        <span className="text-xs text-slate-400">انقر لرفع صورة الختم</span>
                      </>
                    )}
                    <input 
                      type="file" 
                      accept="image/png" 
                      className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                      onChange={async (e) => {
                        const file = e.target.files?.[0];
                        if (file) {
                          const reader = new FileReader();
                          reader.onload = async () => {
                            try {
                              const res = await fetch('/api/upload', {
                                method: 'POST',
                                headers: { 'Content-Type': 'application/json' },
                                body: JSON.stringify({ fileData: reader.result, fileName: file.name })
                              });
                              const data = await res.json();
                              if (res.ok && data.success) {
                                setSettings(s => ({...s, sealImageUrl: data.url}));
                              }
                            } catch(err) {}
                          };
                          reader.readAsDataURL(file);
                        }
                      }}
                    />
                  </div>
                </div>
              </div>

              {/* Signature Image Upload */}
              <div className="space-y-4 bg-slate-950/40 p-5 rounded-2xl border border-slate-800">
                <div>
                  <label className="text-sm font-bold text-slate-200 block mb-2">توقيع المدير المعتمد (PNG)</label>
                  <p className="text-[10px] text-slate-500 mb-4">يُطبع آلياً على إفادات المدربين والشهادات لضمان الموثوقية.</p>
                  
                  <div className="flex flex-col items-center justify-center border-2 border-dashed border-slate-700 hover:border-amber-500 rounded-2xl p-6 bg-slate-900 transition-colors relative group">
                    {settings.signatureImageUrl ? (
                      <div className="relative">
                        <img src={settings.signatureImageUrl} alt="التوقيع" className="h-20 object-contain invert opacity-90" />
                        <button 
                          onClick={() => setSettings({...settings, signatureImageUrl: undefined})}
                          className="absolute -top-3 -right-3 bg-red-600 hover:bg-red-500 text-white p-1 rounded-full shadow-lg"
                        >
                          <X className="w-4 h-4" />
                        </button>
                      </div>
                    ) : (
                      <>
                        <Upload className="w-8 h-8 text-slate-500 mb-2 group-hover:text-amber-400 transition-colors" />
                        <span className="text-xs text-slate-400">انقر لرفع صورة التوقيع</span>
                      </>
                    )}
                    <input 
                      type="file" 
                      accept="image/png" 
                      className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                      onChange={async (e) => {
                        const file = e.target.files?.[0];
                        if (file) {
                          const reader = new FileReader();
                          reader.onload = async () => {
                            try {
                              const res = await fetch('/api/upload', {
                                method: 'POST',
                                headers: { 'Content-Type': 'application/json' },
                                body: JSON.stringify({ fileData: reader.result, fileName: file.name })
                              });
                              const data = await res.json();
                              if (res.ok && data.success) {
                                setSettings(s => ({...s, signatureImageUrl: data.url}));
                              }
                            } catch(err) {}
                          };
                          reader.readAsDataURL(file);
                        }
                      }}
                    />
                  </div>
                </div>
              </div>
              
              <div className="md:col-span-2 space-y-4 bg-slate-950/40 p-5 rounded-2xl border border-slate-800">
                <h4 className="text-sm font-bold text-slate-200">إعدادات توثيق المستندات والتحقق (QR Code)</h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="text-xs text-slate-400 block mb-1">اسم مدير المؤسسة (يُطبع أسفل التوقيع)</label>
                    <input
                      type="text"
                      value={settings.managerName || ''}
                      onChange={e => setSettings(s => ({ ...s, managerName: e.target.value }))}
                      className="w-full bg-slate-800 border border-slate-700 rounded-xl p-3 text-sm text-white focus:border-amber-500 focus:ring-1 focus:ring-amber-500 transition-all outline-none"
                      placeholder="مثال: د. أحمد محمد"
                    />
                  </div>
                  <div>
                    <label className="text-xs text-slate-400 block mb-1">رابط التحقق من الشهادات (لرمز الـ QR)</label>
                    <input
                      type="url"
                      value={settings.qrCodeVerificationUrl || ''}
                      onChange={e => setSettings(s => ({ ...s, qrCodeVerificationUrl: e.target.value }))}
                      className="w-full bg-slate-800 border border-slate-700 rounded-xl p-3 text-sm text-white text-left font-mono focus:border-amber-500 focus:ring-1 focus:ring-amber-500 transition-all outline-none"
                      placeholder="https://verify.example.com"
                      dir="ltr"
                    />
                  </div>
                </div>
              </div>
            </div>

            <div className="mt-6 flex justify-end">
              <button
                onClick={handleSaveSettings}
                className="px-6 py-3 bg-amber-500 hover:bg-amber-600 text-slate-950 font-bold rounded-xl shadow-lg transition-all flex items-center gap-2"
              >
                <Save className="w-5 h-5" />
                حفظ الهوية البصرية
              </button>
            </div>
          </div>
        </div>
      )}
`;

code = code.replace(/\{\/\* TAB 2: General Center Settings \*\/\}/, brandingSection + "\n      {/* TAB 2: General Center Settings */}");

fs.writeFileSync('src/views/SettingsView.tsx', code);
