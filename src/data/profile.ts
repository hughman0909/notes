/** プロフィール本文。ページ(HTML)とターミナルの両方がここを読む。 */
export type Text = { en: string; ja: string };
export type Lang = keyof Text;
export type Link = { label: string; href: string };

export const name: Text = { en: 'Hinata Yamaguchi', ja: '山口 暖' };
export const tagline = 'Reversing / Obfuscation / Binary Exploit / AI enthusiast';
export const intro: Text = {
  en: "I'm a student who loves security, mainly interested in reversing, AI security, and threat-related security.",
  ja: 'セキュリティ好きの学生です。主にReversing、AI、脅威関連のセキュリティに興味があります。',
};
export const now: Text[] = [
  { en: 'Studying reversing, pwn, and AI-related security', ja: 'Rev、Pwn、AI関連のセキュリティを勉強中' },
  { en: 'Interested in EDR, obfuscation, and Windows drivers', ja: 'EDRや難読化、Windowsドライバに興味あり' },
  { en: 'I love crackmes', ja: 'Crackmeらぶです' },
  { en: 'Considering learning with HTB', ja: 'HTBでの学習を検討中' },
];
export const activities: (Text & { href?: string })[] = [
  { en: 'Participated in four hackathons (won awards in two) and served as a mentor at an on-campus hackathon', ja: 'ハッカソンに4回参加（うち2回で受賞）。学内ハッカソンではメンターを担当' },
  { en: 'Attended Security Camp 2026 Connect (Device) and the National Convention (Threat Analysis), and joined Security Camp Mini (Ibaraki) as a tutor', ja: 'セキュリティ・キャンプ2026 コネクト（デバイス）、全国大会（脅威解析）に参加、ミニ（茨城）ではチューターとして参加' },
  { en: 'Ministry of Defense CTF — ranked 78th in the U25 division', ja: '防衛省CTF U25部門 78位' },
  { en: 'SECCON Beginners CTF 2026', ja: 'SECCON Beginners CTF 2026', href: 'https://zenn.dev/hugh_malsec09/articles/796864fde5cb40' },
  { en: 'FFRI × NFLabs. Cybersecurity Challenge 2026 — Writeup Award', ja: 'FFRI × NFLabs. Cybersecurity Challenge 2026 — Writeup賞', href: 'https://zenn.dev/hugh_malsec09/articles/b830139a9c5fdf' },
  { en: 'Worked as an intern at a web development startup for four months', ja: 'Web開発のスタートアップで4か月間インターンとして勤務' },
  { en: 'Attended try! Swift Tokyo 2026', ja: 'try! Swift Tokyo 2026に参加' },
];
export const contact: Text = {
  en: 'Looking for internship and part-time opportunities in security (especially analysis and threat intelligence) and development.',
  ja: 'セキュリティ（特に解析・脅威インテリジェンス）や開発のインターン・アルバイトの機会を探しています。',
};
export const email = 'malsechugh09 [at] gmail.com';
export const links: Link[] = [
  { label: 'GitHub', href: 'https://github.com/hughman0909' },
  { label: 'X', href: 'https://x.com/hughman_malsec' },
  { label: 'Zenn', href: 'https://zenn.dev/hugh_malsec09' },
  { label: 'Qiita', href: 'https://qiita.com/malsec_hugh09' },
  { label: 'Medium', href: 'https://medium.com/@hinata_malsec09' },
];
/**
 * 隠し要素の crackme。GitHub に置いたら URL を入れる（空の間は「準備中」と返す）。
 * この値はブラウザに配信されるので、フラグや答えは絶対に書かないこと。
 */
export const crackmeUrl = '';
