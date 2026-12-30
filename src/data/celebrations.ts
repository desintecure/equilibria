export const CELEBRATION_IMAGES: readonly string[] = [
  'https://64.media.tumblr.com/319f0351e74b78354165c0af324c12aa/845e61d4a10b04c7-c7/s1280x1920/65b755303fc7e554a09f4946af2b5c23e055158e.gifv',
  'https://64.media.tumblr.com/e8a7e37a10c151f17669bb4f72fbdb9d/2b3b22314c68eec5-90/s540x810/2c15bbff27d3a4e50fe264391a4930c85a49b3f8.gifv',
  'https://64.media.tumblr.com/206be5a5404bfcb0eacdd25a6696df55/c4aacc1048451014-dc/s1280x1920/85d230b9a629e30fd8cbcc8adbe23e18ddf502df.gifv',
  'https://64.media.tumblr.com/4debd9c3f46a6cc9b4060ff07e1f9063/ddd2b1080e5cf211-a8/s1280x1920/b0347de05ba17ea92b16fdf181213d1da692e6ee.gifv',
  'https://64.media.tumblr.com/cc01b195572663413d034af1ca03e99c/2b3b22314c68eec5-78/s1280x1920/3a68a2ca73c86fe420417df5bf38fc17221f56c1.gifv',
  'https://64.media.tumblr.com/e39e75ae0528ca1d1be6ed6c61064b4b/2b3b22314c68eec5-01/s1280x1920/1fdc39e711bbb92e0bcfcd0e9bf2c143a4c65379.gifv',
  'https://64.media.tumblr.com/2340979e978645142a26b73c8a2d5b02/f978e868a447b82a-2a/s1280x1920/eb4017c1d5c719ae295d2c04cd30be366ec6be4d.gifv',
  'https://64.media.tumblr.com/ef6ac2159ee15ec92787173c81857c1f/f978e868a447b82a-19/s1280x1920/91a197c5f99305ceb6bab52c4e1a336455e2cfb1.gifv',
  'https://64.media.tumblr.com/aefd62274efafebef8b7880c2eff7b3f/6f19f214984d1eb8-c7/s1280x1920/ed9ee1a992f49d9eaffcb1738817ced0a1d45bdc.gifv',
  'https://64.media.tumblr.com/730188e5d202a132c6cdbd719608439b/6f19f214984d1eb8-50/s1280x1920/e37dc85e0d52eb6125f1f2a62cfa103aef5df152.gifv',
];

export const BASE_MILESTONES = [5, 10, 15, 30, 60, 90] as const;

export function getAchievedMilestone(streak: number): number | null {
  if (streak < 5) return null;
  if (streak >= 365 && streak < 390) return 365;
  if (streak >= 120) {
    const step = Math.floor(streak / 30) * 30;
    return step === 360 && streak >= 365 ? 365 : step;
  }
  for (let i = BASE_MILESTONES.length - 1; i >= 0; i--) {
    if (streak >= BASE_MILESTONES[i]) return BASE_MILESTONES[i];
  }
  return null;
}

export function getMilestoneLabel(milestone: number): string {
  if (milestone === 0) return 'PRIMEIRO PASSO';
  if (milestone === 30) return '1 mês';
  if (milestone === 60) return '2 meses';
  if (milestone === 90) return '3 meses';
  if (milestone === 365) return '1 ano';
  if (milestone > 90 && milestone % 30 === 0) {
    return `${milestone / 30} meses`;
  }
  return `${milestone} dias`;
}

export interface CelebrationCopy {
  badge: string;
  title: string;
  message: string;
}

export function getCelebrationCopy(milestone: number, isWelcome = false): CelebrationCopy {
  if (isWelcome || milestone === 0) {
    return {
      badge: 'PRIMEIRO PASSO',
      title: 'Parabéns por ter começado!',
      message:
        'O primeiro passo foi dado. Agora o jogo é simples: fecha as distrações, cumpre o plano todos os dias e mantém a constância até virar rotina.',
    };
  }
  if (milestone === 5) {
    return {
      badge: 'MARCO ALCANÇADO · 5 DIAS SEGUIDOS',
      title: '5 dias seguidos no foco!',
      message:
        'Você quebrou a inércia inicial. Cinco dias executando sem sumir já mostram que não é só promessa — protege essa sequência hoje.',
    };
  }
  if (milestone === 10) {
    return {
      badge: 'MARCO ALCANÇADO · 10 DIAS SEGUIDOS',
      title: '10 dias firmes! Dobro do começo.',
      message:
        'Dez dias seguidos colocando estudo, leitura, hobby ou treino na frente do feed. Continua cortando desculpa e empilhando resultado.',
    };
  }
  if (milestone === 15) {
    return {
      badge: 'MARCO ALCANÇADO · 15 DIAS SEGUIDOS',
      title: 'Meio mês de pura disciplina!',
      message:
        'Quinze dias sem quebrar a corrente. A mente tenta negociar um descanso fora de hora — não cede, a meta de 30 dias já está perto.',
    };
  }
  if (milestone === 30) {
    return {
      badge: 'MARCO ALCANÇADO · 30 DIAS (1 MÊS)',
      title: '1 mês inteiro sem parar!',
      message:
        'Trinta dias seguidos cumprindo sua palavra consigo mesma. Isso já virou prova real de caráter e constância. Rumo aos 60!',
    };
  }
  if (milestone === 60) {
    return {
      badge: 'MARCO ALCANÇADO · 60 DIAS (2 MESES)',
      title: '2 meses de execução imparável!',
      message:
        'Sessenta dias escolhendo seus objetivos no lugar de prazeres baratos. Seu inglês, concurso, CNH e corpo agradecem cada dia somado.',
    };
  }
  if (milestone === 90) {
    return {
      badge: 'MARCO ALCANÇADO · 90 DIAS (3 MESES)',
      title: '3 meses completos no ritmo!',
      message:
        'Noventa dias construindo uma versão muito mais forte de você. Agora não é fase: é estilo de vida. O próximo marco é 120 dias!',
    };
  }
  if (milestone === 180) {
    return {
      badge: 'MARCO ALCANÇADO · 180 DIAS (6 MESES)',
      title: 'Meio ano de constância real!',
      message:
        'Cento e oitenta dias seguidos sem abandonar o plano. Pouca gente sustenta isso por tanto tempo. Mantém a cabeça firme rumo a 1 ano!',
    };
  }
  if (milestone >= 365) {
    return {
      badge: `MARCO ALCANÇADO · ${milestone} DIAS (${milestone === 365 ? '1 ANO' : getMilestoneLabel(milestone).toUpperCase()})`,
      title: milestone === 365 ? '1 ano inteiro de disciplina!' : `${milestone} dias invicta!`,
      message:
        'Um nível raro de comprometimento. Você provou dia após dia que sabe abdicar do imediato para conquistar metas concretas de vida.',
    };
  }
  const extraLabel = getMilestoneLabel(milestone);
  return {
    badge: `MARCO ALCANÇADO · ${milestone} DIAS (${extraLabel.toUpperCase()})`,
    title: `${milestone} dias seguidos!`,
    message:
      `Mais um mês somado sem quebrar a sequência (${extraLabel}). Continua firme, executando o básico bem feito todos os dias.`,
  };
}

export const BRAINROT_QUOTES: readonly string[] = [
  'Cada sessão de rolagem infinita vicia seu cérebro em dopamina barata e torna livro, estudo e silêncio quase insuportáveis.',
  'O feed treina sua atenção para durar segundos; depois você senta para estudar e sente a mente fugindo em menos de dois minutos.',
  'Trocar metas reais por minutos descartáveis no Twitter não é descanso: é cansar a memória de trabalho sem construir nada em troca.',
  'Quanto mais você alimenta o estímulo rápido, menor fica sua tolerância ao tédio — e sem tolerância ao tédio nenhum objetivo grande sai do papel.',
  'Você não lembra dos últimos vinte posts que leu agora pouco, mas eles acabaram de roubar energia que era da sua prova, do inglês e da CNH.',
  'Dopamina fácil deixa o cérebro preguiçoso para esforço de verdade. Fecha a aba agora antes que o dia inteiro vire apenas rolagem.',
  'Atenção fragmentada custa caro: ela transforma trinta minutos de estudo focado em duas horas de travamento e frustração.',
  'Seu eu futuro não vai lembrar de treta ou meme de hoje. Vai sentir falta das horas que você não devolveu para ler, treinar e passar.',
  'Ficar presa no scroll parece inofensivo no minuto atual, mas soma semanas inteiras por ano longe do corpo, da aprovação e da rotina que você quer.',
  'Ninguém sai do doomscrolling descansada — só mais dispersa, agitada e atrasada no próprio plano. Corta o ciclo agora.',
];

export function getNextUniqueCelebrationImageIndex(
  usedIndices: number[] = [],
  totalImages: number = CELEBRATION_IMAGES.length
): number {
  const available: number[] = [];
  for (let i = 0; i < totalImages; i++) {
    if (!usedIndices.includes(i)) {
      available.push(i);
    }
  }

  // If all images have been used, reset the pool and pick randomly
  if (available.length === 0) {
    return Math.floor(Math.random() * totalImages);
  }

  const randIdx = Math.floor(Math.random() * available.length);
  return available[randIdx];
}

