// All AHP questionnaire text. PLACEHOLDER wording except the consent text (drafted from the ethics form): the owner will supply the final Indonesian and English text.
// Replacing this file is all a later text change needs.
import type { Dim } from './math'

export type Lang = 'id' | 'en'
export const CONSENT_VERSION = 'v1'
export const CONTACT = 'agustinus.thehub@gmail.com'
export const ETHICS_CONTACT = 'kep@ciputra.ac.id'

type Section = { h: string; p?: string; ul?: string[] }
export type Text = {
  title: string
  consentTitle: string
  consent: Section[]
  tick: string
  agree: string
  decline: string
  declined: string
  profileTitle: string
  role: string
  roles: { manager: string; academic: string }
  years: string
  ownClass: string
  ownClassNone: string
  star: (n: number) => string
  familiarity: (n: number) => string
  familiarityHelp: string
  save: string
  homeTitle: string
  homeIntro: string
  block: (n: number) => string
  notStarted: string
  inProgress: (k: number) => string
  done: string
  start: string
  resume: string
  question: (n: number) => string
  pairOf: (k: number, total: number) => string
  definitionsTitle: string
  dims: Record<Dim, { name: string; def: string }>
  moreImportant: (name: string) => string
  equal: string
  howMuch: string
  scale: Record<number, string>
  scaleTitle: string
  conflictIntro: string
  thisAnswer: string
  weakIntro: string
  suggestLine: (x: string) => string
  beyondScale: (x: string, y: string, z: string, a: number, b: number) => string
  fitTogether: string
  allAnswersNote: string
  judgeMore: (win: string, lose: string, n: number) => string
  judgeEqual: (a: string, b: string) => string
  keepAsIs: string
  kept: string
  changed: string
  sendReview: string
  reviewLeft: (n: number) => string
  scaleBetween: string
  echo: (winner: string, loser: string, n: number) => string
  echoEqual: (a: string, b: string) => string
  directionNote: (a: string, b: string, c: string) => string
  tapAnswer: string
  back: string
  next: string
  finishBlock: string
  reviseTitle: string
  reviseText: string
  thanksTitle: string
  thanksText: string
  closed: string
  badLink: string
  loading: string
  saving: string
  saveError: string
  retry: string
  language: string
}

const dimsId: Text['dims'] = {
  TAN: { name: 'Tangibles (Berwujud)', def: 'Fasilitas fisik, peralatan, dan penampilan staf.' },
  REL: { name: 'Reliability (Keandalan)', def: 'Memberikan layanan yang dijanjikan secara akurat dan dapat diandalkan.' },
  RES: { name: 'Responsiveness (Daya tanggap)', def: 'Kemauan dan kesigapan staf untuk membantu tamu.' },
  ASR: { name: 'Assurance (Jaminan)', def: 'Kesopanan dan pengetahuan staf, serta kemampuan mereka untuk menumbuhkan rasa percaya dan keyakinan tamu, termasuk rasa aman.' },
  EMP: { name: 'Empathy (Empati)', def: 'Perhatian personal yang diberikan staf pada tamu hotel.' },
}
// English definitions follow Codebook v0.2 (section headings of each dimension)
const dimsEn: Text['dims'] = {
  TAN: { name: 'Tangibles', def: 'The physical facilities, equipment and appearance of personnel.' },
  REL: { name: 'Reliability', def: 'Performing the promised service dependably and accurately.' },
  RES: { name: 'Responsiveness', def: 'Employees’ willingness to help guests and to provide prompt service.' },
  ASR: { name: 'Assurance', def: 'Employees’ courtesy and knowledge, and their ability to inspire trust and confidence, including safety and security.' },
  EMP: { name: 'Empathy', def: 'Caring, individualised attention that the hotel gives this particular guest.' },
}

const scaleId: Record<number, string> = { 1: 'Sama penting', 2: 'Di antara sama dan cukup', 3: 'Cukup lebih penting', 4: 'Di antara cukup dan kuat', 5: 'Kuat lebih penting', 6: 'Di antara kuat dan sangat kuat', 7: 'Sangat kuat lebih penting', 8: 'Di antara sangat kuat dan mutlak', 9: 'Mutlak lebih penting' }
/** Saaty's verbal labels as adverbs for the echo sentence; 2, 4, 6, 8 are "between [lower] and [higher]". */
export const advEn: Record<number, string> = { 2: 'between equally and moderately', 3: 'moderately', 4: 'between moderately and strongly', 5: 'strongly', 6: 'between strongly and very strongly', 7: 'very strongly', 8: 'between very strongly and extremely', 9: 'extremely' }
export const advId: Record<number, string> = { 2: 'di antara sama dan cukup', 3: 'cukup', 4: 'di antara cukup dan kuat', 5: 'kuat', 6: 'di antara kuat dan sangat kuat', 7: 'sangat kuat', 8: 'di antara sangat kuat dan mutlak', 9: 'mutlak' }
const scaleEn: Record<number, string> = { 1: 'Equally important', 2: 'Between equal and moderately', 3: 'Moderately more important', 4: 'Between moderately and strongly', 5: 'Strongly more important', 6: 'Between strongly and very strongly', 7: 'Very strongly more important', 8: 'Between very strongly and extremely', 9: 'Extremely more important' }

export const TEXT: Record<Lang, Text> = {
  id: {
    title: 'Kuesioner Pakar',
    consentTitle: 'Lembar Informasi dan Persetujuan Partisipasi',
    consent: [
      { h: 'Judul penelitian', p: 'Efek Asimetris Dimensi Kualitas Layanan terhadap Kepuasan Tamu Hotel Berbintang di Indonesia: Analisis Ulasan Daring dengan Bantuan Large Language Model dan Perbandingannya dengan Penilaian Pakar' },
      { h: 'Peneliti utama', p: `Dr. Agustinus Nugroho, S.E., MIHM., Universitas Ciputra Surabaya (${CONTACT})` },
      { h: 'Persetujuan etik', p: 'Komisi Etik Penelitian Universitas Ciputra, No. 289/EC/KEP-UC/XI/2026, 12 November 2026.' },
      { h: 'Tujuan', p: 'Penelitian ini mempelajari seberapa penting lima dimensi kualitas layanan (berwujud, keandalan, daya tanggap, jaminan, dan empati) bagi kepuasan tamu hotel berbintang 3, 4, dan 5. Penilaian Bapak/Ibu akan dibandingkan dengan apa yang ditulis tamu dalam ulasan daring.' },
      { h: 'Yang diminta dari Bapak/Ibu', p: 'Mengisi kuesioner daring: profil singkat, seberapa jauh Bapak/Ibu mengenal hotel bintang 3, 4, dan 5, dan 30 perbandingan berpasangan (10 perbandingan untuk setiap kelas bintang). Waktu pengisian sekitar 20 menit. Tidak ada jawaban benar atau salah. Jawaban tersimpan otomatis; Bapak/Ibu dapat berhenti dan melanjutkan kapan saja dengan tautan yang sama.' },
      { h: 'Kerahasiaan', ul: [
        'Jawaban Bapak/Ibu disimpan dengan kode pseudonim acak (bukan nama).',
        'Nama dan email disimpan terpisah dalam berkas terenkripsi yang hanya dapat diakses peneliti utama, dan dihapus setelah penelitian selesai.',
        'Jawaban disimpan di database Supabase di wilayah Singapura, dengan row-level security, autentikasi dua faktor, dan pembatasan akses.',
        'Hasil hanya dilaporkan secara agregat, tanpa menyebut nama Bapak/Ibu maupun hotel tempat Bapak/Ibu bekerja. Jawaban per individu tidak dipublikasikan.',
        'Data yang telah dipseudonimkan disimpan selama lima tahun setelah publikasi, kemudian dihapus.'] },
      { h: 'Sukarela', p: 'Partisipasi bersifat sukarela. Bapak/Ibu dapat berhenti mengisi kapan saja tanpa konsekuensi apa pun.' },
      { h: 'Pertanyaan', p: `Peneliti utama: ${CONTACT}. Pertanyaan atau keluhan tentang etika penelitian: Komisi Etik Penelitian Universitas Ciputra, ${ETHICS_CONTACT}.` },
    ],
    tick: 'Saya telah membaca dan memahami informasi di atas, dan saya bersedia berpartisipasi secara sukarela dalam penelitian ini.',
    agree: 'Setuju dan mulai', decline: 'Tidak setuju', declined: 'Terima kasih. Anda tidak berpartisipasi dan tidak ada jawaban yang disimpan. Anda dapat menutup halaman ini.',
    profileTitle: 'Tentang Bapak/Ibu', role: 'Peran', roles: { manager: 'Manajer hotel', academic: 'Akademisi' }, years: 'Lama pengalaman (tahun)',
    ownClass: 'Kelas hotel tempat Bapak/Ibu bekerja atau yang paling Bapak/Ibu kenal', ownClassNone: 'Tidak ada',
    star: (n) => `Bintang ${n}`, familiarity: (n) => `Seberapa jauh Bapak/Ibu mengenal hotel bintang ${n}? (1 = sangat tidak mengenal, 5 = sangat mengenal)`, familiarityHelp: '1 = sangat tidak mengenal, 5 = sangat mengenal',
    save: 'Simpan dan lanjut',
    homeTitle: 'Tiga bagian penilaian', homeIntro: 'Setiap bagian berisi 10 perbandingan untuk satu kelas bintang. Bapak/Ibu dapat mengerjakannya dalam urutan yang disarankan dan berhenti kapan saja; kemajuan tersimpan.',
    block: (n) => `Hotel bintang ${n}`, notStarted: 'Belum dimulai', inProgress: (k) => `${k} dari 10`, done: 'Selesai', start: 'Mulai', resume: 'Lanjutkan',
    question: (n) => `Untuk kepuasan keseluruhan tamu yang menginap di hotel bintang ${n} di Indonesia, mana yang lebih penting, dan seberapa besar?`, pairOf: (k, t) => `Perbandingan ${k} dari ${t}`,
    definitionsTitle: 'Arti kelima dimensi', dims: dimsId, moreImportant: (name) => `${name} lebih penting`, equal: 'Sama penting',
    howMuch: 'Seberapa lebih penting?',
    scale: scaleId,
    echo: (w, l, n) => `Jawaban Bapak/Ibu: ${w} ${advId[n]} lebih penting daripada ${l}.`,
    echoEqual: (a, b) => `Jawaban Bapak/Ibu: ${a} dan ${b} sama penting.`,
    directionNote: (a, b, c) => `Jawaban ini membalik urutan yang tersirat dari jawaban Bapak/Ibu sebelumnya (${a} > ${b} > ${c}). Apakah itu yang Bapak/Ibu maksudkan?`,
    scaleTitle: 'Skala Saaty 1–9',
    conflictIntro: 'Jawaban-jawaban ini kurang sejalan:', thisAnswer: 'Jawaban yang ditinjau:', weakIntro: 'Jawaban ini kurang sejalan dengan jawaban Bapak/Ibu yang lain.', suggestLine: (x) => `Jawaban Bapak/Ibu yang lain menunjukkan sekitar ${x}. Bapak/Ibu dapat mengubah jawaban ini atau membiarkannya.`,
    beyondScale: (x, y, z, a, b) => `${x} > ${y} (${a}) dan ${y} > ${z} (${b}) bersama-sama berarti ${x} seharusnya lebih dari 9 kali ${z}, yang tidak dapat ditunjukkan oleh skala. Mohon buat salah satunya lebih kecil.`,
    fitTogether: 'Jawaban Bapak/Ibu sebaiknya saling sejalan: jika A tiga kali lebih penting daripada B, dan B tiga kali lebih penting daripada C, maka A sebaiknya sekitar sembilan kali lebih penting daripada C.',
    allAnswersNote: 'Jawaban yang disorot perlu ditinjau. Jawaban lainnya juga boleh diubah.',
    judgeMore: (w, l, n) => `${w} lebih penting daripada ${l} (skala ${n})`, judgeEqual: (a, b) => `${a} dan ${b}: sama penting (skala 1)`,
    keepAsIs: 'Biarkan seperti ini', kept: 'Dibiarkan', changed: 'Diubah', sendReview: 'Kirim tinjauan', reviewLeft: (n) => `Masih ${n} jawaban belum Bapak/Ibu pilih (ubah atau biarkan).`, scaleBetween: '2, 4, 6, 8 = nilai di antaranya', tapAnswer: 'Pilih satu angka pada skala di atas.',
    back: 'Kembali', next: 'Lanjut', finishBlock: 'Selesaikan bagian ini',
    reviseTitle: 'Mohon tinjau kembali beberapa jawaban', reviseText: 'Beberapa jawaban Bapak/Ibu di bagian ini kurang sejalan satu sama lain. Di bawah ini jawaban-jawaban tersebut beserta alasannya. Ubah bila perlu, atau pilih "Biarkan seperti ini" bila sudah sesuai. Ini hanya diminta satu kali.',
    thanksTitle: 'Terima kasih', thanksText: 'Seluruh bagian telah selesai. Jawaban Bapak/Ibu sudah tersimpan. Bapak/Ibu dapat menutup halaman ini.',
    closed: 'Kuesioner ini sudah ditutup. Jawaban tidak dapat disimpan lagi.', badLink: 'Tautan ini tidak valid. Periksa kembali tautan yang Anda terima atau hubungi peneliti.',
    loading: 'Memuat…', saving: 'Menyimpan…', saveError: 'Jawaban belum tersimpan. Periksa koneksi lalu coba lagi.', retry: 'Coba lagi', language: 'Bahasa',
  },
  en: {
    title: 'Expert Questionnaire',
    consentTitle: 'Information and Consent to Participate',
    consent: [
      { h: 'Study title', p: 'Asymmetric Effects of Service Quality Dimensions on Guest Satisfaction in Star-Rated Hotels in Indonesia: An LLM-Assisted Analysis of Online Reviews Compared with Expert Assessments' },
      { h: 'Lead researcher', p: `Dr. Agustinus Nugroho, S.E., MIHM., Universitas Ciputra Surabaya (${CONTACT})` },
      { h: 'Ethics approval', p: 'Research Ethics Commission, Universitas Ciputra, No. 289/EC/KEP-UC/XI/2026, 12 November 2026.' },
      { h: 'Purpose', p: 'The study examines how important five service quality dimensions (tangibles, reliability, responsiveness, assurance and empathy) are for the satisfaction of guests in 3-, 4- and 5-star hotels. Your judgements will be compared with what guests write in online reviews.' },
      { h: 'What we ask of you', p: 'An online questionnaire: a short profile, your familiarity with each star class, and 30 pairwise comparisons (10 for each star class). It takes about 20 minutes. There are no right or wrong answers. Your answers save automatically; you can stop and continue at any time with the same link.' },
      { h: 'Confidentiality', ul: [
        'Your answers are stored under a random pseudonym code, not your name.',
        'Your name and email are kept separately in an encrypted file that only the lead researcher can open, and are deleted when the study is finished.',
        'Answers are stored in a Supabase database in the Singapore region, protected by row-level security, two-factor authentication and restricted access.',
        'Results are reported only in aggregate, without your name or the hotel you work for. Individual answers are not published.',
        'Pseudonymised data are kept for five years after publication and then deleted.'] },
      { h: 'Voluntary', p: 'Taking part is voluntary. You may stop at any time without any consequence.' },
      { h: 'Questions', p: `Lead researcher: ${CONTACT}. Questions or complaints about research ethics: Research Ethics Commission, Universitas Ciputra, ${ETHICS_CONTACT}.` },
    ],
    tick: 'I have read and understood the information above, and I agree to take part voluntarily.',
    agree: 'Agree and start', decline: 'Do not agree', declined: 'Thank you. You are not taking part and no answers have been saved. You can close this page.',
    profileTitle: 'About you', role: 'Role', roles: { manager: 'Hotel manager', academic: 'Academic' }, years: 'Years of experience',
    ownClass: 'Class of the hotel you work in or know best', ownClassNone: 'None',
    star: (n) => `${n} star`, familiarity: (n) => `How familiar are you with ${n}-star hotels? (1 = not familiar, 5 = very familiar)`, familiarityHelp: '1 = not familiar, 5 = very familiar',
    save: 'Save and continue',
    homeTitle: 'Three parts', homeIntro: 'Each part has 10 comparisons for one star class. You can do them in the suggested order and stop at any time; your progress is saved.',
    block: (n) => `${n}-star hotels`, notStarted: 'Not started', inProgress: (k) => `${k} of 10`, done: 'Done', start: 'Start', resume: 'Continue',
    question: (n) => `For guests’ overall satisfaction with a stay at a ${n}-star hotel in Indonesia, which is more important, and by how much?`, pairOf: (k, t) => `Comparison ${k} of ${t}`,
    definitionsTitle: 'What the five dimensions mean', dims: dimsEn, moreImportant: (name) => `${name} is more important`, equal: 'Equally important',
    howMuch: 'How much more important?',
    scale: scaleEn,
    echo: (w, l, n) => `You said: ${w} is ${advEn[n]} more important than ${l}.`,
    echoEqual: (a, b) => `You said: ${a} and ${b} are equally important.`,
    directionNote: (a, b, c) => `This reverses the order your earlier answers imply (${a} > ${b} > ${c}). Is that what you meant?`,
    scaleTitle: 'Saaty’s 1–9 scale',
    conflictIntro: 'These answers do not fit together:', thisAnswer: 'Answer under review:', weakIntro: 'This answer does not fit well with your other answers.', suggestLine: (x) => `Your other answers suggest about ${x}. You can change your answer or keep it.`,
    beyondScale: (x, y, z, a, b) => `${x} > ${y} (${a}) and ${y} > ${z} (${b}) together mean ${x} should be more than 9 times ${z}, which the scale can't show. Please make one of these smaller.`,
    fitTogether: 'Your answers should fit together: if A is 3 times as important as B, and B is 3 times as important as C, then A should be about 9 times as important as C.',
    allAnswersNote: 'The highlighted answers need a second look. You may change the others too.',
    judgeMore: (w, l, n) => `${w} is more important than ${l} (scale ${n})`, judgeEqual: (a, b) => `${a} and ${b}: equally important (scale 1)`,
    keepAsIs: 'Keep as is', kept: 'Kept', changed: 'Changed', sendReview: 'Send review', reviewLeft: (n) => `${n} answer${n === 1 ? '' : 's'} still to change or keep.`, scaleBetween: '2, 4, 6, 8 = values in between', tapAnswer: 'Choose one number on the scale above.',
    back: 'Back', next: 'Next', finishBlock: 'Finish this part',
    reviseTitle: 'Please look again at a few answers', reviseText: 'Some of your answers in this part do not fit well with each other. Below are those answers and the reason. Change them if needed, or choose "Keep as is" if they are right. This is asked only once.',
    thanksTitle: 'Thank you', thanksText: 'All parts are complete and your answers are saved. You can close this page.',
    closed: 'This questionnaire is closed. Answers can no longer be saved.', badLink: 'This link is not valid. Check the link you received or contact the researcher.',
    loading: 'Loading…', saving: 'Saving…', saveError: 'Your answer was not saved. Check your connection and try again.', retry: 'Try again', language: 'Language',
  },
}
