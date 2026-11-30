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
  TAN: { name: 'Berwujud', def: '[Placeholder] Kondisi dan tampilan fasilitas fisik, kamar, peralatan, dan penampilan staf.' },
  REL: { name: 'Keandalan', def: '[Placeholder] Kemampuan hotel memberikan layanan yang dijanjikan secara akurat dan konsisten.' },
  RES: { name: 'Daya tanggap', def: '[Placeholder] Kesediaan staf membantu tamu dan melayani dengan cepat.' },
  ASR: { name: 'Jaminan', def: '[Placeholder] Pengetahuan dan kesopanan staf serta kemampuannya menumbuhkan rasa percaya dan aman.' },
  EMP: { name: 'Empati', def: '[Placeholder] Perhatian dan kepedulian personal kepada setiap tamu.' },
}
const dimsEn: Text['dims'] = {
  TAN: { name: 'Tangibles', def: '[Placeholder] The condition and look of facilities, rooms, equipment and staff appearance.' },
  REL: { name: 'Reliability', def: '[Placeholder] The hotel’s ability to deliver the promised service accurately and consistently.' },
  RES: { name: 'Responsiveness', def: '[Placeholder] Staff willingness to help guests and serve promptly.' },
  ASR: { name: 'Assurance', def: '[Placeholder] Staff knowledge and courtesy, and their ability to inspire trust and confidence.' },
  EMP: { name: 'Empathy', def: '[Placeholder] Caring, individual attention given to each guest.' },
}

export const TEXT: Record<Lang, Text> = {
  id: {
    title: 'Kuesioner Pakar',
    consentTitle: 'Lembar Informasi dan Persetujuan Partisipasi',
    consent: [
      { h: 'Judul penelitian', p: 'Efek Asimetris Dimensi Kualitas Layanan terhadap Kepuasan Tamu Hotel Berbintang di Indonesia: Analisis Ulasan Daring dengan Bantuan Large Language Model dan Perbandingannya dengan Penilaian Pakar' },
      { h: 'Peneliti utama', p: `Dr. Agustinus Nugroho, S.E., MIHM., Universitas Ciputra Surabaya (${CONTACT})` },
      { h: 'Persetujuan etik', p: 'Komisi Etik Penelitian Universitas Ciputra, No. 289/EC/KEP-UC/XI/2026, 12 November 2026.' },
      { h: 'Tujuan', p: 'Penelitian ini mempelajari seberapa penting lima dimensi kualitas layanan (berwujud, keandalan, daya tanggap, jaminan, dan empati) bagi kepuasan tamu hotel berbintang 3, 4, dan 5. Penilaian Bapak/Ibu akan dibandingkan dengan apa yang ditulis tamu dalam ulasan daring.' },
      { h: 'Yang diminta dari Bapak/Ibu', p: 'Mengisi kuesioner daring: profil singkat, tingkat keakraban dengan masing-masing kelas bintang, dan 30 perbandingan berpasangan (10 perbandingan untuk setiap kelas bintang). Waktu pengisian sekitar 20 menit. Tidak ada jawaban benar atau salah. Jawaban tersimpan otomatis; Bapak/Ibu dapat berhenti dan melanjutkan kapan saja dengan tautan yang sama.' },
      { h: 'Manfaat', p: 'Tidak ada imbalan atau insentif. Partisipasi Bapak/Ibu membantu pengembangan ilmu pengetahuan dan pemahaman industri perhotelan tentang apa yang paling penting bagi tamu.' },
      { h: 'Risiko', p: 'Risiko minimal: kelelahan atau ketidaknyamanan ringan saat mengisi kuesioner, dan risiko kebocoran data yang dapat memengaruhi privasi atau reputasi profesional. Risiko ini kami kurangi dengan langkah-langkah di bawah. Tidak ada kompensasi khusus bila terjadi dampak negatif.' },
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
    star: (n) => `Bintang ${n}`, familiarity: (n) => `Seberapa akrab Bapak/Ibu dengan hotel bintang ${n}? (1 = tidak akrab, 5 = sangat akrab)`, familiarityHelp: '1 = tidak akrab, 5 = sangat akrab',
    save: 'Simpan dan lanjut',
    homeTitle: 'Tiga bagian penilaian', homeIntro: 'Setiap bagian berisi 10 perbandingan untuk satu kelas bintang. Bapak/Ibu dapat mengerjakannya dalam urutan yang disarankan dan berhenti kapan saja; kemajuan tersimpan.',
    block: (n) => `Hotel bintang ${n}`, notStarted: 'Belum dimulai', inProgress: (k) => `${k} dari 10`, done: 'Selesai', start: 'Mulai', resume: 'Lanjutkan',
    question: (n) => `Untuk kepuasan keseluruhan tamu di hotel bintang ${n}, mana yang lebih penting…?`, pairOf: (k, t) => `Perbandingan ${k} dari ${t}`,
    definitionsTitle: 'Arti kelima dimensi', dims: dimsId, moreImportant: (name) => `${name} lebih penting`, equal: 'Sama penting',
    howMuch: 'Seberapa lebih penting?',
    scale: { 2: 'Di antara sama dan sedikit', 3: 'Sedikit lebih penting', 4: 'Di antara sedikit dan kuat', 5: 'Jelas lebih penting', 6: 'Di antara kuat dan sangat kuat', 7: 'Sangat lebih penting', 8: 'Di antara sangat kuat dan mutlak', 9: 'Mutlak lebih penting' },
    back: 'Kembali', next: 'Lanjut', finishBlock: 'Selesaikan bagian ini',
    reviseTitle: 'Mohon tinjau kembali jawaban Bapak/Ibu', reviseText: 'Beberapa jawaban Bapak/Ibu di bagian ini kurang konsisten satu sama lain. Mohon tinjau kembali kesepuluh perbandingan dan ubah bila perlu. Ini hanya diminta satu kali.',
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
      { h: 'Benefits', p: 'There is no payment or incentive. Taking part helps build knowledge and helps the hotel industry understand what matters most to guests.' },
      { h: 'Risks', p: 'The risk is minimal: mild tiredness or discomfort while answering, and the risk of a data breach affecting your privacy or professional reputation. We reduce it with the measures below. No special compensation is offered if a negative effect occurs.' },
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
    question: (n) => `For guests’ overall satisfaction in a ${n}-star hotel, which is more important…?`, pairOf: (k, t) => `Comparison ${k} of ${t}`,
    definitionsTitle: 'What the five dimensions mean', dims: dimsEn, moreImportant: (name) => `${name} is more important`, equal: 'Equally important',
    howMuch: 'How much more important?',
    scale: { 2: 'Between equal and slightly', 3: 'Moderately more important', 4: 'Between moderately and strongly', 5: 'Strongly more important', 6: 'Between strongly and very strongly', 7: 'Very strongly more important', 8: 'Between very strongly and extremely', 9: 'Extremely more important' },
    back: 'Back', next: 'Next', finishBlock: 'Finish this part',
    reviseTitle: 'Please review your answers', reviseText: 'Some of your answers in this part are not fully consistent with each other. Please go through the ten comparisons again and change any if you wish. This is asked only once.',
    thanksTitle: 'Thank you', thanksText: 'All parts are complete and your answers are saved. You can close this page.',
    closed: 'This questionnaire is closed. Answers can no longer be saved.', badLink: 'This link is not valid. Check the link you received or contact the researcher.',
    loading: 'Loading…', saving: 'Saving…', saveError: 'Your answer was not saved. Check your connection and try again.', retry: 'Try again', language: 'Language',
  },
}
