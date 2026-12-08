// Gera as páginas do site a partir de config.js. Uso: node site/nucleo/montar.mjs   (o deploy roda sozinho)
import fs from 'node:fs'; import path from 'node:path'; import vm from 'node:vm'; import { createHash } from 'node:crypto';
import './pagina.js';

export function montar(site) {
  const ler = (f) => fs.readFileSync(path.join(site, f)), caixa = { window: {} };
  vm.runInNewContext(ler('config.js').toString(), caixa, { filename: 'config.js' });
  const C = caixa.window.SITE, erros = [];
  const existe = (f, onde) => { if (f && !fs.existsSync(path.join(site, f))) erros.push(`${onde}: o arquivo ${f} não existe`); };

  for (const k of ['dominio', 'negocio', 'pagina', 'acao', 'secoes', 'servicos', 'categorias', 'mensagens', 'origem']) if (!C[k]) erros.push(`falta "${k}"`);
  if (!erros.length) {
    if (!['confirmado', 'publica-a-confirmar', 'ficticio'].includes(C.origem)) erros.push('origem precisa ser "confirmado", "publica-a-confirmar" ou "ficticio"');
    const cods = C.servicos.map((s) => s.codigo), rep = cods.filter((c, i) => cods.indexOf(c) !== i);
    if (rep.length) erros.push('código de serviço repetido: ' + rep.join(', '));
    for (const c of cods) if (!/^[a-z0-9-]+$/.test(c)) erros.push('código de serviço inválido: ' + c);
    for (const s of C.servicos) if (!C.categorias.some((c) => c.id === s.categoria)) erros.push(`serviço ${s.codigo}: a categoria "${s.categoria}" não existe`);
    existe(C.pagina.imagem?.src, 'pagina.imagem'); existe(C.ornamento, 'ornamento'); for (const f of C.pagina.fontes ?? []) existe(f, 'pagina.fontes');
    for (const [k, x] of Object.entries(C.marca ?? {})) existe(x?.src ?? x, 'marca.' + k);
    for (const S of C.secoes) { existe(S.imagem?.src, 'seção ' + S.tipo); for (const f of S.fotos ?? []) existe(f.src, 'galeria'); }
    for (const p of C.profissionais ?? []) existe(p.foto?.src, 'foto de ' + p.nome);
  }
  if (erros.length) throw new Error('config.js:\n- ' + erros.join('\n- '));

  const v = (f) => createHash('sha256').update(ler(f)).digest('hex').slice(0, 8), P = globalThis.PIVAPagina;
  const saida = { 'index.html': P.pagina(C, v), 'privacidade.html': P.privacidade(C, v), '404.html': P.naoExiste(C, v), 'robots.txt': 'User-agent: *\nAllow: /\n', CNAME: C.dominio + '\n' };
  for (const [f, t] of Object.entries(saida)) fs.writeFileSync(path.join(site, f), t);
  return C;
}

if (process.argv[1] && path.resolve(process.argv[1]) === import.meta.filename) {
  try { const C = montar(path.dirname(import.meta.dirname)); console.log(`Páginas montadas: ${C.negocio.nome}, ${C.servicos.length} serviços.`); }
  catch (e) { console.error(e.message); process.exit(1); }
}
