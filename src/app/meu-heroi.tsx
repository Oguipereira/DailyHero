import Ionicons from '@expo/vector-icons/Ionicons';
import { router } from 'expo-router';
import { useEffect, useRef, useState, type ComponentProps } from 'react';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { BotaoDuo } from '@/components/BotaoDuo';
import { CABELOS, CORES_CABELO, PELES, ROUPAS, type Aparencia } from '@/heroi/aparencia';
import { HeroiVetor, type Acao } from '@/heroi/HeroiVetor';
import { cabeloNoIdioma, corNoIdioma } from '@/i18n/catalogo';
import type { Chave } from '@/i18n/textos';
import { useIdioma } from '@/i18n/useIdioma';
import { useNarracao } from '@/jogos/kit';
import { useApp } from '@/state/AppState';
import { duo, fontes, TOQUE_MINIMO } from '@/theme/tokens';

type Aba = 'pele' | 'cabelo' | 'corCabelo' | 'camisa' | 'capa' | 'oculos';
const ABAS: { id: Aba; nome: Chave; icone: ComponentProps<typeof Ionicons>['name'] }[] = [
  { id: 'pele', nome: 'abaPele', icone: 'color-palette' },
  { id: 'cabelo', nome: 'abaCabelo', icone: 'cut' },
  { id: 'corCabelo', nome: 'abaCorCabelo', icone: 'brush' },
  { id: 'camisa', nome: 'abaCamiseta', icone: 'shirt' },
  { id: 'capa', nome: 'abaCapa', icone: 'flash' },
  { id: 'oculos', nome: 'abaOculos', icone: 'glasses' },
];

/**
 * Meu herói: a criança monta o seu herói (pele, cabelo, roupa, capa e óculos).
 * O herói comemora a cada escolha; tocar nele faz ele acenar. Fica salvo no celular.
 */
export default function MeuHeroi() {
  const app = useApp();
  const falar = useNarracao(true);
  const { t: tr, idioma } = useIdioma();
  const [aba, setAba] = useState<Aba>('pele');
  const [acao, setAcao] = useState<Acao>('acenar');
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const a = app.aparencia;

  const reagir = (nova: Acao, ms = 1300) => {
    setAcao(nova);
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => setAcao('parado'), ms);
  };
  useEffect(() => {
    reagir('acenar', 1800);
    falar(tr('monteHeroi'));
    return () => {
      if (timer.current) clearTimeout(timer.current);
    };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const escolher = (m: Partial<Aparencia>) => {
    app.mudarAparencia(m);
    reagir('comemorar', 1250);
  };

  const opcoes = () => {
    switch (aba) {
      case 'pele':
        return (Object.keys(PELES) as (keyof typeof PELES)[]).map((p, i) => (
          <Bolinha key={p} cor={PELES[p]} ativa={a.pele === p} rotulo={tr('tomPele', { n: i + 1 })} onPress={() => escolher({ pele: p })} />
        ));
      case 'cabelo':
        return CABELOS.map((c) => (
          <Pressable
            key={c}
            onPress={() => escolher({ cabelo: c })}
            accessibilityRole="radio"
            accessibilityState={{ selected: a.cabelo === c }}
            accessibilityLabel={tr('cabeloRotulo', { nome: cabeloNoIdioma(c, idioma).toLowerCase() })}
            style={[styles.cartaCabelo, a.cabelo === c && styles.cartaAtiva]}>
            <View style={{ height: 60, overflow: 'hidden', alignItems: 'center' }}>
              <HeroiVetor aparencia={{ ...a, cabelo: c }} tamanho={64} acao="pose" congelado />
            </View>
            <Text style={styles.cartaTxt}>{cabeloNoIdioma(c, idioma)}</Text>
          </Pressable>
        ));
      case 'corCabelo':
        return (Object.keys(CORES_CABELO) as (keyof typeof CORES_CABELO)[]).map((c) => (
          <Bolinha key={c} cor={CORES_CABELO[c]} ativa={a.corCabelo === c} rotulo={tr('cabeloRotulo', { nome: corNoIdioma(c, idioma) })} onPress={() => escolher({ corCabelo: c })} />
        ));
      case 'camisa':
      case 'capa':
        return (Object.keys(ROUPAS) as (keyof typeof ROUPAS)[]).map((c) => (
          <Bolinha
            key={c}
            cor={ROUPAS[c][0]}
            sombra={ROUPAS[c][1]}
            ativa={a[aba] === c}
            rotulo={`${tr(aba === 'capa' ? 'abaCapa' : 'abaCamiseta')} ${corNoIdioma(c, idioma)}`}
            onPress={() => escolher(aba === 'capa' ? { capa: c } : { camisa: c })}
          />
        ));
      case 'oculos':
        return [false, true].map((o) => (
          <Pressable
            key={String(o)}
            onPress={() => escolher({ oculos: o })}
            accessibilityRole="radio"
            accessibilityState={{ selected: a.oculos === o }}
            accessibilityLabel={o ? tr('comOculos') : tr('semOculos')}
            style={[styles.cartaCabelo, a.oculos === o && styles.cartaAtiva]}>
            <Ionicons name={o ? 'glasses' : 'close-circle-outline'} size={34} color={o ? duo.tinta : duo.cinzaEscuro} />
            <Text style={styles.cartaTxt}>{o ? tr('comOculos') : tr('semOculos')}</Text>
          </Pressable>
        ));
    }
  };

  return (
    <SafeAreaView style={styles.raiz}>
      <View style={styles.topo}>
        <Pressable onPress={() => router.back()} accessibilityRole="button" accessibilityLabel={tr('voltar')} style={styles.voltar}>
          <Ionicons name="close" size={28} color={duo.cinzaEscuro} />
        </Pressable>
        <Text style={styles.titulo}>{tr('meuHeroi')}</Text>
        <View style={{ width: TOQUE_MINIMO }} />
      </View>

      <Pressable onPress={() => reagir('acenar', 1600)} accessibilityRole="button" accessibilityLabel={tr('heroiNaTela')} style={styles.palco}>
        <View style={styles.circulo} />
        <HeroiVetor aparencia={a} tamanho={170} acao={acao} />
      </Pressable>

      <ScrollView horizontal showsHorizontalScrollIndicator={false} style={{ flexGrow: 0 }} contentContainerStyle={styles.abas}>
        {ABAS.map((t) => (
          <Pressable
            key={t.id}
            onPress={() => setAba(t.id)}
            accessibilityRole="tab"
            accessibilityState={{ selected: aba === t.id }}
            style={[styles.aba, aba === t.id && styles.abaAtiva]}>
            <Ionicons name={t.icone} size={18} color={aba === t.id ? duo.azul : duo.tintaSuave} />
            <Text style={[styles.abaTxt, aba === t.id && { color: duo.azul }]}>{tr(t.nome)}</Text>
          </Pressable>
        ))}
      </ScrollView>

      <View style={styles.opcoes}>{opcoes()}</View>

      <View style={{ flex: 1 }} />
      <BotaoDuo titulo={tr('pronto')} onPress={() => router.back()} />
    </SafeAreaView>
  );
}

function Bolinha({ cor, sombra, ativa, rotulo, onPress }: { cor: string; sombra?: string; ativa: boolean; rotulo: string; onPress: () => void }) {
  return (
    <Pressable onPress={onPress} accessibilityRole="radio" accessibilityState={{ selected: ativa }} accessibilityLabel={rotulo} style={[styles.bolinhaCaixa, ativa && styles.bolinhaAtiva]}>
      <View style={[styles.bolinha, { backgroundColor: cor, borderBottomColor: sombra ?? cor }]} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  raiz: { flex: 1, backgroundColor: duo.branco, paddingHorizontal: 20, paddingBottom: 16, gap: 14 },
  topo: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', paddingTop: 6 },
  voltar: { width: TOQUE_MINIMO, height: TOQUE_MINIMO, alignItems: 'center', justifyContent: 'center' },
  titulo: { fontFamily: fontes.titulo, fontSize: 24, color: duo.tinta },
  palco: { alignItems: 'center', justifyContent: 'flex-end', height: 270 },
  circulo: { position: 'absolute', bottom: 14, width: 220, height: 220, borderRadius: 110, backgroundColor: duo.azulClaro },
  abas: { gap: 8, paddingVertical: 2 },
  aba: { flexDirection: 'row', alignItems: 'center', gap: 6, minHeight: 44, paddingHorizontal: 14, borderRadius: 14, borderWidth: 2, borderBottomWidth: 4, borderColor: duo.cinza },
  abaAtiva: { borderColor: duo.azul, backgroundColor: duo.azulClaro },
  abaTxt: { fontFamily: fontes.textoForte, fontSize: 14, color: duo.tintaSuave },
  opcoes: { flexDirection: 'row', flexWrap: 'wrap', gap: 12, justifyContent: 'center' },
  bolinhaCaixa: { width: 64, height: 64, borderRadius: 32, alignItems: 'center', justifyContent: 'center', borderWidth: 3, borderColor: 'transparent' },
  bolinhaAtiva: { borderColor: duo.azul },
  bolinha: { width: 50, height: 50, borderRadius: 25, borderBottomWidth: 5 },
  cartaCabelo: { width: 96, minHeight: 100, borderRadius: 16, borderWidth: 2, borderBottomWidth: 4, borderColor: duo.cinza, alignItems: 'center', justifyContent: 'center', paddingVertical: 6, gap: 4 },
  cartaAtiva: { borderColor: duo.azul, backgroundColor: duo.azulClaro },
  cartaTxt: { fontFamily: fontes.textoForte, fontSize: 12, color: duo.tinta, textAlign: 'center' },
});
