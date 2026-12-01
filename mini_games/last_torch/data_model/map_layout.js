// --- O MAPA ENTRE AS TELAS: LAYOUT ---
// Gravado pelo editor do mapa (Ateliê: _library/atelie/map_editor.html, pelo servidor atelie/serve.py). Pode editar à mão também.
// Tudo em PIXELS da imagem do mapa (images/map/map.webp, 1375 x 767); o jogo converte para porcentagem, então vale em qualquer tela.
//   screens  as 6 telas na ordem: id do cenário, nome (aparece no jogo), node (onde fica no mapa) e leg (o caminho daqui até a PRÓXIMA tela; o 1º e o
//            último ponto são os nós das duas telas; null na última)
//   labels   textos por cima do mapa: text, x, y (centro), size (altura da letra em pixels do mapa), color, font ('cinzel' ou 'inter'), weight, italic,
//            rot (graus), shadow (true/false), opacity (0 a 1)
//   boss     (dentro de cada tela) onde ficam as caras dos chefes dessa tela: o CENTRO do grupo, em pixels do mapa
//   bosses   as caras dos chefes em silhueta, no desktop: size (% da largura do mapa), gap (% entre elas), darkness (0 = colorida, 1 = silhueta preta;
//            só vale para quem ainda não foi vencido), border e beatenBorder (cores da borda)
//   profiles celular deitado (landscape) e em pé (portrait): size, gap e boss (o centro do grupo de cada uma das 6 telas, em pixels do mapa) próprios
//   marker   o retrato do herói que anda: size (% da largura do mapa), border (cor), borderWidth (px)
//   nodes    as bolinhas das telas: size (% da largura), done (já passou), idle (ainda não), next (a próxima)
//   walk     seconds: quanto dura a caminhada
//   texts    title / sub / button: {to} e {from} viram o nome das telas
export const MAP_LAYOUT = {
    screens: [
        {
            id: "dark_forest_2",
            name: "Dark Forest",
            node: [173, 459],
            leg: [
                [173, 459],
                [232, 486],
                [273, 490],
                [315, 463],
                [337, 419],
                [364, 390],
                [434, 383]
            ],
            boss: [248, 568],
            stars: [177, 505]
        },
        {
            id: "river_crossing_2",
            name: "River Crossing",
            node: [434, 383],
            leg: [
                [434, 383],
                [500, 370],
                [534, 342],
                [576, 315],
                [616, 308],
                [661, 316],
                [700, 354]
            ],
            boss: [501, 482],
            stars: [434, 425]
        },
        {
            id: "swamp",
            name: "Swamp",
            node: [700, 354],
            leg: [
                [700, 354],
                [723, 403],
                [736, 460],
                [747, 509],
                [773, 544],
                [839, 545],
                [907, 537]
            ],
            boss: [768, 449],
            stars: [700, 396]
        },
        {
            id: "graveyard_2",
            name: "Graveyard",
            node: [907, 537],
            leg: [
                [907, 537],
                [947, 548],
                [1010, 590],
                [1070, 580],
                [1103, 516],
                [1148, 494],
                [1163, 448]
            ],
            boss: [970, 630],
            stars: [907, 579]
        },
        {
            id: "village_gate_3",
            name: "Village",
            node: [1163, 448],
            leg: [
                [1163, 448],
                [1105, 382],
                [1059, 347],
                [1044, 294],
                [1080, 255],
                [1151, 248],
                [1192, 217]
            ],
            boss: [1232, 548],
            stars: [1163, 490]
        },
        {
            id: "castle_gate_2",
            name: "Castle",
            node: [1192, 217],
            leg: null,
            boss: [1053, 276],
            stars: [1043, 215]
        }
    ],
    labels: [
        {
            text: "Dark Forest",
            x: 191,
            y: 639,
            size: 34,
            color: "#3b2a14",
            font: "cinzel",
            weight: 700,
            italic: false,
            rot: 0,
            shadow: true,
            opacity: 1
        },
        {
            text: "River Crossing",
            x: 440,
            y: 208,
            size: 34,
            color: "#3b2a14",
            font: "cinzel",
            weight: 700,
            italic: false,
            rot: 0,
            shadow: true,
            opacity: 1
        },
        {
            text: "Swamp",
            x: 724,
            y: 164,
            size: 34,
            color: "#3b2a14",
            font: "cinzel",
            weight: 700,
            italic: false,
            rot: 0,
            shadow: true,
            opacity: 1
        },
        {
            text: "Graveyard",
            x: 913,
            y: 373,
            size: 34,
            color: "#3b2a14",
            font: "cinzel",
            weight: 700,
            italic: false,
            rot: 0,
            shadow: true,
            opacity: 1
        },
        {
            text: "Village",
            x: 1137,
            y: 613,
            size: 34,
            color: "#3b2a14",
            font: "cinzel",
            weight: 700,
            italic: false,
            rot: 0,
            shadow: true,
            opacity: 1
        },
        {
            text: "Castle",
            x: 1092,
            y: 83,
            size: 34,
            color: "#3b2a14",
            font: "cinzel",
            weight: 700,
            italic: false,
            rot: 0,
            shadow: true,
            opacity: 1
        }
    ],
    bosses: {
        size: 6.2,
        gap: 0.6,
        darkness: 0.5,
        border: "#f87171",
        beatenBorder: "#4e9f23"
    },
    profiles: {
        landscape: {
            marker: 7,
            size: 6,
            gap: 0.6,
            boss: [
                [171, 594],
                [436, 499],
                [706, 473],
                [910, 650],
                [1161, 555],
                [1097, 294]
            ],
            stars: [
                [178, 507],
                [434, 425],
                [700, 396],
                [907, 579],
                [1163, 490],
                [1104, 228]
            ],
            markerOffset: [2, 7]
        },
        portrait: {
            marker: 8,
            size: 6,
            gap: 0.6,
            boss: [
                [174, 582],
                [438, 501],
                [698, 476],
                [896, 653],
                [1168, 557],
                [1060, 259]
            ],
            stars: [
                [173, 501],
                [434, 425],
                [700, 396],
                [907, 579],
                [1163, 490],
                [1056, 195]
            ],
            markerOffset: [4, -7]
        }
    },
    marker: {
        size: 7,
        border: "#0050dc",
        borderWidth: 1,
        offset: [1, -67]
    },
    nodes: {
        size: 2.8,
        done: "#4f9c26",
        idle: "rgba(92, 64, 36, 0.55)",
        next: "#b91c1c"
    },
    walk: {
        seconds: 3
    },
    texts: {
        title: "ON TO THE {to}",
        sub: "{from}  ▶  {to}",
        button: "CONTINUE ▶"
    }
};
