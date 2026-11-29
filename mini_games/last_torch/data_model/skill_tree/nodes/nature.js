// --- NATUREZA: o druida. Controle e paciência: prender no chão, drenar a vida, esconder-se atrás do que cresce ---
// Cada nó leva o próprio `cost` (pontos de skill por nível). Para mudar um preço, edite o número aqui, no nó.
// Campos e regras dos nós: skill_tree/README.md.
import { req } from '../helpers.js';

export const NATURE_NODES = [

    { id: 'wildHeart', cost: 1, branch: 'nature', kind: 'mod', x: 0, y: 1.5, requires: [],
      name: 'Wild Heart', icon: '🌱', desc: 'The forest mends your wounds, slowly and always, and makes your trees grow faster.',
      levelText: (mods) => `Heal ${mods.hpRegen} health per second, and seeds, saplings and oaks grow ${Math.round(mods.oakGrowth * 100)}% faster`, mods: { hpRegen: 0.3, oakGrowth: 0.05 } },
    // Quatro linhas. Duas delas terminam no Oath of the Wild (raízes e carvalho); a rosa negra fica sozinha na última.
    // Linha 1, as raízes: Grasping Roots -> Strangling Grove -> Thorn Burst -> Briar Garden -> Oath
    { id: 'graspingRoots', cost: 2, branch: 'nature', kind: 'power', key: 'graspingRoots', x: 1, y: 0, requires: [req('wildHeart')] },
    { id: 'rootsEvolve', cost: 3, branch: 'nature', kind: 'evolve', key: 'graspingRoots', x: 2, y: 0, requires: [req('graspingRoots', 5)] },
    { id: 'thornBurst', cost: 3, branch: 'nature', kind: 'passive', key: 'thornBurst', x: 3, y: 0, requires: [req('rootsEvolve')] },
    { id: 'thornEvolve', cost: 4, branch: 'nature', kind: 'evolve', key: 'thornBurst', x: 4, y: 0, requires: [req('thornBurst')] },
    // Linha 2, o carvalho: Wicked Oak -> Ancient Grove -> Leech Vine (as videiras saem do carvalho) -> Bloodbud Vine -> Oath
    { id: 'shelterOak', cost: 2, branch: 'nature', kind: 'power', key: 'shelterOak', x: 1, y: 1, requires: [req('wildHeart')] },
    { id: 'oakEvolve', cost: 3, branch: 'nature', kind: 'evolve', key: 'shelterOak', x: 2, y: 1, requires: [req('shelterOak', 5)] },
    { id: 'leechVine', cost: 3, branch: 'nature', kind: 'power', key: 'leechVine', x: 3, y: 1, requires: [req('oakEvolve')] },
    { id: 'leechEvolve', cost: 4, branch: 'nature', kind: 'evolve', key: 'leechVine', x: 4, y: 1, requires: [req('leechVine', 5)] },
    // Linha 3, os esporos e o lobo: Spore Pods -> Plague Garden -> Shadow Wolf -> The White Wolf (skill de nível, o segundo lobo)
    { id: 'sporePods', cost: 2, branch: 'nature', kind: 'power', key: 'sporePods', x: 1, y: 2, requires: [req('wildHeart')] },
    { id: 'sporeEvolve', cost: 3, branch: 'nature', kind: 'evolve', key: 'sporePods', x: 2, y: 2, requires: [req('sporePods', 5)] },
    { id: 'spiritWolves', cost: 3, branch: 'nature', kind: 'power', key: 'spiritWolves', x: 3, y: 2, requires: [req('sporeEvolve')] },
    // 30/11/2026: o Lobo Branco deixou de ser evolução e virou skill de nível (segundo lobo), liberada com o Shadow Wolf no nível 5
    { id: 'whiteWolf', cost: 3, branch: 'nature', kind: 'power', key: 'whiteWolf', x: 4, y: 2, requires: [req('spiritWolves', 5)] },
    // Linha 4, o chicote: Rose Whip -> Crimson Surge (evolução: energia vermelha que corre pelo chicote e explode no preso) -> Rose Petals (furacão de pétalas em volta do herói) -> Dark Roses (só do Rowan: o nó fica selado para os outros e conta como cumprido)
    { id: 'roseWhip', cost: 2, branch: 'nature', kind: 'passive', key: 'roseWhip', x: 1, y: 3, requires: [req('wildHeart')] },
    { id: 'whipEvolve', cost: 4, branch: 'nature', kind: 'evolve', key: 'roseWhip', x: 2, y: 3, requires: [req('roseWhip', 3)] },
    { id: 'rosePetals', cost: 2, branch: 'nature', kind: 'passive', key: 'rosePetals', x: 3, y: 3, requires: [req('whipEvolve')] },
    { id: 'darkRoses', cost: 3, hero: 'rowan', branch: 'nature', kind: 'passive', key: 'darkRoses', x: 4, y: 3, requires: [req('rosePetals', 3)] },

    { id: 'oathWild', cost: 3, branch: 'nature', kind: 'passive', key: 'oathWild', oath: true, x: 5, y: 1.5, requires: [req('thornEvolve'), req('leechEvolve')] }
];
