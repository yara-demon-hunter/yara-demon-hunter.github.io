// --- DIÁLOGOS DOS DUELOS E DAS PROVOCAÇÕES ---
// 29/11/2026: mais ricos e emocionais (tom de Cavaleiros do Zodíaco): o Azael tem um motivo, o herói responde com o credo dele, e o fim do duelo aponta para o próximo guardião.
// Cada cena tem de 3 a 7 falas; a última do 1º duelo deixa no ar que a PRÓXIMA tela será impossível (para o jogador querer ir ver).
// A história: o Demon Hunter quer parar o Azael. Azael, que não mede as palavras, foge para o castelo e faz de tudo para atrapalhar o caminho.
// DUEL_DIALOGUES (js/ui/dialogue.js): o duelo com o rival, quando ele surge (before) e quando ele cai (after). first: onda 3; final: revanche, onda 18.
// Chave: o rival. byHero: falas próprias de um herói (chave = model de data_model/heroes.js); sem ele, valem as de cima.
// who: 'rival' (o boss do duelo, ou quem provoca), 'hero' (quem o jogador controla) ou 'boss' (o chefe que chega nas provocações; o retrato dele
// toma o lugar do rival enquanto fala).
export const DUEL_DIALOGUES = {
    // Jogando com o Demon Hunter, contra o Azael
    AZAEL: {
        first: {
            before: [
                { who: 'rival', text: 'A hunter. Come to die in my forest?' },
                { who: 'hero', text: 'Your days of evil are over, Azael.' },
                { who: 'rival', text: 'Evil is only a word the winners chose.' },
                { who: 'hero', text: 'Injustice never becomes justice, Azael. Not by any name.' },
                { who: 'rival', text: 'Over? I am only beginning! Every road to my castle has a guardian who will not let you through!' }
            ],
            after: [
                { who: 'rival', text: 'Curse you... You fight like someone who has lost everything.' },
                { who: 'hero', text: 'No. Like someone who still has something to protect.' },
                { who: 'rival', text: 'Then protect it from the river! Come to my castle... if you can reach it.' },
                { who: 'hero', text: 'Run, Azael. I will find you.' },
                { who: 'rival', text: 'You will never cross that river alive!' }
            ]
        },
        final: {
            before: [
                { who: 'rival', text: "The Long Night, undone... Useless beast." },
                { who: 'rival', text: "My guardians, one by one, fallen. Not a single one held you." },
                { who: 'rival', text: "A job well done is a job you do yourself." },
                { who: 'hero', text: "No more running, Azael. Every guardian you sent asked me why I fight. Now I ask you." },
                { who: 'rival', text: "Because the dark never asks anything of me. It simply gives." },
                { who: 'hero', text: "And in the end it takes everything." },
                { who: 'rival', text: "Then come. Let me finish you myself!" }
            ],
            after: [
                { who: 'rival', text: 'How... can a mere human beat me?' },
                { who: 'hero', text: 'I am not alone. Every light your guardians tried to put out is burning in me.' },
                { who: 'rival', text: 'Even if my body is cut to pieces... I never saw the dawn, hunter. What does it look like?' },
                { who: 'hero', text: 'Like this. Look.' },
                { who: 'rival', text: '...Then take your dawn. Protect it for both of us.' }
            ]
        },
        byHero: {
            gudran: {
                first: {
                    before: [
                        { who: 'rival', text: 'An old man with a stick? The dark will eat you!' },
                        { who: 'hero', text: 'I buried better demons than you, boy.' },
                        { who: 'rival', text: 'Old kings die forgotten, old man. Who even remembers your name?' },
                        { who: 'hero', text: 'The torch remembers. That is enough.' },
                        { who: 'rival', text: 'Then bleed like a king!' }
                    ],
                    after: [
                        { who: 'rival', text: 'Damn you, old man! My castle awaits... if you survive the road.' },
                        { who: 'hero', text: 'A king hunts what flees him.' },
                        { who: 'rival', text: 'You will never cross that river alive!' }
                    ]
                },
                final: {
                    before: [
                        { who: 'rival', text: "The Night fell to an old fool? Useless beast." },
                        { who: 'rival', text: "A job well done is a job you do yourself." },
                        { who: 'hero', text: "This kingdom is mine." },
                        { who: 'rival', text: "Then die in it!" }
                    ],
                    after: [
                        { who: 'rival', text: 'A king without a crown... and I cannot break you.' },
                        { who: 'hero', text: 'A crown is only metal.' },
                        { who: 'hero', text: 'A flame is a promise, boy. Keep yours.' },
                        { who: 'rival', text: '...The night is yours, my lord.' }
                    ]
                }
            },
            brutos: {
                first: {
                    before: [
                        { who: 'rival', text: 'A captain with an axe? Brave... or stupid.' },
                        { who: 'hero', text: 'Azael. Come closer.' },
                        { who: 'rival', text: 'Walls fall, Captain. All of them.' },
                        { who: 'hero', text: 'Not the ones I stand behind.' },
                        { who: 'rival', text: 'Gladly. I will carve you!' }
                    ],
                    after: [
                        { who: 'rival', text: 'You hit like a falling wall! My castle awaits, Captain... if you reach it.' },
                        { who: 'hero', text: 'Then I will knock the gate down.' },
                        { who: 'rival', text: 'You will never cross that river alive!' }
                    ]
                },
                final: {
                    before: [
                        { who: 'rival', text: "An axe broke the Night itself?! Useless beast." },
                        { who: 'rival', text: "A job well done is a job you do yourself." },
                        { who: 'hero', text: "I end it here." },
                        { who: 'rival', text: "Then die at my gate!" }
                    ],
                    after: [
                        { who: 'rival', text: 'A wall that walks... How do I break you?' },
                        { who: 'hero', text: 'You do not.' },
                        { who: 'hero', text: 'Rest. Even walls tire.' },
                        { who: 'rival', text: '...The night is yours, Captain.' }
                    ]
                }
            },
            // Kuro, o ninja: poucas palavras, frio, sempre um passo à frente
            ninja: {
                first: {
                    before: [
                        { who: 'rival', text: 'A shadow with a sword. Who sent you?' },
                        { who: 'hero', text: 'No one. I came for the demon.' },
                        { who: 'rival', text: 'You hide behind silence because you have nothing to say.' },
                        { who: 'hero', text: 'Silence is what remains when everything has been said.' },
                        { who: 'rival', text: 'Then come and find me, little shadow!' }
                    ],
                    after: [
                        { who: 'rival', text: 'Too fast... Fine. The castle awaits, ninja.' },
                        { who: 'hero', text: 'I will be there before you.' },
                        { who: 'rival', text: 'You will never cross that river alive!' }
                    ]
                },
                final: {
                    before: [
                        { who: 'rival', text: "You killed the Night while I looked away?! Useless beast." },
                        { who: 'rival', text: "A job well done is a job you do yourself." },
                        { who: 'hero', text: "You never saw me. That was the plan." },
                        { who: 'rival', text: "I see you now!" }
                    ],
                    after: [
                        { who: 'rival', text: 'Even the dark... fears you.' },
                        { who: 'hero', text: 'Silence is enough. Rest.' },
                        { who: 'hero', text: 'Remember me. Quietly.' },
                        { who: 'rival', text: '...The night is yours, ninja.' }
                    ]
                }
            },
            rowan: {
                first: {
                    before: [
                        { who: 'rival', text: 'A druid? Go home and water your flowers!' },
                        { who: 'hero', text: 'Azael. Leave the forest in peace.' },
                        { who: 'rival', text: 'Roots rot, druid. Everything in this forest answers to me now.' },
                        { who: 'hero', text: 'The forest is older than you. It will outlast you.' },
                        { who: 'rival', text: 'Peace is for the dead!' }
                    ],
                    after: [
                        { who: 'rival', text: 'Roots and roses... Curse you! My castle awaits, druid, if you survive the road.' },
                        { who: 'hero', text: 'I will come. Only to stop you.' },
                        { who: 'rival', text: 'You will never cross that river alive!' }
                    ]
                },
                final: {
                    before: [
                        { who: 'rival', text: "The Night wilted for a druid?! Useless beast." },
                        { who: 'rival', text: "A job well done is a job you do yourself." },
                        { who: 'hero', text: "It does not have to end in blood." },
                        { who: 'rival', text: "It will!" }
                    ],
                    after: [
                        { who: 'rival', text: 'How does something so gentle keep winning?' },
                        { who: 'hero', text: 'Patience. Rest now.' },
                        { who: 'hero', text: 'Even you will grow back, if you let the sun in.' },
                        { who: 'rival', text: '...The night is yours, druid.' }
                    ]
                }
            },
            avgustino: {
                first: {
                    before: [
                        { who: 'rival', text: 'A priest? Save your sermon for the grave!' },
                        { who: 'hero', text: 'I know what you are, Azael.' },
                        { who: 'rival', text: 'Your God abandoned this forest long before I arrived.' },
                        { who: 'hero', text: 'Then I will carry Him here myself.' },
                        { who: 'rival', text: 'Then pray, father!' }
                    ],
                    after: [
                        { who: 'rival', text: 'Impossible... A priest?! Find me at my castle, if you survive the road.' },
                        { who: 'hero', text: 'Whatever it costs me, I will.' },
                        { who: 'rival', text: 'You will never cross that river alive!' }
                    ]
                },
                final: {
                    before: [
                        { who: 'rival', text: "A priest unmade the Night?! Useless beast." },
                        { who: 'rival', text: "A job well done is a job you do yourself." },
                        { who: 'hero', text: "I will stop you. At any cost." },
                        { who: 'rival', text: "Even your soul?" }
                    ],
                    after: [
                        { who: 'rival', text: 'I laughed at you... I was wrong.' },
                        { who: 'hero', text: 'I already paid the price.' },
                        { who: 'hero', text: 'God forgives. It is only left for you to ask.' },
                        { who: 'rival', text: '...Keep your flame, priest.' }
                    ]
                }
            }
        }
    },
    // Jogando com o Azael, contra o Demon Hunter
    DEMON_HUNTER: {
        first: {
            before: [
                { who: 'rival', text: 'A demon with a torch? Lies!' },
                { who: 'hero', text: 'I hunt my own kind. Move.' },
                { who: 'rival', text: 'Demons do not hunt demons. Demons feast on hunters.' },
                { who: 'hero', text: 'Then I am a poor demon. What you should fear is in the castle ahead. Move.' },
                { who: 'rival', text: 'My blade will decide.' }
            ],
            after: [
                { who: 'rival', text: 'Curse you, demon... Why do I feel no hatred?' },
                { who: 'hero', text: 'Because you hunt the wrong enemy.' },
                { who: 'rival', text: 'A demon is a demon. We are not done!' },
                { who: 'hero', text: 'Then follow me. See it with your own eyes.' }
            ]
        },
        final: {
            before: [
                { who: 'rival', text: "The Night is dead, demon. The chains are broken for good." },
                { who: 'rival', text: "We stood together once. That was the last time." },
                { who: 'hero', text: "You still do not see the enemy." },
                { who: 'rival', text: "Then show me." }
            ],
            after: [
                { who: 'rival', text: 'A demon... guarding the flame?' },
                { who: 'hero', text: 'We hunt the same darkness.' },
                { who: 'rival', text: 'The flames of our lives will fade soon... what remains of us may protect the torch together.' },
                { who: 'hero', text: 'Then let it be together.' },
                { who: 'rival', text: '...Go. I will be watching.' }
            ]
        }
    }
};

// --- ABERTURA DA NOITE (29/11/2026) ---
// Uma troca rápida, só de duas falas, quando uma noite NOVA começa (não ao continuar nem no treino): o rival solta os monstros e o herói responde; depois a caçada começa.
// Chave: o rival de quem joga (RIVAL_OF em bosses.js); byHero: a abertura própria de cada herói, sem ela vale a default. Qualquer toque, clique, Espaço ou Enter passa as falas.
export const OPENING_DIALOGUES = {
    AZAEL: {
        default: [
            { who: 'rival', text: 'The last torch of the forest... Go, my children. Snuff it out.' },
            { who: 'hero', text: 'Stop hiding behind your monsters, Azael.' }
        ],
        // Cada herói chega com a própria voz (chave = model de data_model/heroes.js). Curtas: o rival muda um pouco e o herói responde à altura dele
        byHero: {
            ninja: [
                { who: 'rival', text: 'A shadow guards the torch? Go, my children. Snuff them both.' },
                { who: 'hero', text: 'The dark is my home, Azael. Send more.' }
            ],
            rowan: [
                { who: 'rival', text: 'A druid and his little forest. Go, my children. Burn it down.' },
                { who: 'hero', text: 'The forest does not burn so easily.' }
            ],
            avgustino: [
                { who: 'rival', text: 'A priest and a candle. Go, my children. Silence his prayer.' },
                { who: 'hero', text: 'Send them. I will pray for each one.' }
            ],
            gudran: [
                { who: 'rival', text: 'An old king and his little fire. Go, my children. Bury him.' },
                { who: 'hero', text: 'I have buried bigger armies, boy.' }
            ],
            brutos: [
                { who: 'rival', text: 'A captain and a torch. Go, my children. Break them both.' },
                { who: 'hero', text: 'Walls do not break easy, Azael.' }
            ]
        }
    },
    // Jogando de Azael, o rival é o Demon Hunter
    DEMON_HUNTER: {
        default: [
            { who: 'rival', text: 'The dark is waking, demon. Whatever you are, it hunts you too.' },
            { who: 'hero', text: 'Let it come.' }
        ]
    }
};

// A abertura de quem joga com o herói `model` (a dele, ou a padrão do rival)
export function openingScript(rival, model) {
    const set = OPENING_DIALOGUES[rival];
    return set?.byHero?.[model] ?? set?.default;
}

// Segundos por letra no efeito de máquina de escrever
export const DIALOGUE_TYPE_SECONDS = 0.01;

// --- APRESENTAÇÃO E MORTE DOS CHEFES ---
// Os chefes do meio do caminho falam por conta própria (e ao cair dão as últimas palavras): data_model/boss_dialogues.js.
// O Azael só fala aqui, nas ondas 3 e 18 (e na 17, quando solta The Long Night: cena em boss_dialogues.js).
export { BOSS_INTROS, BOSS_DEATHS } from './boss_dialogues.js';
