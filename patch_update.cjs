const fs = require('fs');
let code = fs.readFileSync('src/views/TraineesView.tsx', 'utf8');

const replacement = `  const handleSaveEditTrainee = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeTrainee) return;

    try {
      const currentPaid = activeTrainee.paidAmount || 0;
      const netAmt = (formData.feeAmount || 0) - (formData.discountAmount || 0);
      const remainingAmt = netAmt - currentPaid;

      const res = await api.updateTrainee(activeTrainee.id, {
        ...formData,
        netAmount: netAmt,
        remainingAmount: remainingAmt,
        updatedByUserId: user?.id,
        updatedByUserName: user?.fullName
      });`;

code = code.replace(/  const handleSaveEditTrainee = async \(e: React.FormEvent\) => \{\n    e.preventDefault\(\);\n    if \(\!activeTrainee\) return;\n\n    try \{\n      const res = await api.updateTrainee\(activeTrainee.id, \{\n        \.\.\.formData,\n        updatedByUserId: user\?\.id,\n        updatedByUserName: user\?\.fullName\n      \}\);/, replacement);

fs.writeFileSync('src/views/TraineesView.tsx', code);
