const fs = require('fs');
const path = require('path');

const viewsDir = 'src/views';
const files = fs.readdirSync(viewsDir).filter(f => f.endsWith('.tsx'));

for (const file of files) {
  const filePath = path.join(viewsDir, file);
  let content = fs.readFileSync(filePath, 'utf-8');
  
  content = content.replace(/cloudDb\.getAllTrainees\(\)/g, "api.getTrainees()");
  content = content.replace(/cloudDb\.getAllCourses\(\)/g, "api.getCourses()");
  content = content.replace(/cloudDb\.getAllGroups\(\)/g, "api.getGroups()");
  content = content.replace(/cloudDb\.getAllTrainers\(\)/g, "api.getTrainers()");
  content = content.replace(/cloudDb\.getAllBranches\(\)/g, "api.getBranches()");
  
  fs.writeFileSync(filePath, content, 'utf-8');
}

console.log("Views updated to use api.* instead of cloudDb.getAll*");
