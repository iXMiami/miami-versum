// Aplica a resposta do Marcos a uma foto pendente.
// Uso: node responder.mjs <pasta-das-fotos> <id> <texto do comentário>
// Escreve "aprovada", "recusada" ou "nada" na saída. Nada é apagado: a foto respondida vai para respondidas/.
import fs from 'node:fs/promises';
import path from 'node:path';

const [pasta, id, texto = ''] = process.argv.slice(2);
const linha = (texto.split('\n').map(l => l.trim()).find(l => l) || '').toLowerCase()
  .normalize('NFD').replace(/[\u0300-\u036f]/g, '');
const palavra = (linha.match(/^[a-z]+/) || [''])[0];
const sim = ['ok', 'sim', 'yes', 'aprovado', 'aprovada', 'aprovo'].includes(palavra);
const nao = ['nao', 'no', 'recusado', 'recusada', 'recuso'].includes(palavra);
const sites = JSON.parse(await fs.readFile(new URL('./sites.json', import.meta.url)));
const dir = path.join(pasta, 'pendentes');
const pendente = (await fs.readdir(dir).catch(() => [])).find(f => f.replace(/-\d+\.webp$/, '') === id);
if ((!sim && !nao) || !pendente || !sites.some(s => s.id === id)) { console.log('nada'); process.exit(0); }

if (sim) {
  await fs.mkdir(path.join(pasta, 'fotos'), { recursive: true });
  await fs.mkdir(path.join(pasta, 'aprovadas'), { recursive: true });
  await fs.copyFile(path.join(dir, pendente), path.join(pasta, 'fotos', pendente));
  await fs.copyFile(path.join(dir, pendente), path.join(pasta, 'aprovadas', id + '.webp'));
  const lista = path.join(pasta, 'fotos.json');
  const atual = JSON.parse(await fs.readFile(lista, 'utf8').catch(() => '{}'));
  atual[id] = pendente.match(/-(\d+)\.webp$/)[1];
  await fs.writeFile(lista, JSON.stringify(atual, null, 1) + '\n');
}
await fs.mkdir(path.join(pasta, 'respondidas'), { recursive: true });
await fs.rename(path.join(dir, pendente), path.join(pasta, 'respondidas', pendente));
console.log(sim ? 'aprovada' : 'recusada');
