const fs = require('fs');
const pkg = JSON.parse(fs.readFileSync('package.json', 'utf8'));
pkg.overrides = pkg.overrides || {};
pkg.overrides.jose = "5.10.0";
// The prompt also says "Update package.json so jose is explicitly pinned to: 'jose': '5.10.0'", so maybe add to dependencies as well just in case.
pkg.dependencies.jose = "5.10.0";
fs.writeFileSync('package.json', JSON.stringify(pkg, null, 2));
