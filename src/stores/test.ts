import { defineStore } from 'pinia';
import { computed, ref } from 'vue';
import { clinicalScales, mmpiQuestions, scaleNames, validityScales } from '../data/mmpiQuestions';

export interface Answer {
  questionId: number;
  isTrue: boolean;
}

export interface TestResult {
  rawScores: Record<string, number>;
  correctedScores: Record<string, number>;
  scaleItemCounts: Record<string, number>;
  tScores: Record<string, number>;
  validityValid: boolean;
  validityWarnings: string[];
  interpretation: string[];
  methodologyNote: string;
}

export interface TestHistoryEntry {
  id: string;
  username: string;
  completedAt: string;
  answeredCount: number;
  result: TestResult;
}

const K_CORRECTION_FACTORS: Record<string, number> = {
  HS: 0.5,
  Pd: 0.4,
  Pt: 1.0,
  Sc: 1.0,
  Ma: 0.2,
};

const HISTORY_STORAGE_KEY = 'mmpi_test_history';

const SCALE_ITEM_COUNTS = mmpiQuestions.reduce<Record<string, number>>((accumulator, question) => {
  question.scales.forEach((scale) => {
    accumulator[scale] = (accumulator[scale] || 0) + 1;
  });

  return accumulator;
}, {});

function clampScore(score: number) {
  return Math.min(120, Math.max(20, Math.round(score)));
}

function approximateTScore(rawScore: number, itemCount: number) {
  if (!itemCount) return 50;

  const midpoint = itemCount / 2;
  const approximateDeviation = Math.max(1, Math.sqrt(itemCount * 0.25));
  const zScore = (rawScore - midpoint) / approximateDeviation;

  return clampScore(50 + zScore * 10);
}

function createHistoryStorageKey(username: string) {
  return `${HISTORY_STORAGE_KEY}:${username}`;
}

export const useTestStore = defineStore('test', () => {
  const answers = ref<Answer[]>([]);
  const currentIndex = ref(0);
  const isComplete = ref(false);
  const result = ref<TestResult | null>(null);
  const history = ref<TestHistoryEntry[]>([]);
  const activeUsername = ref<string | null>(null);

  const questions = computed(() => mmpiQuestions);
  const currentQuestion = computed(() => mmpiQuestions[currentIndex.value]);
  const progress = computed(() => Math.round((answers.value.length / mmpiQuestions.length) * 100));
  const answeredCount = computed(() => answers.value.length);
  const totalCount = computed(() => mmpiQuestions.length);
  const latestHistoryEntry = computed(() => history.value[0] || null);

  function answerQuestion(isTrue: boolean) {
    const question = mmpiQuestions[currentIndex.value];
    if (!question) return;

    answers.value.push({
      questionId: question.id,
      isTrue,
    });

    currentIndex.value += 1;

    if (currentIndex.value >= mmpiQuestions.length) {
      isComplete.value = true;
      calculateResults();
    }
  }

  function undoLastAnswer() {
    if (answers.value.length > 0 && !isComplete.value) {
      answers.value.pop();
      currentIndex.value = Math.max(0, currentIndex.value - 1);
    }
  }

  function resetTest() {
    answers.value = [];
    currentIndex.value = 0;
    isComplete.value = false;
    result.value = null;
  }

  function restoreHistory(username: string) {
    activeUsername.value = username;

    try {
      const saved = localStorage.getItem(createHistoryStorageKey(username));
      history.value = saved ? JSON.parse(saved) : [];
    } catch {
      history.value = [];
    }
  }

  function persistHistory() {
    if (!activeUsername.value) return;

    localStorage.setItem(createHistoryStorageKey(activeUsername.value), JSON.stringify(history.value));
  }

  function saveCompletedTest(resultValue: TestResult) {
    if (!activeUsername.value) return;

    const entry: TestHistoryEntry = {
      id: `${Date.now()}`,
      username: activeUsername.value,
      completedAt: new Date().toISOString(),
      answeredCount: answers.value.length,
      result: resultValue,
    };

    history.value = [entry, ...history.value].slice(0, 20);
    persistHistory();
  }

  function loadHistoryEntry(entryId: string) {
    const entry = history.value.find((item) => item.id === entryId);
    if (!entry) return;

    result.value = entry.result;
    isComplete.value = true;
  }

  function calculateResults() {
    const rawScores: Record<string, number> = {};

    [...clinicalScales, ...validityScales].forEach((scale) => {
      rawScores[scale] = 0;
    });

    answers.value.forEach((answer) => {
      const question = mmpiQuestions.find((item) => item.id === answer.questionId);
      if (!question) return;

      question.scales.forEach((scale) => {
        if (answer.isTrue === question.keyDirection) {
          rawScores[scale] = (rawScores[scale] || 0) + 1;
        }
      });
    });

    const correctedScores: Record<string, number> = { ...rawScores };
    const kScore = rawScores.K || 0;

    Object.entries(K_CORRECTION_FACTORS).forEach(([scale, factor]) => {
      correctedScores[scale] = Math.round((rawScores[scale] || 0) + kScore * factor);
    });

    const tScores: Record<string, number> = {};

    [...clinicalScales, ...validityScales].forEach((scale) => {
      const baseScore = correctedScores[scale] || rawScores[scale] || 0;
      tScores[scale] = approximateTScore(baseScore, SCALE_ITEM_COUNTS[scale] || 0);
    });

    const { validityValid, validityWarnings } = checkValidity(rawScores, tScores);
    const interpretation = generateInterpretation(tScores, validityWarnings);

    const calculatedResult: TestResult = {
      rawScores,
      correctedScores,
      scaleItemCounts: SCALE_ITEM_COUNTS,
      tScores,
      validityValid,
      validityWarnings,
      interpretation,
      methodologyNote:
        'Bu profil, olcek uzunlugunu hesaba katan egitsel bir yaklasik hesaplamadir. Resmi MMPI/MMPI-2 norm tablolarinin, uniform T puanlarinin ve tam gecerlilik yapisinin yerini tutmaz.',
    };

    result.value = calculatedResult;
    saveCompletedTest(calculatedResult);
  }

  function checkValidity(rawScores: Record<string, number>, tScores: Record<string, number>) {
    const warnings: string[] = [];
    let hardInvalid = false;
    const fScore = tScores.F || 0;
    const lScore = tScores.L || 0;
    const kScore = tScores.K || 0;

    if (fScore >= 100) {
      warnings.push('F olcegi cok yuksek gorunuyor; profil asiri sikinti bildirimi veya tutarsiz yanitlama icerebilir.');
      hardInvalid = true;
    } else if (fScore >= 80) {
      warnings.push('F olcegi yuksek; profil yorumlanirken dikkatli olunmali.');
    }

    if (lScore >= 80) {
      warnings.push('L olcegi yuksek; kisi kendini oldugundan daha olumlu gostermis olabilir.');
      hardInvalid = true;
    }

    if (kScore >= 75) {
      warnings.push('K olcegi yuksek; savunucu yanit stili olasi.');
    } else if (kScore <= 35) {
      warnings.push('K olcegi dusuk; kisi sorunlarini oldugundan daha agir bildirmis olabilir.');
    }

    if (answers.value.length !== mmpiQuestions.length) {
      warnings.push('Tum maddeler tamamlanmadan profil yorumlanmamali.');
    }

    if ((rawScores.F || 0) === 0 && (rawScores.L || 0) === 0 && (rawScores.K || 0) === 0) {
      warnings.push('Gecerlilik olceklerinde beklenmedik dusukluk var; veri girisini tekrar kontrol edin.');
    }

    if ((SCALE_ITEM_COUNTS.F || 0) < 10 || (SCALE_ITEM_COUNTS.Hy || 0) < 10) {
      warnings.push('Bu yerel soru setinde bazi olcekler resmi forma gore daha az maddeyle temsil ediliyor; ozellikle gecerlilik ve bazi klinik olcekler yaklasik okunmali.');
    }

    return {
      validityValid: !hardInvalid,
      validityWarnings: warnings,
    };
  }

  function generateInterpretation(tScores: Record<string, number>, validityWarnings: string[]) {
    const lines: string[] = [];

    if (validityWarnings.length > 0) {
      lines.push('Profilde yorum oncesi dikkat gerektiren gecerlilik sinyalleri var.');
      validityWarnings.forEach((warning) => lines.push(`- ${warning}`));
      lines.push('');
    } else {
      lines.push('L, F ve K olceklerinde belirgin bir asiri uyari gorunmuyor.');
      lines.push('');
    }

    lines.push('Klinik olcekler yaklasik T puan araliklarina gore ozetlendi:');
    lines.push('');

    clinicalScales.forEach((scale) => {
      const score = tScores[scale] || 0;
      const name = scaleNames[scale] || scale;

      if (score >= 75) {
        lines.push(`${name}: ${score} - belirgin yukseklik`);
        lines.push(getHighInterpretation(scale));
      } else if (score >= 65) {
        lines.push(`${name}: ${score} - klinik acidan dikkat cekici yukseklik`);
      } else if (score >= 55) {
        lines.push(`${name}: ${score} - hafif yukseklik`);
      } else if (score >= 45) {
        lines.push(`${name}: ${score} - tipik aralik`);
      } else {
        lines.push(`${name}: ${score} - dusuk aralik`);
      }

      lines.push('');
    });

    lines.push('Bu yorum, resmi bir MMPI profili yerine egitsel bir onizleme olarak okunmalidir.');
    return lines;
  }

  function getHighInterpretation(scale: string) {
    const interpretations: Record<string, string> = {
      HS: 'Bedensel yakinmalara odaklanma ve saglikla ilgili kaygi belirginlesebilir.',
      D: 'Depresif duygudurum, umutsuzluk ve enerji kaybi temalari guclu olabilir.',
      Hy: 'Stres altinda duygusal sikintinin bedensel belirtilerle ifade edilmesi olasi gorunur.',
      Pd: 'Kurallarla catisma, otoriteye tepki ve durtusellik dikkat cekebilir.',
      Mf: 'Geleneksel cinsiyet rolleriyle iliskili ilgi alanlarinda farkliliklar gorulebilir.',
      Pa: 'Suphecilik, alinganlik ve baskalarinin niyetlerini olumsuz yorumlama egilimi artabilir.',
      Pt: 'Kaygi, kuruntu, kararsizlik ve zorlayici dusunceler one cikabilir.',
      Sc: 'Yabancilasma, alisilmadik dusunce deneyimleri ve sosyal geri cekilme artabilir.',
      Ma: 'Yuksek enerji, hizlanmis dusunce ve kontrolsuz hareketlilik gorulebilir.',
      Si: 'Sosyal cekinme, ice donukluk ve mesafeli iliski kurma egilimi belirgin olabilir.',
    };

    return interpretations[scale] || 'Bu olcekteki yukseklik uzman yorumunu gerektirir.';
  }

  return {
    questions,
    currentQuestion,
    currentIndex,
    progress,
    answeredCount,
    totalCount,
    isComplete,
    result,
    history,
    latestHistoryEntry,
    answerQuestion,
    undoLastAnswer,
    resetTest,
    restoreHistory,
    loadHistoryEntry,
  };
});
