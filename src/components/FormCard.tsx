import { useRef, useState } from 'react';
import { validarCardManual, type DadosCardManual } from '../domain/revisao';
import { AREAS, ORDEM_AREAS, type Topico } from '../domain/tipos';

export function FormCard({
  inicial,
  topicos,
  titulo,
  aoSalvar,
  aoCancelar,
}: {
  inicial: DadosCardManual;
  topicos: Topico[];
  titulo: string;
  aoSalvar: (d: DadosCardManual) => Promise<void>;
  aoCancelar: () => void;
}) {
  const [d, setD] = useState<DadosCardManual>(inicial);
  const [tentouSalvar, setTentouSalvar] = useState(false);
  const [salvando, setSalvando] = useState(false);
  const [erroSalvar, setErroSalvar] = useState<string>();
  const frenteRef = useRef<HTMLTextAreaElement>(null);
  const versoRef = useRef<HTMLTextAreaElement>(null);
  const erros = tentouSalvar ? validarCardManual(d) : {};

  async function enviar(e: React.FormEvent) {
    e.preventDefault();
    setTentouSalvar(true);
    const v = validarCardManual(d);
    if (v.frente) return frenteRef.current?.focus();
    if (v.verso) return versoRef.current?.focus();
    setSalvando(true);
    try {
      await aoSalvar(d);
    } catch (err) {
      setErroSalvar(`Não foi possível salvar: ${(err as Error).message}`);
      setSalvando(false);
    }
  }

  return (
    <form className="form-card" onSubmit={enviar} noValidate onKeyDown={(e) => e.key === 'Escape' && aoCancelar()}>
      <h3>{titulo}</h3>
      <label>
        Frente (pergunta)
        <textarea
          ref={frenteRef}
          rows={3}
          autoFocus
          value={d.frente}
          aria-invalid={!!erros.frente}
          aria-describedby={erros.frente ? 'erro-frente' : undefined}
          onChange={(e) => setD({ ...d, frente: e.target.value })}
          placeholder="Ex.: Fórmula da impedância base"
        />
        {erros.frente && (
          <span className="erro-campo" id="erro-frente">
            {erros.frente}
          </span>
        )}
      </label>
      <label>
        Verso (resposta)
        <textarea
          ref={versoRef}
          rows={4}
          value={d.verso}
          aria-invalid={!!erros.verso}
          aria-describedby={erros.verso ? 'erro-verso' : undefined}
          onChange={(e) => setD({ ...d, verso: e.target.value })}
          placeholder="Ex.: Zbase = Vbase² / Sbase"
        />
        {erros.verso && (
          <span className="erro-campo" id="erro-verso">
            {erros.verso}
          </span>
        )}
      </label>
      <label>
        Tópico (opcional)
        <select value={d.topicoId ?? ''} onChange={(e) => setD({ ...d, topicoId: e.target.value })}>
          <option value="">Sem tópico</option>
          {ORDEM_AREAS.map((a) => (
            <optgroup key={a} label={AREAS[a]}>
              {topicos
                .filter((t) => t.area === a)
                .map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.nome}
                  </option>
                ))}
            </optgroup>
          ))}
        </select>
      </label>
      {erroSalvar && (
        <p className="aviso-msg erro" role="alert">
          {erroSalvar}
        </p>
      )}
      <div className="linha">
        <button type="submit" className="primario" disabled={salvando}>
          {salvando ? 'Salvando…' : 'Salvar card'}
        </button>
        <button type="button" onClick={aoCancelar}>
          Cancelar
        </button>
      </div>
    </form>
  );
}
