export const messages = {
  en: { title: 'Architecture preview', intro: 'Love, Peace & Good Food', check: 'Check API connection', loading: 'Checking…', success: 'Backend is reachable.', error: 'Backend is unavailable.' },
  ko: { title: '아키텍처 미리보기', intro: '사랑, 평화 그리고 맛있는 음식', check: 'API 연결 확인', loading: '확인 중…', success: '백엔드에 연결되었습니다.', error: '백엔드에 연결할 수 없습니다.' },
  ja: { title: 'アーキテクチャプレビュー', intro: '愛と平和とおいしい料理', check: 'API接続を確認', loading: '確認中…', success: 'バックエンドに接続しました。', error: 'バックエンドに接続できません。' },
} as const;
export type Locale = keyof typeof messages;
