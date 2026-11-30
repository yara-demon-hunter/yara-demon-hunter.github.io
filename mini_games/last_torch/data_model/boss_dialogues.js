// --- AS FALAS DOS CHEFES: APRESENTAÇÃO E MORTE ---
// Cada chefe (que não é o rival) fala por conta própria, com a personalidade dele, e ao cair dá as últimas palavras.
// O Azael só aparece nas ondas 3 (duelo), 17 (solta The Long Night) e 18 (revanche): ver data_model/dialogues.js e a cena da onda 17 aqui.
//
// 29/11/2026: o tom agora é de GUARDIÕES (à la Cavaleiros do Zodíaco): cada chefe protege um trecho do caminho até o castelo do Azael, se apresenta com o título e o
// lugar que guarda, e faz ao herói uma PERGUNTA sobre o que o move. A resposta é de cada herói (o credo dele), e o chefe, mesmo vencido, reconhece a força de quem passou
// e aponta para o próximo guardião. Fio da história: o Azael comprou a lealdade de cada guardião com uma promessa que não vai cumprir (aparece nas últimas palavras).
//
// Como se monta: cada chefe tem uma cena de apresentação (intro) e uma de morte (death). A fala do herói muda com quem o jogador controla
// (HERO_LINES: [abertura, resposta à pergunta do chefe, depois que ele cai]); o resto do texto é do chefe. {call} vira o jeito como os chefes chamam cada herói (HERO_VOICE.call).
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

// A voz de cada herói, por chefe: [abertura (desafio), resposta à pergunta do chefe (o credo dele), depois que o chefe cai].
// Quem joga de Brutos enfrenta o Demon Lord no lugar do Brutos.
const HERO_LINES = {
    hunter: {
        RIVER_SPIRIT: ['Not today.', 'A dawn for the ones still breathing. Nothing more.', 'Rest, lady. The river is free now.'],
        SLIZORK: ['Then it will choke.', 'No. I see a king his master left in the mud.', 'Tyrants sink like everything else. Kings, too. Rest.'],
        GRAVE_KING: ['I will not lie in one.', 'Injustice never becomes justice, king. Not in your age, not in mine.', 'Sleep, king. Your war is over.'],
        BRUTOS: ['Move, Captain.', 'Scars are proof of courage. They are medals. I wear mine for the ones I could not save.', 'Stand down, Captain. I am sorry it came to this.'],
        BLOOD_COUNTESS: ['I did not come to dine.', 'Only those who gave up on living think dreams are impossible. I have not given up.', 'Light has no mercy for the thirsty. But I hope it has some for you.'],
        LONG_NIGHT: ['Dawn is coming.', 'Because someone lit it for me once, and I promised to pass it on.', 'Then see your last one.']
    },
    ninja: {
        RIVER_SPIRIT: ['Water cannot hold what it cannot see.', 'Nothing the river can give.', 'Quiet water. Quiet end.'],
        SLIZORK: ['Too loud. Too slow.', 'I do not laugh. I wait.', 'Not a sound. Not a trace. Rest, king.'],
        GRAVE_KING: ['Then I will cut the strings.', 'Your age is dead. Mine is quiet.', 'The dead stay dead. I made sure.'],
        BRUTOS: ['You will have to find me first.', 'Every scar I own, I earned unseen.', 'Too slow for a shadow. Brave, though.'],
        BLOOD_COUNTESS: ['I do not eat with strangers.', 'I fear nothing. That is why I am still here.', 'Your thirst ends here.'],
        LONG_NIGHT: ['The dark is where I live.', 'A light does not have to last. It only has to be there when you need it.', 'You were never my night.']
    },
    rowan: {
        RIVER_SPIRIT: ['The roots drink from you too, lady.', 'To see the water run clear again.', 'The forest will remember you.'],
        SLIZORK: ['Even the mire grows flowers.', 'No. Even a swamp is a garden to someone.', 'Return to the earth. It forgives.'],
        GRAVE_KING: ['The soil has had enough of you.', 'Cruelty never takes root, king. Yours never did.', 'Let the grass grow over your war.'],
        BRUTOS: ['Captain, the forest asks you to step aside.', 'The bark of an old tree is covered in scars. It is still alive.', 'Rest, Captain. The roots will hold your gate.'],
        BLOOD_COUNTESS: ['Roses grow where blood is spilled.', 'Winter is long, Countess. But the seeds still dream of spring.', 'Bloom, Countess. Just once.'],
        LONG_NIGHT: ['Every seed waits in the dark for the dawn.', 'The dark was only ever a cradle.', 'The seed was never afraid of you.']
    },
    avgustino: {
        RIVER_SPIRIT: ['Lady of the water, be at peace.', 'Peace for your dead. And for you.', 'Go in peace, child of the river.'],
        SLIZORK: ['Pray, tyrant. It is a short prayer.', 'I pity you. That is harder to bear than mockery.', 'Amen. The mire is clean.'],
        GRAVE_KING: ['The dead must rest. I will see to it.', 'God does not change with the ages, king. Neither does justice.', 'Requiescat in pace, king.'],
        BRUTOS: ['Lay down the axe, Captain. I do not wish to bury you.', 'Scars are wounds that healed. That is the miracle.', 'I will say a prayer for the gate you kept.'],
        BLOOD_COUNTESS: ['Bring your thirst to the light, daughter of night.', 'Despair is the only true death. I refuse it.', 'May the light forgive what you could not.'],
        LONG_NIGHT: ['Even the darkest night is part of His creation.', 'A single candle has never lost an argument with the dark.', 'Dawn belongs to everyone. Even to you.']
    },
    gudran: {
        RIVER_SPIRIT: ['Step aside, lady. This is my river.', 'To see my kingdom whole before I die.', 'Flow on, lady. This kingdom thanks you.'],
        SLIZORK: ['I drained worse swamps as a boy.', 'I laugh at no king. Not even one of mud.', 'A tyrant in my land never lasts. A king, however, deserves a grave.'],
        GRAVE_KING: ['These are my dead. Give them back.', 'I wore a crown once, king. A crown that needs bones is not a crown.', 'Rest, old soldier. Your king is home.'],
        BRUTOS: ['Captain. Open the gate for your king.', 'I carry the scars of a whole kingdom, Captain. Count them.', 'You served well, Captain. Rest.'],
        BLOOD_COUNTESS: ['Madam, you dine in my hall.', 'I buried my dreams once. Then I dug them up.', 'Not one more drop in my house.'],
        LONG_NIGHT: ['Night has fallen on this kingdom before. I lit the torch then, too.', 'I have kept this flame through worse. It is not the last. It is only the next.', 'A crown is only metal. A flame is a promise.']
    },
    brutos: {
        RIVER_SPIRIT: ['I do not swim. I walk.', 'A road. A hot meal. The end of this nonsense.', 'Sorry, lady. Nothing personal.'],
        SLIZORK: ['Gladly.', 'Laugh? I am too busy hitting.', 'Swamps do not stand a chance against an axe. Rest, king.'],
        GRAVE_KING: ['Then I chop them twice.', 'I only know orders and honor, king. Yours ended with your war.', 'Stay down this time. Soldier to soldier: well fought.'],
        DEMON_LORD: ['Watch me.', 'Then I hit you again. That is the whole plan.', 'First fire? I have seen hotter tavern stoves.'],
        BLOOD_COUNTESS: ['Hungry? Come eat.', 'The men behind me. So I do not lose.', 'Dinner is cancelled.'],
        LONG_NIGHT: ['Wait and see.', 'Then I break it again. Walls do not scare me.', 'Dark is just a wall. I break walls.']
    },
    azael: {
        RIVER_SPIRIT: ['Let it try.', 'Everything. I have been taking it all my life.', 'Mourn elsewhere, lady.'],
        SLIZORK: ['Let it come.', 'Only the weak laugh at others. I do not need to.', 'Choke on that, tyrant.'],
        GRAVE_KING: ['Back into the ground, then.', 'Justice is what the winner writes. I intend to write it.', 'Kings kneel to me. Not the other way around.'],
        BRUTOS: ['Move, or be moved.', 'Mine are older than your whole army.', 'You guard doors well. Not well enough.'],
        BLOOD_COUNTESS: ['Then she will choke on it.', 'Dreams are for the unfinished. I am almost done.', 'I drink better blood than yours.'],
        LONG_NIGHT: ['Darkness is my inheritance. You are a thief.', 'I fear nothing in the dark. It is my blood.', 'I was born of the dark. I do not fear its end.']
    }
};

// As cenas. h: a voz do herói ({call, lord}); hl: [abertura, resposta, depois da queda] dele para esse chefe; rival: quem solta The Long Night (onda 17)
// Cada apresentação: o chefe se anuncia (título e o que guarda) -> o herói desafia -> o chefe conta por que luta e PERGUNTA algo -> o herói responde (credo dele) -> o chefe desafia.
// Cada morte: o chefe reconhece a força -> o herói responde -> o chefe aponta para o próximo guardião.
const SCENES = {
    RIVER_SPIRIT: {
        intro: (h, hl) => [
            line('boss', 'I am the River, warden of the first crossing. No one goes to the castle without my leave.'),
            line('hero', hl[0]),
            line('boss', h.lord ? `Azael promised my drowned a quiet shore, so I swore my current to him. Every hunter who crossed me wanted gold, glory or revenge. What do you want, ${h.call}?` : `Demons, hunters... every one of them wanted something when they crossed me. What do you want, ${h.call}?`),
            line('hero', hl[1]),
            line('boss', 'Then let the water judge you. Cross me, if your flame is stronger than my current!')
        ],
        death: (h, hl) => [
            line('boss', 'Your flame... crossed me. None ever has...'),
            line('hero', hl[2]),
            line('boss', h.lord ? `Azael lied. There is no quiet shore in his castle. Go, ${h.call}... the swamp ahead is hungrier than I ever was...` : `Go, ${h.call}... the swamp ahead is hungrier than I ever was...`)
        ]
    },
    SLIZORK: {
        intro: (h, hl) => [
            line('boss', h.lord ? 'Grrrk! I am Slizork, Tyrant of the Mire, keeper of the swamp road! Azael sends snacks now? I answer only to my belly!' : 'Grrrk! I am Slizork, Tyrant of the Mire, keeper of the swamp road! A snack walks into my mire!'),
            line('hero', hl[0]),
            line('boss', h.lord ? `The little lord gave me this crown and swore nobody would ever laugh at me again. Everybody laughs, ${h.call}. Do you?` : `Everybody laughs at the fat king of the mud, ${h.call}. Do you?`),
            line('hero', hl[1]),
            line('boss', `Grrrk... kind words taste worse than snacks. I will swallow you whole, ${h.call}!`)
        ],
        death: (h, hl) => [
            line('boss', 'Grrrk... so this is how a king feels... when the mud closes over him...'),
            line('hero', hl[2]),
            line('boss', 'Nobody laughed... at the end. Thank you... The dead ahead do not share... Grrrk...')
        ]
    },
    GRAVE_KING: {
        intro: (h, hl) => [
            line('boss', 'Kneel. I am the Grave King, warden of the road of bones. Every soldier here swore to me, and none ever left.'),
            line('hero', hl[0]),
            line('boss', h.lord ? `My Master swore no one reaches his castle, and I swore it to him. But justice changes with the ages, ${h.call}. Who are you to say mine is over?` : `None passes my gate alive. But justice changes with the ages, ${h.call}. Who are you to say mine is over?`),
            line('hero', hl[1]),
            line('boss', 'Fine words. Words never held a gate. Come, and join my subjects!')
        ],
        death: (h, hl) => [
            line('boss', h.lord ? 'Master... forgive me... your gate has fallen...' : 'My crown... my war... ashes at last...'),
            line('hero', hl[2]),
            line('boss', 'Strange... the weight is gone. The village will not open for you, but its captain keeps the gate. Be ready...')
        ]
    },
    BRUTOS: {
        intro: (h, hl) => [
            line('boss', `Halt, ${h.call}. I am Captain Brutos, warden of the castle gate. By order of the castle, nobody passes.`),
            line('hero', hl[0]),
            line('boss', `Orders are orders. A soldier who opens the gate for the enemy has already died. Tell me, ${h.call}: no one can be proud of a body without scars. Where are yours?`),
            line('hero', hl[1]),
            line('boss', 'Then show me what those scars can do. The gate stays shut!')
        ],
        death: (h, hl) => [
            line('boss', 'A captain... falls at his own gate. Good. I wanted to fall to someone who earned it...'),
            line('hero', hl[2]),
            line('boss', 'Tell them... it held... as long as it could. The hall beyond is not empty...')
        ]
    },
    DEMON_LORD: {
        intro: (h, hl) => [
            line('boss', 'I am the first fire, warden of the gate no man should open. Kneel, or burn.'),
            line('hero', hl[0]),
            line('boss', h.lord ? 'Azael lit no flame. I burned before his name. No matter how strong you are, or how many times you beat me, I will rise again. What will you do then?' : 'No matter how strong you are, or how many times you beat me, I will rise again. What will you do then?'),
            line('hero', hl[1]),
            line('boss', 'Then feel the first fire!')
        ],
        death: (h, hl) => [
            line('boss', 'The first fire... never dies... it only waits...'),
            line('hero', hl[2]),
            line('boss', 'The castle... is still ahead...')
        ]
    },
    BLOOD_COUNTESS: {
        intro: (h, hl) => [
            line('boss', h.lord ? "Welcome to the castle hall. I am the Blood Countess, mistress of Azael's table. His guests always arrive hungry... Dinner is served." : 'Welcome to the castle hall, demon. I am the Blood Countess. Even you arrive hungry... Dinner is served.'),
            line('hero', hl[0]),
            line('boss', `Such a bright little fire, ${h.call}... Everything that burns that bright is afraid of going out. What do you fear losing?`),
            line('hero', hl[1]),
            line('boss', `Fear is sweet, and so is hope. Come closer, ${h.call}... you will feel the effects of your folly.`)
        ],
        death: (h, hl) => [
            line('boss', h.lord ? 'Azael... he promised... no light would reach me...' : 'The light... it burns... and it is so warm...'),
            line('hero', hl[2]),
            line('boss', 'Beware... what sleeps below this castle... even I feared it. Do not let it take the last torch...')
        ]
    },
    // Onda 17. Quem solta a fera é o rival: o Azael (para quem joga de Azael, o Demon Hunter, que não queria acordá-la)
    LONG_NIGHT: {
        intro: (h, hl, rival) => rival === 'AZAEL' ? [
            line('rival', 'Enough! My guardians die like candles in the wind.'),
            line('rival', 'But below this castle, chained for centuries, sleeps a beast no hunter has ever faced.'),
            line('rival', 'I release you, Long Night! Devour the last torch!'),
            line('boss', 'Centuries... in the dark... I remember every light that died.'),
            line('hero', hl[0]),
            line('boss', `Every flame I swallowed was sure it would be the last to burn. Why should yours be different, ${h.call}?`),
            line('hero', hl[1]),
            line('boss', 'I am the dark... and I have no end. However many times you beat me, I will return.')
        ] : [
            line('rival', 'Demon... below this castle, chained for centuries, sleeps something older than both of us.'),
            line('rival', 'I never wanted to wake it. But your torch is failing, and the chains are breaking by themselves.'),
            line('boss', 'Centuries... in the dark... I remember every light that died.'),
            line('hero', hl[0]),
            line('boss', `Every flame I swallowed was sure it would be the last to burn. Why should yours be different, ${h.call}?`),
            line('hero', hl[1]),
            line('boss', 'I am the dark... and I have no end. However many times you beat me, I will return.'),
            line('rival', 'Then we fight it together, demon. Only this once.')
        ],
        death: (h, hl, rival) => [
            line('boss', 'I was... before the first dawn...'),
            line('hero', hl[2]),
            line('boss', 'Light... again... after all these centuries... I did not know it would be so warm...'),
            ...(rival === 'DEMON_HUNTER' ? [line('rival', 'Hunter and demon, under one torch... Remember this night, demon. I will.')] : [])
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
