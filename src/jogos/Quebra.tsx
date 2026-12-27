import { useEffect, useMemo, useRef, useState } from 'react';
import { Pressable, StyleSheet, Text, View, useWindowDimensions } from 'react-native';
import { Gesture, GestureDetector } from 'react-native-gesture-handler';
import Animated, { Easing, useAnimatedStyle, useSharedValue, withTiming } from 'react-native-reanimated';
import { scheduleOnRN } from 'react-native-worklets';

import { useMovimentoReduzido } from '@/hooks/useMovimentoReduzido';
import { cores, fontes } from '@/theme/tokens';

import { OBJETOS } from './dados';
import { figurasDaSessao, ordemEmbaralhada } from './geradores';
import { BotaoDica, CaixaAcerto, Instrucao, PedacoSprite, Reacao, useDica, usePlacar, useSons, type EstadoReacao } from './kit';
import { FISICA, REGRAS, type Nivel, type ResultadoJogo } from './regras';
import type { SpriteId } from './sprites';

type Ponto = { x: number; y: number };
const ESPACO = 10;

/**
 * Uma peça que dá para arrastar (física: docs/GAMIFICACAO.md → "Física e colisões").
 * - Pegou: cresce de 70% para 100%.
 * - Soltou perto do lugar certo (dentro do "ímã"): desliza até lá, sem quicar.
 * - Soltou longe: volta para a bandeja; se caiu num lugar errado, avisa (conta tentativa).
 * Também dá para só tocar (para quem tem dificuldade de arrastar): a peça fica marcada e depois toca no lugar.
 * Tudo roda no fio de interface (Reanimated), então arrastar não trava.
 */
function PecaArrastavel({
  p,
  figura,
  tam,
  cols,
  lins,
  casa,
  alvo,
  alvos,
  ocupados,
  colocada,
  ima,
  selecionada,
  estado,
  vez,
  aoEncaixar,
  aoErrar,
  aoTocar,
}: {
  p: number;
  figura: { id: SpriteId; fundo: string };
  tam: number;
  cols: number;
  lins: number;
  casa: Ponto;
  alvo: Ponto;
  alvos: Ponto[];
  ocupados: number[];
  colocada: boolean;
  ima: number;
  selecionada: boolean;
  estado: EstadoReacao;
  vez: number;
  aoEncaixar: (p: number) => void;
  aoErrar: (lugar: number) => void;
  aoTocar: (p: number) => void;
}) {
  const reduzido = useMovimentoReduzido();
  const w = tam / cols;
  const h = tam / lins;
  const durEncaixe = reduzido ? 0 : FISICA.encaixeMs;
  const durVoltar = reduzido ? 0 : FISICA.voltarMs;
  const suave = Easing.out(Easing.cubic);

  const cx = useSharedValue(colocada ? alvo.x : casa.x);
  const cy = useSharedValue(colocada ? alvo.y : casa.y);
  const esc = useSharedValue(colocada ? 1 : FISICA.escalaBandeja);
  const z = useSharedValue(colocada ? 1 : 2);
  const sx = useSharedValue(0);
  const sy = useSharedValue(0);

  // Posição controlada de fora: colocada (pelo arrasto ou pelo toque) vai para o alvo; senão, para a bandeja.
  useEffect(() => {
    const destino = colocada ? alvo : casa;
    cx.value = withTiming(destino.x, { duration: durEncaixe, easing: suave });
    cy.value = withTiming(destino.y, { duration: durEncaixe, easing: suave });
    esc.value = withTiming(colocada ? 1 : FISICA.escalaBandeja, { duration: durEncaixe });
    z.value = colocada ? 1 : 2;
  }, [colocada, casa.x, casa.y, alvo.x, alvo.y]);

  const arrastar = Gesture.Pan()
    .enabled(!colocada)
    .minDistance(4)
    .onStart(() => {
      sx.value = cx.value;
      sy.value = cy.value;
      esc.value = withTiming(1, { duration: reduzido ? 0 : 120 });
      z.value = 10;
    })
    .onUpdate((e) => {
      cx.value = sx.value + e.translationX;
      cy.value = sy.value + e.translationY;
    })
    .onEnd(() => {
      const dx = cx.value - alvo.x;
      const dy = cy.value - alvo.y;
      if (dx * dx + dy * dy < ima * ima) {
        cx.value = withTiming(alvo.x, { duration: durEncaixe, easing: suave });
        cy.value = withTiming(alvo.y, { duration: durEncaixe, easing: suave });
        z.value = 1;
        scheduleOnRN(aoEncaixar, p);
        return;
      }
      let errouLugar = -1;
      for (let i = 0; i < alvos.length; i++) {
        if (i === p || ocupados.includes(i)) continue;
        const ex = cx.value - alvos[i].x;
        const ey = cy.value - alvos[i].y;
        if (ex * ex + ey * ey < ima * ima) {
          errouLugar = i;
          break;
        }
      }
      cx.value = withTiming(casa.x, { duration: durVoltar, easing: suave });
      cy.value = withTiming(casa.y, { duration: durVoltar, easing: suave });
      esc.value = withTiming(FISICA.escalaBandeja, { duration: durVoltar });
      z.value = 2;
      scheduleOnRN(aoErrar, errouLugar);
    });

  const tocar = Gesture.Tap()
    .enabled(!colocada)
    .onEnd((_e, ok) => {
      if (ok) scheduleOnRN(aoTocar, p);
    });

  const estilo = useAnimatedStyle(() => ({
    zIndex: z.value,
    transform: [{ translateX: cx.value - w / 2 }, { translateY: cy.value - h / 2 }, { scale: esc.value }],
  }));

  return (
    <GestureDetector gesture={Gesture.Race(arrastar, tocar)}>
      <Animated.View
        style={[styles.peca, { width: w, height: h }, estilo]}
        accessible
        accessibilityRole="button"
        accessibilityLabel={colocada ? 'Peça encaixada' : `Peça ${p + 1}`}
        accessibilityState={{ selected: selecionada }}>
        <Reacao estado={estado} vez={vez} raio={4}>
          <PedacoSprite id={figura.id} fundo={figura.fundo} tam={tam} col={p % cols} lin={Math.floor(p / cols)} cols={cols} lins={lins} />
          {!colocada ? <View pointerEvents="none" style={[styles.pecaBorda, selecionada && styles.pecaSel]} /> : null}
        </Reacao>
      </Animated.View>
    </GestureDetector>
  );
}

/** Quebra-cabeça (motor fino e coordenação): arrastar as peças até o lugar. O ímã diminui com o nível. */
export function Quebra({ nivel = 1, onFim }: { nivel?: Nivel; onFim: (r: ResultadoJogo) => void }) {
  const cfg = REGRAS.quebra.niveis[nivel];
  const total = REGRAS.quebra.rodadas;
  const n = cfg.cols * cfg.lins;
  const figuras = useMemo(() => figurasDaSessao('quebra', total), []);
  const placar = usePlacar();
  const tocarSom = useSons();
  const { height } = useWindowDimensions();

  const [largura, setLargura] = useState(0);
  const [rodada, setRodada] = useState(0);
  const [colocadas, setColocadas] = useState<number[]>([]);
  const [selecionada, setSelecionada] = useState<number | null>(null);
  const [errado, setErrado] = useState<number | null>(null);
  const [vez, setVez] = useState(0);

  const figura = figuras[rodada];
  const ordem = useMemo(() => ordemEmbaralhada(n), [rodada]);
  const terminou = colocadas.length === n;
  const naBandeja = ordem.filter((p) => !colocadas.includes(p));
  const { dica, pedir } = useDica(nivel, !terminou, `${rodada}-${colocadas.length}-${selecionada}`, placar.ajudou);

  // Medidas: quadro centralizado no topo e bandeja embaixo, com as peças a 70%.
  const tam = Math.floor(Math.max(120, Math.min(largura - 16, 300, height * 0.34)));
  const w = tam / cfg.cols;
  const h = tam / cfg.lins;
  const x0 = (largura - tam) / 2;
  const alvos: Ponto[] = Array.from({ length: n }, (_, i) => ({ x: x0 + (i % cfg.cols) * w + w / 2, y: Math.floor(i / cfg.cols) * h + h / 2 }));
  const pw = w * FISICA.escalaBandeja;
  const ph = h * FISICA.escalaBandeja;
  const porLinha = Math.max(1, Math.floor((largura + ESPACO) / (pw + ESPACO)));
  const linhas = Math.ceil(n / porLinha);
  const topoBandeja = tam + 24;
  const casas: Ponto[] = ordem.map((_, k) => {
    const linha = Math.floor(k / porLinha);
    const naLinha = Math.min(porLinha, n - linha * porLinha);
    const larguraLinha = naLinha * pw + (naLinha - 1) * ESPACO;
    return { x: (largura - larguraLinha) / 2 + (k % porLinha) * (pw + ESPACO) + pw / 2, y: topoBandeja + linha * (ph + ESPACO) + ph / 2 };
  });
  const casaDe = (p: number) => casas[ordem.indexOf(p)];
  const alturaArea = terminou ? tam + 8 : topoBandeja + linhas * (ph + ESPACO);

  // Cópia sempre atual das peças colocadas (o encaixe pode chegar do gesto antes de a tela redesenhar).
  const colocadasRef = useRef<number[]>([]);
  colocadasRef.current = colocadas;

  function encaixar(p: number) {
    const atuais = colocadasRef.current;
    if (atuais.includes(p)) return;
    const novas = [...atuais, p];
    colocadasRef.current = novas;
    placar.tentar(true);
    if (novas.length === n) {
      placar.fecharRodada();
      tocarSom(rodada + 1 >= total ? 'fim' : 'acerto');
    } else tocarSom('toque');
    setColocadas(novas);
    setSelecionada(null);
    setErrado(null);
    setVez((v) => v + 1);
  }

  function errar(lugar: number) {
    if (lugar < 0) return; // soltou longe de tudo: só volta para a bandeja, sem contar erro
    placar.tentar(false);
    setErrado(lugar);
    setVez((v) => v + 1);
  }

  function tocarLugar(lugar: number) {
    if (selecionada === null || colocadas.includes(lugar)) return;
    if (selecionada === lugar) return encaixar(lugar);
    errar(lugar);
  }

  function proxima() {
    if (rodada + 1 >= total) return onFim(placar.resultado(total));
    setRodada((r) => r + 1);
    setColocadas([]);
    setSelecionada(null);
    setErrado(null);
  }

  const estadoLugar = (lugar: number): EstadoReacao => {
    if (errado === lugar) return 'quase';
    if (dica && selecionada === lugar) return 'dica';
    return 'nada';
  };
  const estadoPeca = (p: number): EstadoReacao => {
    if (colocadas[colocadas.length - 1] === p) return 'acerto';
    if (dica && selecionada === null && p === naBandeja[0]) return 'dica';
    return 'nada';
  };

  return (
    <View style={{ gap: 12 }}>
      <Instrucao
        texto={`Monte ${OBJETOS[figura.id].artigo} ${OBJETOS[figura.id].nome}!`}
        fala={`Monte ${OBJETOS[figura.id].artigo} ${OBJETOS[figura.id].nome}. Arraste cada peça até o lugar dela.`}
        rodada={rodada}
        total={total}
      />

      <View style={{ height: alturaArea }} onLayout={(e) => setLargura(e.nativeEvent.layout.width)}>
        {largura > 0 ? (
          <>
            <View style={[styles.moldura, { left: x0 - 4, top: -4, width: tam + 8, height: tam + 8 }]} />
            {alvos.map((a, lugar) => (
              <Reacao key={`${rodada}-l${lugar}`} estado={estadoLugar(lugar)} vez={vez} raio={0} estilo={{ position: 'absolute', left: a.x - w / 2, top: a.y - h / 2 }}>
                <Pressable onPress={() => tocarLugar(lugar)} accessibilityRole="button" accessibilityLabel={`Lugar ${lugar + 1}`} style={[styles.lugar, { width: w, height: h }]}>
                  {cfg.guia > 0 ? (
                    <PedacoSprite id={figura.id} fundo={figura.fundo} tam={tam} col={lugar % cfg.cols} lin={Math.floor(lugar / cfg.cols)} cols={cfg.cols} lins={cfg.lins} opacidade={cfg.guia} />
                  ) : null}
                </Pressable>
              </Reacao>
            ))}
            {Array.from({ length: n }, (_, p) => (
              <PecaArrastavel
                key={`${rodada}-${p}`}
                p={p}
                figura={figura}
                tam={tam}
                cols={cfg.cols}
                lins={cfg.lins}
                casa={casaDe(p)}
                alvo={alvos[p]}
                alvos={alvos}
                ocupados={colocadas}
                colocada={colocadas.includes(p)}
                ima={cfg.ima}
                selecionada={selecionada === p}
                estado={estadoPeca(p)}
                vez={vez}
                aoEncaixar={encaixar}
                aoErrar={errar}
                aoTocar={(q) => {
                  tocarSom('toque');
                  setSelecionada(q);
                  setErrado(null);
                }}
              />
            ))}
          </>
        ) : null}
      </View>

      {!terminou ? (
        <>
          <Text style={[styles.status, errado !== null && { color: cores.ouroClaro }]}>
            {errado !== null ? 'Quase! Essa peça é de outro lugar.' : selecionada !== null ? 'Agora toque no lugar dela no quadro' : 'Arraste uma peça (ou toque nela)'}
          </Text>
          <BotaoDica onPress={pedir} />
        </>
      ) : (
        <CaixaAcerto titulo={`Você montou ${OBJETOS[figura.id].artigo} ${OBJETOS[figura.id].nome}!`} botao={rodada + 1 >= total ? 'Terminar jogo' : 'Próxima figura'} onPress={proxima} />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  moldura: { position: 'absolute', borderWidth: 4, borderColor: cores.licaoBorda, backgroundColor: '#FFFFFF' },
  lugar: { borderWidth: 1, borderColor: '#C9C6F2', overflow: 'hidden' },
  peca: { position: 'absolute', left: 0, top: 0 },
  pecaBorda: { position: 'absolute', top: 0, left: 0, right: 0, bottom: 0, borderWidth: 3, borderColor: cores.licaoBorda },
  pecaSel: { borderColor: cores.ouroClaro, borderWidth: 4 },
  status: { fontFamily: fontes.textoForte, fontSize: 15, color: cores.licaoTextoSuave, textAlign: 'center' },
});
