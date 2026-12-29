// Fotos dos membros do AHOF: preencha o campo `img` com a URL ou caminho de arquivo
// (ex.: "/assets/membros/woongki.jpg") para exibir a foto real em círculo.
// Enquanto `img` estiver vazio (""), o app exibe o emoji correspondente.
export const MEMBER_AVATARS = {
  woongki: { name: 'Woongki', emoji: '🐤', img: '' },
  chihen:  { name: 'Chihen',  emoji: '🐰', img: '' },
  steven:  { name: 'Steven',  emoji: '🦊', img: '' },
  jl:      { name: 'JL',      emoji: '🦌', img: '' },
} as const;

export type AhofMemberKey = keyof typeof MEMBER_AVATARS;

export type QuoteFilter = 'todas' | 'foco' | 'ahof';

export interface AhofQuote {
  id: string;
  type: 'ahof';
  member: AhofMemberKey;
  trigger: 'estudo' | 'treino';
  text: string;
}

export interface FocusQuote {
  id: string;
  type: 'foco';
  text: string;
  author: string | null; // null ou 'Lema' para lemas curtos próprios — nunca atribuir falsamente a autores reais
  isMotto?: boolean;
  icon: 'zap' | 'target' | 'scroll';
}

export type UnifiedQuote = AhofQuote | FocusQuote;

// ESTATUTOS TRAVADOS: PROIBIDO gerar, editar ou inventar qualquer outra frase de membro do AHOF.
// Exclusivamente estas 5 frases exatas:
export const AHOF_QUOTES: readonly AhofQuote[] = [
  {
    id: 'ahof-1',
    type: 'ahof',
    member: 'woongki',
    trigger: 'estudo',
    text: 'Cha Woongki não estuda e é foda, mas isso não se aplica a você. Vai estudar',
  },
  {
    id: 'ahof-2',
    type: 'ahof',
    member: 'chihen',
    trigger: 'treino',
    text: 'Será que o Chihen ficaria orgulhoso de você pulando o treino diário?',
  },
  {
    id: 'ahof-3',
    type: 'ahof',
    member: 'woongki',
    trigger: 'treino',
    text: 'Só porque o Woongki pula o treino não quer dizer que você também pode, tá?',
  },
  {
    id: 'ahof-4',
    type: 'ahof',
    member: 'steven',
    trigger: 'treino',
    text: 'O Steven deve estar treinando agora. Adivinha quem devia também?',
  },
  {
    id: 'ahof-5',
    type: 'ahof',
    member: 'jl',
    trigger: 'treino',
    text: 'Se você quer ser boa como o JL devia estar treinando, não no Twitter',
  },
];

// Frases famosas reais (com autor verdadeiro) + lemas curtos diretos de disciplina (sem falsa atribuição)
export const FOCUS_QUOTES: readonly FocusQuote[] = [
  {
    id: 'foco-1',
    type: 'foco',
    text: 'Não é porque temos pouco tempo que desperdiçamos muito; desperdiçamos muito porque vivemos como se tivéssemos tempo de sobra.',
    author: 'Sêneca',
    icon: 'scroll',
  },
  {
    id: 'foco-2',
    type: 'foco',
    text: 'Primeiro diga a si mesmo o que você quer ser; depois faça o que precisa ser feito.',
    author: 'Epiteto',
    icon: 'target',
  },
  {
    id: 'foco-3',
    type: 'foco',
    text: 'Não perca mais tempo discutindo o que é uma boa pessoa. Seja uma.',
    author: 'Marco Aurélio',
    icon: 'zap',
  },
  {
    id: 'foco-4',
    type: 'foco',
    text: 'Somos aquilo que fazemos repetidamente. A excelência, portanto, não é um ato, mas um hábito.',
    author: 'Aristóteles',
    icon: 'target',
  },
  {
    id: 'foco-5',
    type: 'foco',
    text: 'Enquanto adiamos, a vida passa correndo.',
    author: 'Sêneca',
    icon: 'scroll',
  },
  {
    id: 'foco-6',
    type: 'foco',
    text: 'Você tem poder sobre a sua mente — não sobre eventos externos. Perceba isso e encontrará força.',
    author: 'Marco Aurélio',
    icon: 'scroll',
  },
  {
    id: 'foco-7',
    type: 'foco',
    text: 'Quanto tempo mais você vai esperar antes de exigir o melhor de si mesma?',
    author: 'Epiteto',
    icon: 'zap',
  },
  {
    id: 'foco-8',
    type: 'foco',
    text: 'Não importa quão devagar você vá, desde que não pare.',
    author: 'Confúcio',
    icon: 'target',
  },
  {
    id: 'foco-9',
    type: 'foco',
    text: 'Você pode adiar, mas o tempo não vai.',
    author: 'Benjamin Franklin',
    icon: 'scroll',
  },
  {
    id: 'foco-10',
    type: 'foco',
    text: 'A primeira e maior vitória é conquistar a si mesmo.',
    author: 'Platão',
    icon: 'target',
  },
  {
    id: 'foco-11',
    type: 'foco',
    text: 'Nenhuma grande coisa é criada de repente.',
    author: 'Epiteto',
    icon: 'scroll',
  },
  {
    id: 'foco-12',
    type: 'foco',
    text: 'O começo é a parte mais importante do trabalho.',
    author: 'Platão',
    icon: 'zap',
  },
  // Lemas diretos próprios (sem atribuição a autores reais)
  {
    id: 'foco-13',
    type: 'foco',
    text: 'Fecha o Twitter. Abre o caderno. Sua aprovação não vai cair da timeline.',
    author: null,
    isMotto: true,
    icon: 'zap',
  },
  {
    id: 'foco-14',
    type: 'foco',
    text: 'Disciplina é trocar o prazer de 5 minutos pelo orgulho de um ano inteiro.',
    author: null,
    isMotto: true,
    icon: 'target',
  },
  {
    id: 'foco-15',
    type: 'foco',
    text: 'Quem quer resultado para de negociar com a preguiça todo santo dia.',
    author: null,
    isMotto: true,
    icon: 'zap',
  },
  {
    id: 'foco-16',
    type: 'foco',
    text: 'Mais um scroll não vai te deixar mais perto da CNH, do B2 ou dos 70 kg.',
    author: null,
    isMotto: true,
    icon: 'zap',
  },
  {
    id: 'foco-17',
    type: 'foco',
    text: 'Vontade vai e volta. Rotina é o que te faz cumprir mesmo sem vontade.',
    author: null,
    isMotto: true,
    icon: 'target',
  },
  {
    id: 'foco-18',
    type: 'foco',
    text: 'Se você não tem 30 minutos para treinar e estudar, tem 30 minutos perdidos no celular.',
    author: null,
    isMotto: true,
    icon: 'zap',
  },
  {
    id: 'foco-19',
    type: 'foco',
    text: 'Não espere segunda-feira. O dia que você joga fora hoje cobra juros amanhã.',
    author: null,
    isMotto: true,
    icon: 'target',
  },
  {
    id: 'foco-20',
    type: 'foco',
    text: 'Ou você controla o seu tempo, ou o algoritmo decide o seu futuro.',
    author: null,
    isMotto: true,
    icon: 'zap',
  },
  {
    id: 'foco-21',
    type: 'foco',
    text: 'Fazer o básico bem feito todos os dias vence qualquer surto de motivação.',
    author: null,
    isMotto: true,
    icon: 'target',
  },
  {
    id: 'foco-22',
    type: 'foco',
    text: 'Desconforto de 1 hora ou arrependimento de 1 ano. Escolha.',
    author: null,
    isMotto: true,
    icon: 'zap',
  },
];
