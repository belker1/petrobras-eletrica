import { useRef, useState } from 'react';
import { exportarBackup, importarBackup, validarBackup } from '../store/backup';
import type { Db } from '../store/db';
import { dataLocalISO } from '../domain/datas';

export function BackupBotoes({ db, aoImportar }: { db: Db; aoImportar: () => void }) {
  const arquivo = useRef<HTMLInputElement>(null);
  const [mensagem, setMensagem] = useState<{ texto: string; erro?: boolean }>();

  async function exportar() {
    const backup = await exportarBackup(db);
    const blob = new Blob([JSON.stringify(backup, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `backup-petrobras-eletrica-${dataLocalISO(new Date())}.json`;
    a.click();
    URL.revokeObjectURL(url);
    setMensagem({
      texto: `Backup exportado: ${backup.tentativas.length} tentativas, ${backup.cards.length} cards, ${backup.questoes.length} questões.`,
    });
  }

  async function importar(f: File) {
    try {
      const backup = validarBackup(JSON.parse(await f.text()));
      const ok = window.confirm(
        `Importar "${f.name}"?\n\nIsso SUBSTITUI todos os dados atuais por: ` +
          `${backup.topicos.length} tópicos, ${backup.questoes.length} questões, ` +
          `${backup.tentativas.length} tentativas e ${backup.cards.length} cards.\n\n` +
          `Dica: exporte um backup dos dados atuais antes, se quiser guardá-los.`,
      );
      if (!ok) return setMensagem({ texto: 'Importação cancelada. Nada foi alterado.' });
      await importarBackup(db, backup);
      setMensagem({ texto: 'Backup importado com sucesso.' });
      aoImportar();
    } catch (e) {
      setMensagem({
        texto: `Não foi possível importar: ${e instanceof SyntaxError ? 'o arquivo não é um JSON válido.' : (e as Error).message} Nada foi alterado.`,
        erro: true,
      });
    } finally {
      if (arquivo.current) arquivo.current.value = '';
    }
  }

  return (
    <div>
      <div className="linha">
        <button onClick={exportar}>Exportar backup (JSON)</button>
        <button onClick={() => arquivo.current?.click()}>Importar backup…</button>
        <input
          ref={arquivo}
          type="file"
          accept="application/json,.json"
          hidden
          onChange={(e) => e.target.files?.[0] && importar(e.target.files[0])}
        />
      </div>
      {mensagem && (
        <p className={`pequeno ${mensagem.erro ? 'aviso-msg erro' : 'suave'}`} role="status" style={{ marginTop: '0.6rem' }}>
          {mensagem.texto}
        </p>
      )}
    </div>
  );
}
