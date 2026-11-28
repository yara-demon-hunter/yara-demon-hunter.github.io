export const CORE_MODEL = {
    name: 'Torch',
    initialHp: 150,             // 2026-11-26: era 100 (+50%)
    warmthHealMultiplier: 1.5,  // 2026-11-26: a cura do calor da tocha (warmthHeal de cada personagem) vale 50% a mais, para todos
    collisionRadius: 22,
    playerBlockRadius: 40,    // o herói não entra neste raio em volta da tocha
    damageTakenPerMonster: 8,   // monstros sem torchDamage próprio
    bossHitDamage: 5,            // boss encostado na tocha: dano a cada bossHitSeconds
    bossHitSeconds: 1.6,
    bossAreaTorchDamage: 6,      // golpe de AREA de chefe (círculo, garras, estouro de bolha) que alcança a tocha: ela também apanha, senão o herói se esconde entre ela e o chefe
    bossSplashRadius: 80,        // tiro de chefe que acerta o herói a até este raio da tocha respinga nela
    bossStopDistance: 74,        // o boss para aqui, em vez de se jogar na chama
    // SEGUNDA CHANCE: uma vez por noite, quando o herói cai, a tocha gasta parte da chama e o traz de volta para junto
    // dela. Só até o nível de Escuridão `maxDarkness` (acima disso a noite não perdoa). 0 em maxDarkness desliga.
    secondWind: { torchCostRatio: 0.25, heroHpRatio: 0.6, invulnerableSeconds: 3, knockback: 900, offsetY: 64 },
    lowHpRatio: 0.35,            // abaixo disso a tocha pede socorro
    visualRadius: 22,
    pulseRadius: 32,
    pulseAmplitude: 6,
    pulseFrequency: 0.005
};
