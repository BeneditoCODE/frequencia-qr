import { useState } from 'react';
import { Ban, Copy, Link2, RefreshCw } from 'lucide-react';
import { useAsync } from '../../../../hooks/useAsync';
import { professorApi } from '../../../../services/endpoints';
import Button from '../../../../components/ui/Button';
import { useToast } from '../../../../components/ui/Toast';

/** Gera, copia e desativa o link de convite da turma. */
export default function ConviteLink({ disciplinaId }) {
  const { data, loading, reload } = useAsync(() => professorApi.convite(disciplinaId), [disciplinaId]);
  const toast = useToast();
  const [busy, setBusy] = useState(false);
  const [erro, setErro] = useState('');
  const link = data?.token ? `${window.location.origin}/convite/${data.token}` : '';

  async function acao(executar, mensagem) {
    setBusy(true); setErro('');
    try {
      await executar();
      await reload();
      toast(mensagem);
    } catch (e) {
      setErro(e.message);
    } finally {
      setBusy(false);
    }
  }

  async function copiar() {
    try {
      await navigator.clipboard.writeText(link);
      toast('Link copiado');
    } catch {
      setErro('Não foi possível copiar automaticamente. Selecione o link e copie manualmente.');
    }
  }

  return (
    <div>
      <p className="muted sm" style={{ marginBottom: 16 }}>
        Quem abrir o link entra com a própria conta e aceita o convite para esta turma.
      </p>

      {loading && !data ? <p className="muted sm">Carregando link…</p>
        : link ? (
          <div className="convite-row">
            <div className="input-box">
              <Link2 size={19} />
              <input readOnly value={link} aria-label="Link de convite" onFocus={e => e.target.select()} />
            </div>
            <Button size="sm" icon={Copy} onClick={copiar}>Copiar</Button>
          </div>
        ) : <p className="muted sm" style={{ marginBottom: 16 }}>Nenhum link ativo no momento.</p>}

      <div className="convite-actions">
        <Button
          size="sm" variant="secondary" icon={RefreshCw} disabled={busy}
          onClick={() => acao(() => professorApi.gerarConvite(disciplinaId), link ? 'Novo link gerado' : 'Link criado')}
        >
          {link ? 'Gerar novo link' : 'Criar link'}
        </Button>
        {link && (
          <Button size="sm" variant="secondary" icon={Ban} disabled={busy}
            onClick={() => acao(() => professorApi.revogarConvite(disciplinaId), 'Link desativado')}>
            Desativar
          </Button>
        )}
      </div>
      {erro && <div className="form-error" role="alert" style={{ marginTop: 14 }}>{erro}</div>}
    </div>
  );
}