// --- AS FALAS DOS CHEFES: APRESENTAÇÃO E MORTE ---
// Cada chefe (que não é o rival) fala por conta própria, com a personalidade dele, e ao cair dá as últimas palavras.
// O Azael só aparece nas ondas 3 (duelo), 17 (solta The Long Night) e 18 (revanche): ver data_model/dialogues.js e a cena da onda 17 aqui.
//
// Como se monta: cada chefe tem uma cena de apresentação (intro) e uma de morte (death). A fala do herói muda com quem o jogador controla
// (HERO_LINES); o resto do texto é do chefe. {call} vira o jeito como os chefes chamam cada herói (HERO_VOICE.call).
// `lord: true` = o chefe conhece o Azael e fala dele; para quem joga de Azael (o rival é o Demon Hunter) as falas trocam de tom.
// O resultado (BOSS_INTROS e BOSS_DEATHS) tem o mesmo formato de antes: [rival][byHero][model][boss] = fala[]. Lido por js/ui/dialogue.js.
const line = (who, text) => ({ who, text });

// Como os chefes chamam cada herói. Chave = model do herói (data_model/heroes.js)
const HERO_VOICE = {
    hunter: { call: 'hunter', lord: true },
    ninja: { call: 'shadow', lord: true },
    rowan: { call: 'druid', lord: true },
    avgustino: { call: 'priest', lord: true },
    gudran: { call: 'old king', lord: true },
    brutos: { call: 'captain', lord: true },
    azael: { call: 'demon', lord: false }
};

// A voz de cada herói: [fala antes da luta, fala depois que o chefe cai]. Quem joga de Brutos enfrenta o Demon Lord no lugar do Brutos.
const HERO_LINES = {
    hunter: {
        RIVER_SPIRIT: ['Not today.', 'Rest, lady. The river is free now.'],
        SLIZORK: ['Then it will choke.', 'Tyrants sink like everything else.'],
        GRAVE_KING: ['I will not lie in one.', 'Sleep, king. Your war is over.'],
        BRUTOS: ['Move, Captain.', 'Stand down, Captain. I am sorry it came to this.'],
        BLOOD_COUNTESS: ['I did not come to dine.', 'Light has no mercy for the thirsty.'],
        LONG_NIGHT: ['Dawn is coming.', 'Then see your last one.']
    },
    ninja: {
        RIVER_SPIRIT: ['Water cannot hold what it cannot see.', 'Quiet water. Quiet end.'],
        SLIZORK: ['Too loud. Too slow.', 'Not a sound. Not a trace.'],
        GRAVE_KING: ['Then I will cut the strings.', 'The dead stay dead. I made sure.'],
        BRUTOS: ['You will have to find me first.', 'Too slow for a shadow.'],
        BLOOD_COUNTESS: ['I do not eat with strangers.', 'Your thirst ends here.'],
        LONG_NIGHT: ['The dark is where I live.', 'You were never my night.']
    },
    rowan: {
        RIVER_SPIRIT: ['The roots drink from you too, lady.', 'The forest will remember you.'],
        SLIZORK: ['Even the mire grows flowers.', 'Return to the earth. It forgives.'],
        GRAVE_KING: ['The soil has had enough of you.', 'Let the grass grow over your war.'],
        BRUTOS: ['Captain, the forest asks you to step aside.', 'Rest, Captain. The roots will hold your gate.'],
        BLOOD_COUNTESS: ['Roses grow where blood is spilled.', 'Bloom, Countess. Just once.'],
        LONG_NIGHT: ['Every seed waits in the dark for the dawn.', 'The seed was never afraid of you.']
    },
    avgustino: {
        RIVER_SPIRIT: ['Lady of the water, be at peace.', 'Go in peace, child of the river.'],
        SLIZORK: ['Pray, tyrant. It is a short prayer.', 'Amen. The mire is clean.'],
        GRAVE_KING: ['The dead must rest. I will see to it.', 'Requiescat in pace, king.'],
        BRUTOS: ['Lay down the axe, Captain. I do not wish to bury you.', 'I will say a prayer for the gate you kept.'],
        BLOOD_COUNTESS: ['Bring your thirst to the light, daughter of night.', 'May the light forgive what you could not.'],
        LONG_NIGHT: ['Even the darkest night is part of His creation.', 'Dawn belongs to everyone. Even to you.']
    },
    gudran: {
        RIVER_SPIRIT: ['Step aside, lady. This is my river.', 'Flow on, lady. This kingdom thanks you.'],
        SLIZORK: ['I drained worse swamps as a boy.', 'A tyrant in my land never lasts.'],
        GRAVE_KING: ['These are my dead. Give them back.', 'Rest, old soldier. Your king is home.'],
        BRUTOS: ['Captain. Open the gate for your king.', 'You served well, Captain. Rest.'],
        BLOOD_COUNTESS: ['Madam, you dine in my hall.', 'Not one more drop in my house.'],
        LONG_NIGHT: ['Night has fallen on this kingdom before. I lit the torch then, too.', 'A crown is only metal. A flame is a promise.']
    },
    brutos: {
        RIVER_SPIRIT: ['I do not swim. I walk.', 'Sorry, lady. Nothing personal.'],
        SLIZORK: ['Gladly.', 'Swamps do not stand a chance against an axe.'],
        GRAVE_KING: ['Then I chop them twice.', 'Stay down this time.'],
        DEMON_LORD: ['Watch me.', 'First fire? I have seen hotter tavern stoves.'],
        BLOOD_COUNTESS: ['Hungry? Come eat.', 'Dinner is cancelled.'],
        LONG_NIGHT: ['Wait and see.', 'Dark is just a wall. I break walls.']
    },
    azael: {
        RIVER_SPIRIT: ['Let it try.', 'Mourn elsewhere, lady.'],
        SLIZORK: ['Let it come.', 'Choke on that, tyrant.'],
        GRAVE_KING: ['Back into the ground, then.', 'Kings kneel to me. Not the other way around.'],
        BRUTOS: ['Move, or be moved.', 'You guard doors well. Not well enough.'],
        BLOOD_COUNTESS: ['Then she will choke on it.', 'I drink better blood than yours.'],
        LONG_NIGHT: ['Darkness is my inheritance. You are a thief.', 'I was born of the dark. I do not fear its end.']
    }
};

// As cenas. h: a voz do herói ({call, lord}); hl: [fala antes, fala depois] dele para esse chefe; rival: quem solta The Long Night (onda 17)
const SCENES = {
    RIVER_SPIRIT: {
        intro: (h, hl) => [
            line('boss', 'I am the River. Everyone who crosses me... stays.'),
            line('hero', hl[0]),
            line('boss', h.lord ? "Azael's hunters crossed me once. Their bones still sing in my current. You will never reach his castle." : 'Demons, hunters... all pay the river\'s toll.')
        ],
        death: (h, hl) => [
            line('boss', 'The river... always returns... to the sea...'),
            line('hero', hl[1]),
            line('boss', `Go, ${h.call}... the swamp ahead is hungrier than I ever was...`)
        ]
    },
    SLIZORK: {
        intro: (h, hl) => [
            line('boss', h.lord ? 'Grrrk... A snack. Azael? I answer only to my belly!' : 'Grrrk... A snack walks into my mire!'),
            line('hero', hl[0]),
            line('boss', `Then I will swallow you whole, ${h.call}!`)
        ],
        death: (h, hl) => [
            line('boss', 'Grrrk... The Tyrant... sinks...'),
            line('hero', hl[1]),
            line('boss', 'The dead ahead... do not share... Grrrk...')
        ]
    },
    GRAVE_KING: {
        intro: (h, hl) => [
            line('boss', 'Kneel. This ground is my kingdom.'),
            line('hero', hl[0]),
            line('boss', h.lord ? 'My Master swore it: no one reaches his castle. You will join my subjects.' : 'None passes my gate alive. You will join my subjects.')
        ],
        death: (h, hl) => [
            line('boss', h.lord ? 'Master... forgive me... your gate has fallen...' : 'My crown... my war... ashes...'),
            line('hero', hl[1]),
            line('boss', 'The village... will not open... for you...')
        ]
    },
    BRUTOS: {
        intro: (h, hl) => [
            line('boss', `Halt. The gate stays shut, ${h.call}.`),
            line('hero', hl[0]),
            line('boss', 'I take my orders from the castle. And the castle says: nobody passes.')
        ],
        death: (h, hl) => [
            line('boss', 'A captain... falls at his own gate...'),
            line('hero', hl[1]),
            line('boss', 'Tell them... it held... as long as it could...')
        ]
    },
    DEMON_LORD: {
        intro: (h, hl) => [
            line('boss', 'I am the first fire. Kneel, or burn.'),
            line('hero', hl[0]),
            line('boss', h.lord ? 'Azael lit no flame. I burned before his name. And you will not pass.' : 'Then burn slowly.')
        ],
        death: (h, hl) => [
            line('boss', 'The first fire... never dies... it only waits...'),
            line('hero', hl[1]),
            line('boss', 'The castle... is still ahead...')
        ]
    },
    BLOOD_COUNTESS: {
        intro: (h, hl) => [
            line('boss', h.lord ? "Welcome to the castle. Azael's guests always arrive hungry... Dinner is served." : 'Welcome to the castle, demon. Even you arrive hungry... Dinner is served.'),
            line('hero', hl[0]),
            line('boss', `Come closer, ${h.call}. Bleed for me.`)
        ],
        death: (h, hl) => [
            line('boss', h.lord ? 'Azael... he promised... no light would reach me...' : 'The light... it burns... it burns...'),
            line('hero', hl[1]),
            line('boss', 'Beware... what sleeps below this castle... even I feared it...')
        ]
    },
    // Onda 17. Quem solta a fera é o rival: o Azael (para quem joga de Azael, o Demon Hunter, que não queria acordá-la)
    LONG_NIGHT: {
        intro: (h, hl, rival) => rival === 'AZAEL' ? [
            line('rival', 'Enough! My servants die like candles in the wind.'),
            line('rival', 'But below this castle, chained for centuries, sleeps a beast no hunter has ever faced.'),
            line('rival', 'I release you, Long Night! Devour the last torch!'),
            line('boss', 'Centuries... in the dark... I remember every light that died.'),
            line('hero', hl[0]),
            line('boss', 'I am the dark... and I have no end.')
        ] : [
            line('rival', 'Demon... below this castle, chained for centuries, sleeps something older than both of us.'),
            line('rival', 'I never wanted to wake it. But your torch is failing, and the chains are breaking by themselves.'),
            line('boss', 'Centuries... in the dark... I remember every light that died.'),
            line('hero', hl[0]),
            line('boss', 'I am the dark... and I have no end.'),
            line('rival', 'Then we fight it together, demon. Only this once.')
        ],
        death: (h, hl) => [
            line('boss', 'I was... before the first dawn...'),
            line('hero', hl[1]),
            line('boss', 'Light... again... after all these centuries...')
        ]
    }
};

function build(kind) {
    const out = { AZAEL: { byHero: {} }, DEMON_HUNTER: { byHero: {} } };
    for (const [model, table] of Object.entries(HERO_LINES)) {
        const rival = model === 'azael' ? 'DEMON_HUNTER' : 'AZAEL';
        const scripts = {};
        for (const [boss, hl] of Object.entries(table)) scripts[boss] = SCENES[boss][kind](HERO_VOICE[model], hl, rival);
        out[rival].byHero[model] = scripts;
        if (model === 'hunter') Object.assign(out.AZAEL, scripts);       // sem model: vale o do Demon Hunter
    }
    return out;
}

export const BOSS_INTROS = build('intro');
export const BOSS_DEATHS = build('death');
