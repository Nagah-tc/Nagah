import fs from 'fs';
const db = JSON.parse(fs.readFileSync('./data/database.json', 'utf8'));

db.courses.forEach(c => {
    if (c.feeAmount === 500) {
        c.feeAmount = c.branchId === 'branch-2' ? 250 : 200;
        console.log(`Updated course ${c.name} (${c.id}) fee to ${c.feeAmount}`);
    }
});

db.groups = db.groups || [];
db.groups.forEach(g => {
    if (g.feeAmount === 500) {
        g.feeAmount = g.branchId === 'branch-2' ? 250 : 200;
        console.log(`Updated group ${g.name} (${g.id}) fee to ${g.feeAmount}`);
    }
});

db.trainees.forEach(t => {
    if (t.feeAmount === 500 && t.branchId === 'branch-1') {
        t.feeAmount = 200;
        t.netAmount = t.feeAmount - (t.discountAmount || 0);
        t.remainingAmount = t.netAmount - (t.paidAmount || 0);
        console.log(`Updated trainee ${t.fullName} (${t.id}) fee to 200`);
    }
});

fs.writeFileSync('./data/database.json', JSON.stringify(db, null, 2));
