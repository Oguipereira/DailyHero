import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { G } from 'react-native-svg';

import { duo, fontes } from '@/theme/tokens';

import { APARENCIA_ADULTO, APARENCIA_PADRAO, type Aparencia } from './aparencia';
import { HeroiVetor, ROSTOS, type Acao, type Juntas, type Rosto } from './HeroiVetor';
import { OBJETOS } from './objetos';

/**
 * Folha de personagem (só para a equipe, aberta pela vitrine: /vitrine?heroi=1).
 * Mostra o herói de frente e de costas, as expressões, as ações e as variações de aparência,
 * para aprovar o estilo antes de usar em todas as telas.
 */
const NOMES_ROSTO: Record<Rosto, string> = {
  sorriso: 'Sorriso',
  aberta: 'Animado',
  feliz: 'Muito feliz',
  surpreso: 'Surpreso',
  concentrado: 'Concentrado',
  orgulhoso: 'Orgulhoso',
  o: 'Uau',
  neutra: 'Tranquilo',
  triste: 'Chateado',
};

const VARIACOES: { nome: string; a: Aparencia }[] = [
  { nome: 'Curto', a: APARENCIA_PADRAO },
  { nome: 'Cacheado', a: { pele: 'p5', cabelo: 'cacheado', corCabelo: 'preto', camisa: 'vermelho', capa: 'azul', oculos: false } },
  { nome: 'Longo', a: { pele: 'p2', cabelo: 'longo', corCabelo: 'ruivo', camisa: 'roxo', capa: 'amarelo', oculos: false } },
  { nome: 'Rabo de cavalo', a: { pele: 'p4', cabelo: 'rabo', corCabelo: 'castanho', camisa: 'verde', capa: 'rosa', oculos: true } },
  { nome: 'Espetado', a: { pele: 'p1', cabelo: 'espetado', corCabelo: 'azul', camisa: 'laranja', capa: 'vermelho', oculos: false } },
  { nome: 'Bem escuro', a: { pele: 'p6', cabelo: 'curto', corCabelo: 'preto', camisa: 'amarelo', capa: 'verde', oculos: false } },
];

const ESCOVAR: Partial<Juntas> = { bracoD: 144, antebracoD: -10 };

function Quadro({ titulo, children, largura }: { titulo: string; children: React.ReactNode; largura?: number }) {
  return (
    <View style={[styles.quadro, largura ? { width: largura } : null]}>
      <View style={styles.palco}>{children}</View>
      <Text style={styles.legenda}>{titulo}</Text>
    </View>
  );
}

export function FolhaHeroi() {
  const a = APARENCIA_PADRAO;
  const acoes: { nome: string; acao: Acao; pose?: Partial<Juntas>; rosto?: Rosto; mao?: boolean; costas?: boolean }[] = [
    { nome: 'Parado (respira, pisca, olha)', acao: 'parado' },
    { nome: 'Andando', acao: 'andar' },
    { nome: 'Andando de costas', acao: 'andar', costas: true },
    { nome: 'Acenando', acao: 'acenar' },
    { nome: 'Comemorando', acao: 'comemorar' },
    { nome: 'Escovando os dentes', acao: 'pose', pose: ESCOVAR, rosto: 'concentrado', mao: true },
  ];
  return (
    <ScrollView style={{ flex: 1, backgroundColor: duo.neve }} contentContainerStyle={styles.pagina}>
      <Text style={styles.titulo}>Daily Hero · folha do herói</Text>
      <Text style={styles.sub}>Estilo cartoon: cabeça e olhos grandes, sobrancelhas que contam a emoção, corpo que amassa e estica.</Text>

      <Text style={styles.secao}>Vistas</Text>
      <View style={styles.linha}>
        <Quadro titulo="Frente">
          <HeroiVetor aparencia={a} tamanho={150} acao="parado" />
        </Quadro>
        <Quadro titulo="Costas">
          <HeroiVetor aparencia={a} tamanho={150} acao="parado" costas />
        </Quadro>
        <Quadro titulo="Sem capa">
          <HeroiVetor aparencia={a} tamanho={150} acao="parado" semCapa olhar={-1} />
        </Quadro>
        <Quadro titulo="Adulto (cenas)">
          <HeroiVetor aparencia={APARENCIA_ADULTO} tamanho={150} acao="parado" adulto rosto="sorriso" olhar={-0.6} />
        </Quadro>
      </View>

      <Text style={styles.secao}>Expressões</Text>
      <View style={styles.linha}>
        {ROSTOS.map((r) => (
          <View key={r} style={styles.rostoCaixa}>
            <View style={styles.rostoRecorte}>
              <HeroiVetor aparencia={a} tamanho={140} acao="pose" rosto={r} />
            </View>
            <Text style={styles.legenda}>{NOMES_ROSTO[r]}</Text>
          </View>
        ))}
      </View>

      <Text style={styles.secao}>Ações</Text>
      <View style={styles.linha}>
        {acoes.map((x) => (
          <Quadro key={x.nome} titulo={x.nome}>
            <HeroiVetor
              aparencia={a}
              tamanho={150}
              acao={x.acao}
              pose={x.pose}
              rosto={x.rosto}
              costas={x.costas}
              oscila={x.mao ? { junta: 'antebracoD', amplitude: 10, ms: 140 } : null}
              naMao={x.mao ? <G transform="rotate(-134)">{OBJETOS.escovaPasta.desenho()}</G> : undefined}
            />
          </Quadro>
        ))}
      </View>

      <Text style={styles.secao}>A criança escolhe o herói dela</Text>
      <View style={styles.linha}>
        {VARIACOES.map((v) => (
          <Quadro key={v.nome} titulo={v.nome}>
            <HeroiVetor aparencia={v.a} tamanho={130} acao="parado" />
          </Quadro>
        ))}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  pagina: { padding: 24, gap: 10 },
  titulo: { fontFamily: fontes.titulo, fontSize: 30, color: duo.tinta },
  sub: { fontFamily: fontes.texto, fontSize: 16, color: duo.tintaSuave, marginBottom: 6 },
  secao: { fontFamily: fontes.titulo, fontSize: 20, color: duo.laranja, marginTop: 14 },
  linha: { flexDirection: 'row', flexWrap: 'wrap', gap: 14 },
  quadro: { alignItems: 'center', gap: 6 },
  palco: {
    backgroundColor: duo.branco,
    borderRadius: 22,
    borderWidth: 2,
    borderColor: duo.cinza,
    borderBottomWidth: 5,
    paddingHorizontal: 14,
    paddingTop: 24,
    paddingBottom: 8,
    alignItems: 'center',
  },
  legenda: { fontFamily: fontes.textoForte, fontSize: 13, color: duo.tinta, maxWidth: 180, textAlign: 'center' },
  rostoCaixa: { alignItems: 'center', gap: 6 },
  rostoRecorte: {
    width: 132,
    height: 118,
    overflow: 'hidden',
    alignItems: 'center',
    backgroundColor: duo.azulClaro,
    borderRadius: 22,
    borderWidth: 2,
    borderColor: duo.cinza,
    borderBottomWidth: 5,
    paddingTop: 4,
  },
});
