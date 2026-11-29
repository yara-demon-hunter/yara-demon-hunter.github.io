import { PASSIVE_SKILL_MODELS } from '../../data_model/passives.js';
import { OATH_VISUALS } from '../../data_model/visuals/characters/oath_visual.js';
import { audio, player, shadowClones, state } from '../core/state.js';
import { showBanner } from '../ui/banner.js';
import { addShockwave, createExplosion, screenFlash, shakeScreen, slowMotion } from './effects.js';
import { updateCompanions } from './companions.js';
import { startMove, updateCast, updateMove } from './moves.js';
import { clearBladeSkills, updateBladeSkills, updateCracks } from './skills_blade.js';
import { clearCurseSkills, updateCurseSkills } from './skills_curse.js';
import { updateFlameSkills } from './skills_flame.js';
import { clearShadowSkills, updateShadowSkills } from './skills_shadow.js';
import { clearNatureSkills, updateNatureSkills } from './skills_nature.js';
import { clearLightSkills, updateLightSkills } from './skills_light.js';

// --- SKILLS DOS SEIS RAMOS ---
// Ponto único: o que anda a cada quadro (cada ramo no seu arquivo), o que limpa entre as horas e o Juramento.
export function updateSkills(dt) {
    updateCompanions(dt);
    updateMove(dt);
    updateCast(dt);
    updateBladeSkills(dt);
    updateShadowSkills(dt);
    updateFlameSkills(dt);
    updateCurseSkills(dt);
    updateNatureSkills(dt);
    updateLightSkills(dt);
    updateCracks(dt);
    if (state.oathCeremony) playOathCeremony();
}

// Efeitos no campo: somem na virada da hora
export function clearSkillEffects() {
    clearBladeSkills();
    clearShadowSkills();
    clearCurseSkills();
    clearNatureSkills();
    clearLightSkills();
    state.phoenixFx = null;
    state.fireTornado.left = 0;
    state.hearthBird.breath = 0;
}

// Começo de noite: nada do herói da noite anterior sobrevive
export function resetSkills() {
    clearSkillEffects();
    clearNatureSkills(true);       // a árvore dura a noite toda, mas nunca passa para a noite seguinte
    state.oath = null;
    state.oathCeremony = null;
    state.oathAnnounced = false;
    state.whisperKills = 0;
    shadowClones.length = 0;
    state.bloodlust.stacks = 0;
    state.bloodlust.timer = 0;
    state.warCryTimer = 0;
    state.phoenixSpent = false;
    state.phoenix.placed = false;
    state.hearthBird.placed = false;
    state.fireTornado.wait = null;
    state.fireTornado.left = 0;
    state.raven.placed = false;
    state.shackleTimer = 0;
    player.move = null;
    player.castAge = -1;
    player.stillTime = 0;
    player.vigilStance = false;
    state.torchWard.charges = 0;
    state.torchWard.timer = 0;
    state.torchWard.flash = 0;
    player.smokeX = 0;
    player.smokeCd = 0;
    player.smokeActive = false;
    player.smokeY = 0;
}

// --- JURAMENTO ---
// Comprado na tela de pausa: a transformação acontece no primeiro quadro de volta à partida, com o jogador vendo
function playOathCeremony() {
    const key = state.oathCeremony;
    state.oathCeremony = null;
    const oath = PASSIVE_SKILL_MODELS[key];
    const color = OATH_VISUALS[oath.gear].aura;
    startMove('oath');
    player.iFrames = Math.max(player.iFrames, 1.4);
    showBanner('', oath.name.toUpperCase(), oath.tagline, 'gold');
    screenFlash(color, 0.55);
    shakeScreen(12);
    slowMotion(0.45, 0.7);
    addShockwave(player.x, player.y, { radius: 320, color, width: 12, seconds: 0.8 });
    addShockwave(player.x, player.y, { radius: 180, color: '#ffffff', width: 5, seconds: 0.5 });
    createExplosion(player.x, player.y, color, 30);
    audio.playOath();
}
