// --- LAST TORCH: DEMON HUNTER ---
// Ponto de entrada: importa os motores e roda o game loop.
// Dados (balanceamento) ficam em ../data_model/; o estado da partida em ./core/state.js.
import { releaseTouchControls, setupInput } from './core/input.js';
import { resize, setupResize } from './core/resize.js';
import { state } from './core/state.js';
import { render } from './render/renderer.js';
import { updateTelegraphs } from './systems/boss_ai.js';
import { updateAutoAttack } from './systems/combat.js';
import { updateFury } from './systems/fury.js';
import { updateDash } from './systems/dash.js';
import { advanceTime, updateEffects, updateRealTimeEffects } from './systems/effects.js';
import { updateEnemies, updateEnemyProjectiles } from './systems/enemies.js';
import { updateGold } from './systems/gold.js';
import { updateKnives } from './systems/knives.js';
import { updateQuake } from './systems/quake.js';
import { updateDruid } from './systems/druid.js';
import { updateConversion } from './systems/conversion.js';
import { updateArcane } from './systems/arcane.js';
import { applyColliders } from './systems/colliders.js';
import { updateNight } from './systems/night.js';
import { updatePickups } from './systems/pickups.js';
import { updatePlayer } from './systems/player.js';
import { updatePowers } from './systems/powers.js';
import { updateShadowClone } from './systems/shadow_clone.js';
import { updateSkills } from './systems/skills.js';
import { updateSpawner } from './systems/spawner.js';
import { updateWaveEvents } from './systems/wave_events.js';
import { updateStreak } from './systems/streak.js';
import { updateTorch } from './systems/torch.js';
import { setupButtons } from './ui/buttons.js';
import { flushHud, updateDashButton, updateKnifeButton } from './ui/hud.js';
import { updateQuickPick } from './ui/quick_pick.js';
import { setupScreens } from './ui/screens.js';
import { setupMapScreen } from './ui/map_screen.js';
import { setupFluidLayout } from './ui/fluid_layout.js';

// Teto de ~60 FPS em 120/144 Hz. Fica abaixo de 11 ms para telas de 90 Hz não caírem para 45 FPS (um quadro sim, um não)
const MIN_FRAME_MS = 10.5;
// Nível de detalhe mínimo: 30 FPS estáveis são melhores que 45 irregulares, e gastam menos bateria
const LOWEST_DETAIL_FRAME_MS = 30;
let lastTime = performance.now();
let wasPlaying = false;

// Detalhe adaptativo: abaixo de ~42 FPS por um tempo, troca detalhe por fluidez. Só desce, nunca sobe:
// oscilar entre níveis é pior que ficar em um.
const MAX_QUALITY_STEP = 2;
const SLOW_FRAME_MS = 24;
const SLOW_FRAMES_TO_SWITCH = 75;
let frameAverage = 16;
let slowFrames = 0;

function watchFrameRate(frameMs) {
    if (state.quality >= MAX_QUALITY_STEP) return;
    frameAverage += (Math.min(frameMs, 100) - frameAverage) * 0.05;
    slowFrames = frameAverage > SLOW_FRAME_MS ? slowFrames + 1 : Math.max(0, slowFrames - 2);
    if (slowFrames < SLOW_FRAMES_TO_SWITCH) return;
    state.quality++;
    slowFrames = 0;
    frameAverage = 16;
    resize();
}

// Fora da partida (menu, cartas, acampamento, pausa) nada se mexe no canvas: não desenha nada
function isIdle() {
    return state.gameState !== 'PLAYING';
}

// --- UPDATE LOOP ---
export function update(dt) {
    if (state.gameState !== 'PLAYING') return;
    dt = Math.min(dt, 0.05);
    // Tempo jogado da noite inteira (a tela final mostra): vive em state.run, que o CONTINUAR devolve. state.runTime volta a 0 a cada partida/continue
    state.run.playedSeconds = (state.run.playedSeconds ?? 0) + dt;

    // Hit stop e câmera lenta: a lógica anda com o dt do efeito; tremor e clarão seguem no tempo real
    updateRealTimeEffects(dt);
    dt = advanceTime(dt);
    if (dt <= 0) return;
    state.runTime += dt;

    updateNight(dt);
    if (state.phase === 'DYING') {
        updateEffects(dt);
        return;
    }
    if (state.gameState !== 'PLAYING') return;

    updatePlayer(dt);
    updateDash(dt);
    updateTorch(dt);
    updateAutoAttack(dt);
    updateFury(dt);
    updateShadowClone(dt);
    updateKnives(dt);
    updateArcane(dt);
    updateQuake(dt);
    updateDruid(dt);
    updateConversion(dt);
    updatePowers(dt);
    updateSkills(dt);
    updateSpawner(dt);
    updateWaveEvents(dt);

    updateEnemies(dt);
    if (state.gameState !== 'PLAYING') return;

    updateEnemyProjectiles(dt);
    applyColliders();                    // áreas de contato do cenário: ninguém (herói, monstros, tiros) atravessa
    updateTelegraphs(dt);

    updateGold(dt);
    updatePickups(dt);
    updateStreak(dt);
    updateKnifeButton();
    updateDashButton();
    updateEffects(dt);
    updateQuickPick();
}

// --- GAME LOOP ---
function gameLoop(timestamp) {
    requestAnimationFrame(gameLoop);
    const minFrame = state.quality >= MAX_QUALITY_STEP ? LOWEST_DETAIL_FRAME_MS : MIN_FRAME_MS;
    // Limita a ~60 FPS (monitores de 120/144 Hz desenhariam o dobro sem ganho real)
    if (timestamp - lastTime < minFrame) return;
    const dt = (timestamp - lastTime) / 1000;
    lastTime = timestamp;

    // A caçada parou (cartas, inventário, pausa): joystick e adaga são soltos para o herói não sair andando ao voltar
    const playing = state.gameState === 'PLAYING';
    if (wasPlaying && !playing) releaseTouchControls();
    wasPlaying = playing;

    const idle = isIdle();
    if (idle) {
        // Só desenha quando a janela muda de tamanho: o resto do tempo a imagem fica parada atrás da tela aberta
        if (state.redraw && state.gameState !== 'START') render();
        state.redraw = false;
    } else {
        watchFrameRate(dt * 1000);
        update(dt);
        render();
    }
    flushHud(timestamp);
}

setupResize();
setupFluidLayout();
setupInput();
setupButtons();
setupScreens();
setupMapScreen();
requestAnimationFrame(gameLoop);
