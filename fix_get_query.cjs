const fs = require('fs');

let content = fs.readFileSync('server/routes.ts', 'utf-8');

const replacement = `    const branchId = req.query.branchId as string;
    const courseId = req.query.courseId as string;
    const groupId = req.query.groupId as string;
    const trainerId = req.query.trainerId as string;
    const status = req.query.status as string;
    const search = req.query.search as string;`;

content = content.replace(/const \{ branchId, courseId, groupId, trainerId, status, search \} = req\.query;/g, replacement);

fs.writeFileSync('server/routes.ts', content, 'utf-8');
console.log("Fixed req.query types in GET /trainees");
