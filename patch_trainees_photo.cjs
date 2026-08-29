const fs = require('fs');
let code = fs.readFileSync('src/views/TraineesView.tsx', 'utf8');

const replacementHandlePhoto = `  const handlePhotoSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 3 * 1024 * 1024) {
      showToast('حجم الصورة يجب أن لا يتعدى 3 ميجابايت', 'warning');
      return;
    }
    
    // Instead of saving base64 directly, upload it
    const reader = new FileReader();
    reader.onload = async () => {
      try {
        const base64Data = reader.result as string;
        const res = await fetch('/api/upload', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ fileData: base64Data, fileName: file.name })
        });
        const data = await res.json();
        if (res.ok && data.success) {
          setFormData((prev: any) => ({ ...prev, photoUrl: data.url }));
        } else {
          setFormData((prev: any) => ({ ...prev, photoUrl: base64Data }));
        }
      } catch(e) {
        setFormData((prev: any) => ({ ...prev, photoUrl: reader.result as string }));
      }
    };
    reader.readAsDataURL(file);
  };`;

code = code.replace(/  const handlePhotoSelect = \(e: React\.ChangeEvent<HTMLInputElement>\) => \{[\s\S]*?reader\.readAsDataURL\(file\);\n  \};/, replacementHandlePhoto);

const cropperSavePattern = /onSavePhoto=\{\(finalPhoto\) => \{\n\s*setFormData\(\(prev: any\) => \(\{ \.\.\.prev, photoUrl: finalPhoto \}\)\);\n\s*showToast\('تمت معالجة وحفظ صورة المتدرب بنجاح ✨', 'success'\);\n\s*\}\}/g;

const replacementCropperSave = `onSavePhoto={async (finalPhoto) => {
          try {
            const res = await fetch('/api/upload', {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ fileData: finalPhoto, fileName: 'cropped-photo.jpg' })
            });
            const data = await res.json();
            if (res.ok && data.success) {
              setFormData((prev: any) => ({ ...prev, photoUrl: data.url }));
            } else {
              setFormData((prev: any) => ({ ...prev, photoUrl: finalPhoto }));
            }
          } catch(e) {
            setFormData((prev: any) => ({ ...prev, photoUrl: finalPhoto }));
          }
          showToast('تمت معالجة وحفظ صورة المتدرب بنجاح ✨', 'success');
        }}`;

code = code.replace(cropperSavePattern, replacementCropperSave);

fs.writeFileSync('src/views/TraineesView.tsx', code);
