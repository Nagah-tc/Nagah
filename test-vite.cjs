const fs = require('fs');
let code = fs.readFileSync('server.ts', 'utf8');
const searchStr = 'app.use(vite.middlewares);';
const replaceStr = `app.use(vite.middlewares);
    
    app.use('*', async (req, res, next) => {
      const url = req.originalUrl;
      if (url.startsWith('/api')) return next();
      try {
        let template = fs.readFileSync(path.resolve('index.html'), 'utf-8');
        template = await vite.transformIndexHtml(url, template);
        res.status(200).set({ 'Content-Type': 'text/html' }).end(template);
      } catch (e) {
        vite.ssrFixStacktrace(e);
        next(e);
      }
    });`;
if (code.includes(searchStr) && !code.includes('transformIndexHtml')) {
  code = code.replace(searchStr, replaceStr);
  fs.writeFileSync('server.ts', code);
  console.log('Fixed server.ts');
}
