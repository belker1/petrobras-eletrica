# Publicar no servidor pessoal (`web`)

Guia para rodar o app no servidor Debian `web`, no mesmo padrão dos outros apps. Este app é **só estático**: não tem API, segredos nem dados no servidor. Tudo fica no navegador (IndexedDB), igual ao diário de tarefas.

| | Valor |
|---|---|
| Código | `/opt/petrobras-eletrica` (clone por HTTPS: o repositório é público) |
| Site compilado | `/var/www/petrobras-eletrica` |
| Usuário do app | `petrobras-eletrica` (sistema, sem login; cache do npm em `/var/cache/petrobras-eletrica`) |
| Caddy | `127.0.0.1:8084` |
| Tailscale | `https://web.<tailnet>.ts.net:8446` |
| API, `/var/lib`, `/etc` | não se aplicam (não há backend nem segredos) |

Todos os comandos rodam como **root** (`sudo su`). Cada etapa tem **um comando** para colar e uma **verificação**.

## Andamento

**Deploy concluído em 22/12/2026.** Para novas versões, use "Atualizar o app depois".

**22/12/2026, reboot:** o Caddy não subiu porque o Caddyfile no disco estava corrompido. Foi recuperado com "Recuperar o Caddyfile": `Valid configuration`, `active` e as cinco portas em 200.

| Etapa | O que faz | Status | Observação |
|---|---|---|---|
| 0 | Conferir portas e Node | ✅ 22/12/2026 | Node v22.24.0; 8084 e 8446 livres |
| 1 | Usuário e pastas | ✅ 22/12/2026 | uid 985; três pastas `drwxr-xr-x` do usuário do app |
| 2 | Clonar o repositório | ✅ 22/12/2026 | `main` em `a1c8eef` |
| 3 | Instalar, testar e compilar | ✅ 22/12/2026 | 50 pacotes; 546 testes ok; build ok (avisos esperados: veja a etapa 3) |
| 4 | Publicar em `/var/www` | ✅ 22/12/2026 | `index.html` e `assets/`; `namei` com `r-x` em todos os níveis |
| 5 | Bloco no Caddy (`:8084`) | ✅ 22/12/2026 | `CADDY OK`; `diff -w` só com o bloco novo; 80/8081/8082/8083/8084 → 200; `no-cache`; só em 127.0.0.1 |
| 6 | Publicar na tailnet (`:8446`) | ✅ 22/12/2026 | `serve` em :8446 → 127.0.0.1:8084; via `--resolve` no IP do Tailscale: :8446 → 200 (e :8445 → 200). O servidor não resolve o próprio nome (sem MagicDNS): por isso o primeiro `curl` deu `000` |
| 7 | Levar o progresso (backup) | ➖ dispensada 22/12/2026 | sem progresso a levar agora; se precisar depois, siga a etapa 7 |

---

## Etapa 0 — Conferir portas e Node

Só leitura: não muda nada.

```bash
node -v; ss -ltnp | grep -q ':8084 ' && echo "8084 OCUPADA" || echo "8084 livre"; tailscale serve status | grep -q ':8446' && echo "8446 OCUPADA" || echo "8446 livre"; id petrobras-eletrica 2>/dev/null || echo "usuário petrobras-eletrica ainda não existe"
```

**Verificação:** a saída deve ter `v22.x` (precisa ser 22.12 ou mais), `8084 livre`, `8446 livre` e `usuário … ainda não existe`. Se alguma porta estiver ocupada, **pare** e me mande a saída: eu troco a porta no guia.

## Etapa 1 — Usuário e pastas

```bash
useradd --system --shell /usr/sbin/nologin --home-dir /var/cache/petrobras-eletrica --no-create-home petrobras-eletrica && install -d -o petrobras-eletrica -g petrobras-eletrica -m 755 /opt/petrobras-eletrica /var/cache/petrobras-eletrica /var/www/petrobras-eletrica && echo "ETAPA 1 OK"
```

**Verificação:**

```bash
id petrobras-eletrica; ls -ld /opt/petrobras-eletrica /var/cache/petrobras-eletrica /var/www/petrobras-eletrica
```

As três pastas devem ter dono `petrobras-eletrica` e permissão `drwxr-xr-x`.

## Etapa 2 — Clonar o repositório

```bash
runuser -u petrobras-eletrica -- env HOME=/var/cache/petrobras-eletrica git clone https://github.com/belker1/petrobras-eletrica.git /opt/petrobras-eletrica && echo "ETAPA 2 OK"
```

**Verificação:**

```bash
runuser -u petrobras-eletrica -- env HOME=/var/cache/petrobras-eletrica git -C /opt/petrobras-eletrica log --oneline -1
```

Deve mostrar o último commit da `main`.

## Etapa 3 — Instalar, testar e compilar

`--ignore-scripts` é seguro aqui: o único script de instalação do projeto é o do `fsevents`, que é só para macOS. Os binários do Rolldown, do TypeScript 7 e do lightningcss já vêm pré-compilados para Linux e não precisam de `build-essential`.

```bash
runuser -u petrobras-eletrica -- env HOME=/var/cache/petrobras-eletrica npm_config_cache=/var/cache/petrobras-eletrica/npm npm_config_update_notifier=false bash -c 'set -e; cd /opt/petrobras-eletrica; npm ci --ignore-scripts --no-audit --no-fund; npm test; npm run build' && echo "ETAPA 3 OK"
```

**Verificação:** no meio da saída deve aparecer `Tests  546 passed` (ou mais, se houver questões novas) e `✓ built`, e no fim `ETAPA 3 OK`.

Dois avisos aparecem e não indicam erro:
- `stderr | … motores-inducao.md … Unrecognized Unicode character "º"`: aviso do KaTeX num teste do Formulário. O teste passa.
- `Some chunks are larger than 500 kB`: tamanho do pacote JavaScript, que só pesa no primeiro carregamento.

Depois:

```bash
ls -l /opt/petrobras-eletrica/dist/index.html /opt/petrobras-eletrica/dist/assets | head
```

## Etapa 4 — Publicar em `/var/www`

```bash
runuser -u petrobras-eletrica -- rsync -a --delete /opt/petrobras-eletrica/dist/ /var/www/petrobras-eletrica/ && echo "ETAPA 4 OK"
```

**Verificação:**

```bash
ls -l /var/www/petrobras-eletrica; namei -m /var/www/petrobras-eletrica/index.html
```

Deve haver `index.html` e `assets/`. Todos os níveis do `namei` precisam ter `r-x` para "outros", porque o Caddy roda como o usuário `caddy`.

## Etapa 5 — Bloco no Caddy (`127.0.0.1:8084`)

O comando:

1. faz backup do Caddyfile (`/etc/caddy/Caddyfile.bak-<data>`);
2. para, sem mexer em nada, se já existir um site `:8084`;
3. grava o arquivo completo (os blocos atuais e o novo no fim);
4. roda `caddy fmt --overwrite` e `caddy validate` e recarrega;
5. se a validação ou o reload falhar, **restaura o backup** e recarrega.

O texto vai indentado com espaços de propósito: tabs coladas no terminal podem acionar o autocompletar. O `caddy fmt` troca tudo por tabs.

```bash
grep -q '^:8084' /etc/caddy/Caddyfile && echo "JÁ EXISTE UM SITE :8084 — nada foi alterado" || { B=/etc/caddy/Caddyfile.bak-$(date +%Y%m%d-%H%M%S); cp -a /etc/caddy/Caddyfile "$B" && cat > /etc/caddy/Caddyfile <<'EOF'
(estatico) {
    encode gzip
    header Cache-Control "no-cache"
    file_server {
        hide .git
    }
}

# trilha-hsk
:80 {
    root * /var/www/trilha-hsk
    import estatico
}

# treinador de piano
:8081 {
    bind 127.0.0.1
    handle /api/* {
        reverse_proxy 127.0.0.1:8090
    }
    handle {
        root * /var/www/treinador-de-piano-app
        import estatico
    }
}

# central de hábitos (v2 + tema pokémon)
:8082 {
    bind 127.0.0.1
    handle /api/* {
        reverse_proxy 127.0.0.1:3002
    }
    handle {
        root * /var/www/central-habitos
        import estatico
    }
}

# diário de tarefas (só estático: os dados ficam no navegador, não há API)
:8083 {
    bind 127.0.0.1
    root * /var/www/diario-tarefas
    import estatico
}

# petrobras-eletrica (só estático: os dados ficam no navegador, não há API)
:8084 {
    bind 127.0.0.1
    root * /var/www/petrobras-eletrica
    import estatico
}
EOF
caddy fmt --overwrite /etc/caddy/Caddyfile && caddy validate --config /etc/caddy/Caddyfile --adapter caddyfile && systemctl reload caddy && echo "CADDY OK (backup em $B)" || { cp -a "$B" /etc/caddy/Caddyfile; systemctl reload caddy; echo "FALHOU: Caddyfile restaurado de $B"; }; }
```

Na tela, o heredoc pode aparecer embaralhado. O que vale é o fim: `Valid configuration` e `CADDY OK`.

**Verificação:** a mudança deve ser só o bloco novo, e todos os sites devem responder.

```bash
B=$(ls -t /etc/caddy/Caddyfile.bak-* | head -1); echo "== diff -w $B"; diff -w "$B" /etc/caddy/Caddyfile; echo "== sites"; for p in 80 8081 8082 8083 8084; do echo "$p → $(curl -s -o /dev/null -w '%{http_code}' http://127.0.0.1:$p/)"; done; curl -sI http://127.0.0.1:8084/ | grep -i '^cache-control'; ss -ltnp | grep ':8084 '
```

O que esperar:

- O `diff -w` mostra **só linhas com `>`**, o comentário e o bloco `:8084`. Uma linha com `<` significa que o Caddyfile do servidor tinha algo que não está neste guia. Nesse caso, restaure o backup (veja "Se algo der errado") e me mande o diff.
- As cinco portas respondem `200`.
- Aparece `Cache-Control: no-cache`.
- O `ss` mostra `127.0.0.1:8084`, e não `*:8084`.

## Etapa 6 — Publicar na tailnet (`:8446`)

```bash
tailscale serve --bg --https=8446 http://127.0.0.1:8084 && tailscale serve status
```

**Verificação:** o `tailscale serve status` deve listar `:8446` repassando para `http://127.0.0.1:8084`, e as portas 443, 8443, 8444 e 8445 continuam lá.

Para testar o HTTPS pela tailnet sem digitar o nome dela, rode o comando abaixo. Ele confere o DNS e depois faz o `curl` direto no IP do Tailscale (`--resolve`), para separar "o nome não resolve" de "o HTTPS não responde":

```bash
H=$(tailscale status --json | python3 -c 'import json,sys; print(json.load(sys.stdin)["Self"]["DNSName"].rstrip("."))'); I=$(tailscale ip -4); echo "IP tailscale: $I"; getent hosts "$H" >/dev/null && echo "DNS: resolve" || echo "DNS: o nome não resolve neste servidor"; for p in 8445 8446; do echo ":$p → $(curl -s -m 30 -o /dev/null -w '%{http_code} %{errormsg}' --resolve "$H:$p:$I" "https://$H:$p/")"; done
```

O que esperar:

- `:8446 → 200`.
- `:8445 → 200`, que serve de comparação com o diário de tarefas.
- `DNS: o nome não resolve` não é problema. É comum quando o servidor não usa o MagicDNS (`--accept-dns=false`); o `--resolve` contorna isso.
- Se vier `000` com um erro de certificado ou de timeout, espere um minuto e repita. Na primeira conexão numa porta nova, o Tailscale ainda pode estar emitindo o certificado HTTPS.

**Prova final:** abra `https://web.<tailnet>.ts.net:8446/` no PC e no tablet, ambos na tailnet. Deve abrir o Painel do app.

## Etapa 7 — Levar o progresso (no navegador)

O IndexedDB é separado por endereço. O que você já estudou em outro endereço (por exemplo, `localhost:5180`) **não aparece sozinho** no endereço novo.

1. No endereço antigo: **Painel → Exportar backup**. Isso baixa um `.json`.
2. No endereço novo (`:8446`): **Painel → Importar backup**. Isso substitui os dados do navegador novo pelos do arquivo.
3. Repita em cada aparelho, ou importe o mesmo arquivo em todos.

**Verificação:** o Painel do endereço novo mostra o mesmo total de questões respondidas e a mesma sequência de estudo do endereço antigo.

---

## Atualizar o app depois

Um comando. Ele só publica se o `git pull`, a instalação, os testes e o build passarem. Se algo falhar, o site continua na versão anterior.

```bash
runuser -u petrobras-eletrica -- env HOME=/var/cache/petrobras-eletrica npm_config_cache=/var/cache/petrobras-eletrica/npm npm_config_update_notifier=false bash -c 'set -e; cd /opt/petrobras-eletrica; git pull --ff-only; npm ci --ignore-scripts --no-audit --no-fund; npm test; npm run build; rsync -a --delete dist/ /var/www/petrobras-eletrica/; git log --oneline -1' && echo "ATUALIZADO" || echo "NÃO PUBLICADO: veja o erro acima (o site continua na versão anterior)"
```

Não precisa recarregar o Caddy: os arquivos novos são servidos na hora. O `Cache-Control: no-cache` faz o navegador buscar a versão nova; se a aba já estava aberta, recarregue.

## Depois de reiniciar o servidor

Tudo sobe sozinho no boot:

- `caddy` e `tailscaled` são serviços `enabled` no systemd.
- As regras do `tailscale serve --bg` ficam salvas e voltam com o `tailscaled`.
- As APIs dos outros apps sobem pelas próprias units.
- Este app não tem serviço próprio: o Caddy serve os arquivos.

Para conferir, rode como root (o prompt precisa mostrar `root@web`):

```bash
for u in caddy tailscaled; do printf '%-11s enabled=%s active=%s\n' "$u" "$(systemctl is-enabled $u)" "$(systemctl is-active $u)"; done; echo "== Caddyfile"; caddy validate --config /etc/caddy/Caddyfile --adapter caddyfile 2>&1 | tail -1; echo "== APIs"; ss -ltnp | grep -E '127.0.0.1:(8090|3002) ' || echo "nenhuma API escutando"; echo "== units com falha"; systemctl --failed --no-legend; echo "== sites"; for p in 80 8081 8082 8083 8084; do echo "$p → $(curl -s -o /dev/null -w '%{http_code}' http://127.0.0.1:$p/)"; done; echo "== tailnet"; tailscale serve status
```

O esperado é:

- `enabled=enabled active=active` nas duas linhas;
- `Valid configuration` no Caddyfile;
- 8090 e 3002 escutando;
- nenhuma unit com falha;
- as cinco portas em `200`;
- as cinco regras do `serve`.

**Atenção: o `systemctl reload caddy` recusa um Caddyfile inválido e segue com a configuração anterior, que fica na memória.** Um arquivo quebrado no disco passa despercebido até o próximo boot, e aí o Caddy não sobe: todos os sites dão `000`. Isso aconteceu em 22/12/2026: um heredoc colado no terminal saiu embaralhado e gravou saída de terminal dentro do Caddyfile. **Depois de qualquer edição, só confie no `caddy validate`.**

### Recuperar o Caddyfile (todos os sites, incluindo o `:8084`)

O comando guarda o arquivo quebrado em `/etc/caddy/Caddyfile.quebrado-<data>`, grava a versão completa e válida, formata, valida, reinicia o Caddy e testa as cinco portas:

```bash
cp -a /etc/caddy/Caddyfile /etc/caddy/Caddyfile.quebrado-$(date +%Y%m%d-%H%M%S) && cat > /etc/caddy/Caddyfile <<'EOF'
(estatico) {
    encode gzip
    header Cache-Control "no-cache"
    file_server {
        hide .git
    }
}

# trilha-hsk
:80 {
    root * /var/www/trilha-hsk
    import estatico
}

# treinador de piano
:8081 {
    bind 127.0.0.1
    handle /api/* {
        reverse_proxy 127.0.0.1:8090
    }
    handle {
        root * /var/www/treinador-de-piano-app
        import estatico
    }
}

# central de hábitos (v2 + tema pokémon)
:8082 {
    bind 127.0.0.1
    handle /api/* {
        reverse_proxy 127.0.0.1:3002
    }
    handle {
        root * /var/www/central-habitos
        import estatico
    }
}

# diário de tarefas (só estático: os dados ficam no navegador, não há API)
:8083 {
    bind 127.0.0.1
    root * /var/www/diario-tarefas
    import estatico
}

# petrobras-eletrica (só estático: os dados ficam no navegador, não há API)
:8084 {
    bind 127.0.0.1
    root * /var/www/petrobras-eletrica
    import estatico
}
EOF
caddy fmt --overwrite /etc/caddy/Caddyfile && caddy validate --config /etc/caddy/Caddyfile --adapter caddyfile && systemctl restart caddy && sleep 2 && systemctl is-active caddy && for p in 80 8081 8082 8083 8084; do echo "$p → $(curl -s -o /dev/null -w '%{http_code}' http://127.0.0.1:$p/)"; done || echo "FALHOU: o Caddy não subiu — mande esta saída"
```

O que esperar: `Valid configuration`, `active` e as cinco portas em `200`. Se você mudou algum site depois deste guia (outra porta, outro `root`), ajuste o bloco no comando antes de colar.

## Se algo der errado

| Sintoma | Causa provável | O que fazer |
|---|---|---|
| Etapa 0 mostra `8084 OCUPADA` ou `8446 OCUPADA` | Outra coisa já usa a porta | Pare e me mande a saída; eu escolho outra porta e corrijo o guia |
| `npm ci` reclama de versão do Node (`EBADENGINE`) | Node abaixo de 22.12 | `node -v`; atualize o Node do NodeSource para 22.x atual |
| `npm ci` falha com `EACCES` em `/var/cache/…` | Pasta de cache com outro dono | `chown -R petrobras-eletrica: /var/cache/petrobras-eletrica` e repita a etapa |
| Testes falham na etapa 3 | Commit quebrado na `main` | Nada é publicado. Me mande a saída |
| `git pull --ff-only` falha ao atualizar | Alguém mexeu em `/opt/petrobras-eletrica` | `runuser -u petrobras-eletrica -- git -C /opt/petrobras-eletrica status`; para descartar: `runuser -u petrobras-eletrica -- git -C /opt/petrobras-eletrica reset --hard origin/main` |
| Etapa 5 termina com `FALHOU: Caddyfile restaurado` | Erro de sintaxe no arquivo novo | Os sites antigos seguem como estavam. Me mande a saída do `caddy validate` |
| `diff -w` mostra linhas com `<` | O Caddyfile real tinha algo fora deste guia | Restaurar: `cp -a "$(ls -t /etc/caddy/Caddyfile.bak-* \| head -1)" /etc/caddy/Caddyfile && systemctl reload caddy`. Depois me mande o diff |
| Algum site antigo deixou de dar `200` | Reload com Caddyfile errado | Mesmo comando de restaurar acima, e me mande a saída |
| `:8084` dá `403` ou `404` | Faltou a etapa 4, ou permissão | `ls -l /var/www/petrobras-eletrica` e `namei -m /var/www/petrobras-eletrica/index.html` |
| Página em branco na tailnet | Build antigo, ou cache de uma aba aberta | Recarregue a aba; confira `curl -s http://127.0.0.1:8084/ \| head` |
| Dados "sumiram" no endereço novo | IndexedDB é por endereço | Etapa 7: exportar no antigo, importar no novo |
| `curl` pela tailnet dá `000` no próprio servidor | O nome não resolve no servidor (sem MagicDNS) ou o certificado ainda está sendo emitido | Use o comando de verificação da etapa 6, que usa `--resolve` no IP do Tailscale e mostra a mensagem de erro; o teste que vale é abrir no navegador de outro aparelho |
| Depois de um reboot, todos os sites dão `000` e o `caddy` está `failed` | Caddyfile inválido no disco (o reload anterior recusou e o erro ficou escondido) | `caddy validate --config /etc/caddy/Caddyfile --adapter caddyfile`; para corrigir, use "Recuperar o Caddyfile" |
| `journalctl` mostra `No entries` ou o `systemctl` dá `Access denied` | O comando rodou como `webserver`, não como root | `sudo su` antes (o prompt deve mostrar `root@web`) |
| Tirar o app da tailnet | — | `tailscale serve --https=8446 off` |
