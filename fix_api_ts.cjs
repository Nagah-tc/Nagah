const fs = require('fs');
let content = fs.readFileSync('src/services/api.ts', 'utf-8');

// Replace GET wrappers to use request() instead of cloudDb
content = content.replace(/getBranches: async \(\) => await cloudDb\.getAllBranches\(\),/g, "getBranches: () => request<Branch[]>('/branches'),");
content = content.replace(/getTrainees: async \(params\?: Record<string, string>\) => \{\s*return await cloudDb\.getAllTrainees\(\);\s*\}/g, "getTrainees: (params?: Record<string, string>) => {\n    const query = new URLSearchParams(params || {}).toString();\n    return request<Trainee[]>(`/trainees${query ? '?' + query : ''}`);\n  }");
content = content.replace(/getTrainers: async \(\) => await cloudDb\.getAllTrainers\(\),/g, "getTrainers: () => request<Trainer[]>('/trainers'),");
content = content.replace(/getCourses: async \(\) => await cloudDb\.getAllCourses\(\),/g, "getCourses: () => request<Course[]>('/courses'),");
content = content.replace(/getGroups: async \(\) => await cloudDb\.getAllGroups\(\),/g, "getGroups: () => request<Group[]>('/groups'),");

// Also delete from cloudDb
content = content.replace(/deleteTrainee: async \(id: string\) => \{\s*await deleteDoc\(doc\(db, 'trainees', id\)\);\s*return \{ success: true \};\s*\}/g, "deleteTrainee: (id: string) => request<{success: boolean}>(`/trainees/${id}`, { method: 'DELETE' })");

fs.writeFileSync('src/services/api.ts', content, 'utf-8');
console.log('Fixed API calls in src/services/api.ts');
