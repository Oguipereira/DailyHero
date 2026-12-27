import Ionicons from '@expo/vector-icons/Ionicons';
import { useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Tela } from '@/components/Tela';
import { Aviso, Cartao, Texto, Titulo2 } from '@/components/ui';
import { JOGOS, type JogoId } from '@/data/catalogo';
import { OBJETOS } from '@/jogos/dados';
import { Sprite } from '@/jogos/kit';
import { COMPONENTES_JOGO, SEM_ROLAGEM } from '@/jogos/registro';
import { NIVEL_MAX, nivelValido, proximoNivel, type Nivel, type ResultadoJogo } from '@/jogos/regras';
import { COM_VARIANTE_COR, SPRITE_IDS } from '@/jogos/sprites';
import { cores, espaco, fontes, modulos } from '@/theme/tokens';

/**
 * Vitrine dos jogos (área dos adultos): abre qualquer jogo em qualquer nível, sem gravar nada
 * no relatório nem mudar o nível da criança. Serve para a família e o profissional conhecerem
 * os jogos, e para testar o app. Também mostra todos os desenhos (sprites).
 * Atalho direto: /vitrine?jogo=memoria&nivel=3
 */
export default function Vitrine() {
  const params = useLocalSearchParams<{ jogo?: string; nivel?: string }>();
  const inicial = JOGOS.find((j) => j.id === params.jogo)?.id ?? null;
  const [jogo, setJogo] = useState<JogoId | null>(inicial);
  const [nivel, setNivel] = useState<Nivel>(nivelValido(params.nivel ?? 1));
  const [partida, setPartida] = useState(0);
  const [resultado, setResultado] = useState<ResultadoJogo | null>(null);

  if (jogo) {
    const info = JOGOS.find((j) => j.id === jogo)!;
    const Componente = COMPONENTES_JOGO[jogo];
    const Corpo = SEM_ROLAGEM.includes(jogo) ? View : ScrollView;
    const sair = () => {
      setJogo(null);
      setResultado(null);
    };
    return (
      <SafeAreaView style={styles.licao}>
        <View style={styles.topo}>
          <Pressable onPress={sair} accessibilityRole="button" accessibilityLabel="Voltar para a vitrine" style={styles.voltar}>
            <Ionicons name="chevron-back" size={24} color={cores.licaoTextoSuave} />
          </Pressable>
          <View style={{ flex: 1 }}>
            <Text style={styles.topoTitulo}>{info.curto}</Text>
            <Text style={styles.topoSub}>{`Vitrine · nível ${nivel} · não conta no relatório`}</Text>
          </View>
        </View>
        <Corpo style={{ flex: 1 }} contentContainerStyle={SEM_ROLAGEM.includes(jogo) ? undefined : styles.corpo}>
          <View style={SEM_ROLAGEM.includes(jogo) ? [styles.corpo, { flex: 1 }] : undefined}>
            {resultado ? (
              <ResultadoVitrine
                r={resultado}
                nivel={nivel}
                denovo={() => {
                  setResultado(null);
                  setPartida((p) => p + 1);
                }}
                sair={sair}
              />
            ) : (
              <Componente key={`${jogo}-${nivel}-${partida}`} nivel={nivel} onFim={setResultado} />
            )}
          </View>
        </Corpo>
      </SafeAreaView>
    );
  }

  return (
    <Tela voltar titulo="Vitrine dos jogos" subtitulo="Experimente cada jogo em qualquer nível">
      <Aviso texto="Aqui nada é gravado: o relatório e o nível da criança não mudam. Na lição, o nível se ajusta sozinho." />

      <Cartao estilo={{ gap: 10 }}>
        <Titulo2>Nível</Titulo2>
        <View style={styles.niveis}>
          {Array.from({ length: NIVEL_MAX }, (_, i) => (i + 1) as Nivel).map((n) => (
            <Pressable
              key={n}
              onPress={() => setNivel(n)}
              accessibilityRole="radio"
              accessibilityState={{ selected: nivel === n }}
              accessibilityLabel={`Nível ${n}`}
              style={[styles.nivel, nivel === n && styles.nivelOn]}>
              <Text style={[styles.nivelTxt, nivel === n && { color: '#FFFFFF' }]}>{n}</Text>
            </Pressable>
          ))}
        </View>
        <Texto suave tamanho={12}>1 = mais fácil, com dica rápida · 5 = mais difícil, dica só se pedir</Texto>
      </Cartao>

      {JOGOS.map((j) => {
        const m = modulos[j.modulo];
        return (
          <Pressable key={j.id} onPress={() => setJogo(j.id)} accessibilityRole="button" accessibilityLabel={`Jogar ${j.nome} no nível ${nivel}`} style={styles.item}>
            <View style={[styles.tile, { backgroundColor: m.fundo }]}>
              <Ionicons name="game-controller" size={20} color={m.tinta} />
            </View>
            <View style={{ flex: 1 }}>
              <Text style={styles.nome}>{j.nome}</Text>
              <Text style={[styles.modulo, { color: m.tinta }]}>{m.nome}</Text>
            </View>
            <Ionicons name="play-circle" size={28} color={cores.primaria} />
          </Pressable>
        );
      })}

      <Cartao estilo={{ gap: 10 }}>
        <Titulo2>Desenhos dos jogos</Titulo2>
        <Texto suave tamanho={12}>{`${SPRITE_IDS.length} objetos. Os de baixo também têm a versão de outra cor (para o jogo das diferenças).`}</Texto>
        <View style={styles.folha}>
          {SPRITE_IDS.map((id) => (
            <View key={id} style={styles.celula}>
              <Sprite id={id} tam={52} />
              <Text style={styles.celulaTxt} numberOfLines={1}>
                {OBJETOS[id].nome}
              </Text>
            </View>
          ))}
        </View>
        <View style={styles.folha}>
          {COM_VARIANTE_COR.map((id) => (
            <View key={id} style={styles.celula}>
              <Sprite id={id} tam={52} cor />
              <Text style={styles.celulaTxt} numberOfLines={1}>
                {OBJETOS[id].nome}
              </Text>
            </View>
          ))}
        </View>
      </Cartao>
    </Tela>
  );
}

/** O que a lição teria gravado, e o que aconteceria com o nível. */
function ResultadoVitrine({ r, nivel, denovo, sair }: { r: ResultadoJogo; nivel: Nivel; denovo: () => void; sair: () => void }) {
  const uma = proximoNivel(nivel, r, 0);
  const duas = proximoNivel(nivel, r, 1);
  const efeito =
    uma.nivel < nivel
      ? `O nível desceria para ${uma.nivel}.`
      : duas.nivel > nivel
        ? `Sessão boa: com mais uma assim seguida, subiria para o nível ${duas.nivel}.`
        : `O nível continuaria ${nivel}.`;
  return (
    <View style={styles.resultado}>
      <Text style={styles.resultadoTitulo}>Fim do jogo</Text>
      {[
        ['Rodadas', r.rodadas],
        ['Acertos de primeira', r.acertosDePrimeira],
        ['Independentes (sem dica)', r.independentes],
        ['Tentativas', r.tentativas],
        ['Ajudas', r.ajudas],
        ['Tempo', `${r.segundos} s`],
      ].map(([k, v]) => (
        <View key={k} style={styles.resultadoLinha}>
          <Text style={styles.resultadoK}>{k}</Text>
          <Text style={styles.resultadoV}>{v}</Text>
        </View>
      ))}
      <Text style={styles.resultadoEfeito}>{efeito}</Text>
      <Pressable onPress={denovo} accessibilityRole="button" style={styles.resultadoBotao}>
        <Text style={styles.resultadoBotaoTxt}>Jogar de novo</Text>
      </Pressable>
      <Pressable onPress={sair} accessibilityRole="button" style={[styles.resultadoBotao, { backgroundColor: 'transparent', borderWidth: 2, borderColor: cores.primaria }]}>
        <Text style={[styles.resultadoBotaoTxt, { color: cores.primaria }]}>Voltar para a vitrine</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  licao: { flex: 1, backgroundColor: cores.licaoFundo },
  topo: { flexDirection: 'row', alignItems: 'center', gap: espaco.m, paddingHorizontal: espaco.xl, paddingTop: espaco.s },
  voltar: { width: 44, height: 44, borderRadius: 22, backgroundColor: cores.licaoSuperficie, alignItems: 'center', justifyContent: 'center' },
  topoTitulo: { fontFamily: fontes.pixel, fontSize: 24, color: '#FFFFFF' },
  topoSub: { fontFamily: fontes.texto, fontSize: 13, color: cores.licaoTextoSuave },
  corpo: { padding: espaco.xl, gap: espaco.m },
  niveis: { flexDirection: 'row', gap: 8 },
  nivel: { flex: 1, minHeight: 48, borderRadius: 14, borderWidth: 2, borderColor: cores.borda, alignItems: 'center', justifyContent: 'center', backgroundColor: cores.superficie },
  nivelOn: { backgroundColor: cores.primaria, borderColor: cores.primaria },
  nivelTxt: { fontFamily: fontes.titulo, fontSize: 20, color: cores.texto },
  item: { flexDirection: 'row', alignItems: 'center', gap: 12, minHeight: 62, backgroundColor: cores.superficie, borderWidth: 1, borderColor: cores.borda, borderRadius: 16, paddingHorizontal: 12, paddingVertical: 8 },
  tile: { width: 40, height: 40, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  nome: { fontFamily: fontes.textoForte, fontSize: 15, color: cores.texto },
  modulo: { fontFamily: fontes.texto, fontSize: 12 },
  folha: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  celula: { width: 72, alignItems: 'center', gap: 2, paddingVertical: 4, borderRadius: 10, backgroundColor: cores.fundo },
  celulaTxt: { fontFamily: fontes.texto, fontSize: 11, color: cores.textoSuave },
  resultado: { backgroundColor: '#FFFFFF', borderRadius: 20, padding: 20, gap: 8 },
  resultadoTitulo: { fontFamily: fontes.pixel, fontSize: 26, color: cores.texto, textAlign: 'center', marginBottom: 6 },
  resultadoLinha: { flexDirection: 'row', justifyContent: 'space-between' },
  resultadoK: { fontFamily: fontes.texto, fontSize: 15, color: cores.textoSuave },
  resultadoV: { fontFamily: fontes.textoForte, fontSize: 15, color: cores.texto },
  resultadoEfeito: { fontFamily: fontes.textoForte, fontSize: 14, color: cores.primariaEscura, marginTop: 6 },
  resultadoBotao: { minHeight: 48, borderRadius: 14, backgroundColor: cores.primaria, alignItems: 'center', justifyContent: 'center', marginTop: 6 },
  resultadoBotaoTxt: { fontFamily: fontes.textoForte, fontSize: 16, color: '#FFFFFF' },
});
