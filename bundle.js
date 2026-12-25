// 이 폴더를 두 번 눌러 열리는 HTML 한 파일로 묶어요. 설치할 것 없이: node bundle.js
const fs = require('fs'), path = require('path'), at = f => path.join(__dirname, f), read = f => fs.readFileSync(at(f), 'utf8');
const out = process.argv[2] || at('밈쇼츠-생성기.html');
const js = f => { const s = read(f).replace(/\n\/\/# sourceMappingURL=.*\s*$/, '\n'); return `<script>\n${s.replace(/<\/(script)/gi, '<\\/$1').replace(/<!--/g, '<\\!--')}\n</script>`; };
const clips = fs.existsSync(at('clips')) ? fs.readdirSync(at('clips')).filter(f => f.endsWith('.js')).map(f => js('clips/' + f)).join('\n') : '';
const html = read('index.html')
  .replace(/<link rel="stylesheet" href="([^"]+)">/g, (_, f) => `<style>\n${read(f)}\n</style>`)
  .replace(/<script src="([^"]+)"><\/script>/g, (_, f) => (f === 'clip.js' && clips ? clips + '\n' : '') + js(f));
if (/<(script|link)[^>]+(src|href)="(?!data:)/i.test(html.replace(/<script>[\s\S]*?<\/script>/g, ''))) throw new Error('밖의 파일을 부르는 곳이 남았어요');
fs.writeFileSync(out, html); console.log(out, (html.length / 1048576).toFixed(1) + 'MB');
