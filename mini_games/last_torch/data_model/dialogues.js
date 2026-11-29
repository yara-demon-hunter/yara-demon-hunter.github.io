// --- DIÁLOGOS DOS DUELOS E DAS PROVOCAÇÕES ---
// Curtos e diretos: cada cena tem 3 falas, e a última deixa no ar que a PRÓXIMA tela será impossível (para o jogador querer ir ver).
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
                { who: 'rival', text: 'Over? I am only beginning!' }
            ],
            after: [
                { who: 'rival', text: 'Curse you! Come to my castle... if you can reach it.' },
                { who: 'hero', text: 'Run. I will find you.' },
                { who: 'rival', text: 'You will never cross that river alive!' }
            ]
        },
        final: {
            before: [
                { who: 'rival', text: "The Long Night, undone... Useless beast." },
                { who: 'rival', text: "A job well done is a job you do yourself." },
                { who: 'hero', text: "No more running, Azael." },
                { who: 'rival', text: "Then come. Let me finish you myself!" }
            ],
            after: [
                { who: 'rival', text: 'How... can a mere human beat me?' },
                { who: 'hero', text: 'I fought for the light.' },
                { who: 'rival', text: '...Then take your dawn.' }
            ]
        },
        byHero: {
            gudran: {
                first: {
                    before: [
                        { who: 'rival', text: 'An old man with a stick? The dark will eat you!' },
                        { who: 'hero', text: 'I buried better demons than you, boy.' },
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
                        { who: 'rival', text: '...The night is yours, my lord.' }
                    ]
                }
            },
            brutos: {
                first: {
                    before: [
                        { who: 'rival', text: 'A captain with an axe? Brave... or stupid.' },
                        { who: 'hero', text: 'Azael. Come closer.' },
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
                        { who: 'rival', text: '...The night is yours, ninja.' }
                    ]
                }
            },
            rowan: {
                first: {
                    before: [
                        { who: 'rival', text: 'A druid? Go home and water your flowers!' },
                        { who: 'hero', text: 'Azael. Leave the forest in peace.' },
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
                        { who: 'rival', text: '...The night is yours, druid.' }
                    ]
                }
            },
            avgustino: {
                first: {
                    before: [
                        { who: 'rival', text: 'A priest? Save your sermon for the grave!' },
                        { who: 'hero', text: 'I know what you are, Azael.' },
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
                { who: 'rival', text: 'My blade will decide.' }
            ],
            after: [
                { who: 'rival', text: 'Curse you, demon...' },
                { who: 'hero', text: 'You hunt the wrong enemy.' },
                { who: 'rival', text: 'A demon is a demon. We are not done!' }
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
                { who: 'rival', text: '...Go. I will be watching.' }
            ]
        }
    }
};

// Segundos por letra no efeito de máquina de escrever
export const DIALOGUE_TYPE_SECONDS = 0.01;

// --- APRESENTAÇÃO E MORTE DOS CHEFES ---
// Os chefes do meio do caminho falam por conta própria (e ao cair dão as últimas palavras): data_model/boss_dialogues.js.
// O Azael só fala aqui, nas ondas 3 e 18 (e na 17, quando solta The Long Night: cena em boss_dialogues.js).
export { BOSS_INTROS, BOSS_DEATHS } from './boss_dialogues.js';
