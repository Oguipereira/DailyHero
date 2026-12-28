import { router } from 'expo-router';
import { useState } from 'react';

import { Aviso, Botao, Cartao, Texto, Titulo2 } from '@/components/ui';
import { useApp } from '@/state/AppState';

/**
 * Excluir a conta, exigido pela App Store e pelo Google Play para apps com cadastro.
 * Fica na área dos adultos (pais e profissional), nunca no modo criança.
 * Pede dois toques: o primeiro explica o que vai acontecer, o segundo exclui.
 */
export function ExcluirConta({ profissional }: { profissional?: boolean }) {
  const app = useApp();
  const [etapa, setEtapa] = useState<'inicio' | 'confirmar' | 'excluindo'>('inicio');
  const [erro, setErro] = useState<string | null>(null);

  const oQueApaga = profissional
    ? 'Apaga a sua conta de profissional, os vínculos com as famílias e as observações que você escreveu. Os dados das crianças continuam com as famílias.'
    : 'Apaga a sua conta e tudo ligado a ela: o perfil da criança, as atividades, os relatórios e os vínculos com profissionais.';

  async function excluir() {
    if (etapa === 'inicio') {
      setErro(null);
      setEtapa('confirmar');
      return;
    }
    setEtapa('excluindo');
    const falha = await app.excluirConta();
    if (falha) {
      setErro(`Não deu para excluir agora: ${falha} Tente de novo daqui a pouco.`);
      setEtapa('confirmar');
      return;
    }
    router.replace('/login');
  }

  return (
    <Cartao>
      <Titulo2>Excluir conta</Titulo2>
      <Texto suave tamanho={13}>
        {app.nuvemAtiva ? `${oQueApaga} Os dados deste celular também são apagados.` : 'Modo local: apaga todos os dados guardados neste celular.'}
      </Texto>
      {etapa !== 'inicio' ? <Aviso tipo="alerta" texto="Isso não pode ser desfeito. Se quiser voltar a usar o Daily Hero, será preciso criar uma conta nova." /> : null}
      {erro ? <Aviso tipo="alerta" texto={erro} /> : null}
      <Botao
        variante="perigo"
        titulo={etapa === 'inicio' ? 'Excluir minha conta' : etapa === 'excluindo' ? 'Excluindo…' : 'Toque de novo para excluir para sempre'}
        desativado={etapa === 'excluindo'}
        onPress={excluir}
      />
      {etapa === 'confirmar' ? <Botao variante="texto" titulo="Cancelar" onPress={() => setEtapa('inicio')} /> : null}
    </Cartao>
  );
}
