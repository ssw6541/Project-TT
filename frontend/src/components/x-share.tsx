'use client';
import { useState } from 'react';
import { buildShare } from '@/lib/share';
import { absoluteUrl } from '@/lib/site';
import { shareHashtags } from '@/lib/curation-text';
import type { Locale } from '@/i18n/locales';

const words = {
 ko: { share: 'X에 공유하기', copy: '링크 복사', copied: '링크를 복사했습니다', copyFail: '복사하지 못했습니다. 주소창의 링크를 직접 복사해 주세요.', tags: '해시태그 포함', short: '글이 길어 공유용으로 줄였습니다. 원본은 바뀌지 않으며 X 작성 화면에서 수정할 수 있습니다.', how: 'X 작성 화면이 열립니다. 게시 여부는 X에서 직접 확인하고 결정합니다. 로그인한 X 계정으로 게시됩니다.', cached: '공개를 해제하거나 삭제해도 X에 이미 공유된 게시물과 미리보기 캐시는 자동으로 지워지지 않습니다.', private: '공개 콘텐츠만 X에 공유할 수 있습니다. 공개로 전환하면 공유 버튼이 활성화됩니다.', preview: '공유 카드 미리보기', previewNote: 'TT가 보내는 정보를 보여 주는 예시이며 X의 실제 표시와 다를 수 있습니다.' },
 ja: { share: 'Xでシェア', copy: 'リンクをコピー', copied: 'リンクをコピーしました', copyFail: 'コピーできませんでした。アドレスバーのリンクを直接コピーしてください。', tags: 'ハッシュタグを含める', short: '長いため共有用に短縮しました。元の内容は変わらず、X の投稿画面で編集できます。', how: 'Xの投稿画面が開きます。投稿するかどうかはXで確認して決めます。ログイン中のXアカウントで投稿されます。', cached: '非公開にしたり削除しても、Xにすでに共有された投稿やプレビューのキャッシュは自動では消えません。', private: '公開コンテンツのみXにシェアできます。公開にするとボタンが使えるようになります。', preview: 'シェアカードのプレビュー', previewNote: 'TTが送る情報の例です。Xでの実際の表示とは異なる場合があります。' },
 en: { share: 'Share on X', copy: 'Copy link', copied: 'Link copied', copyFail: 'Could not copy. Please copy the link from the address bar.', tags: 'Include hashtags', short: 'Shortened for sharing. The original is unchanged and you can edit the text on X.', how: 'X’s compose screen opens. You review and decide whether to post on X, using the account you are signed in with there.', cached: 'Making this private or deleting it does not remove posts already shared on X or their cached previews.', private: 'Only public content can be shared to X. Make it public to enable sharing.', preview: 'Share card preview', previewNote: 'An example of what TT sends. X’s actual rendering may differ.' },
} as const;

export type SharePreview = { title: string; description: string };
const XMark = () => <svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true"><path fill="currentColor" d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"/></svg>;

// Opens X's official compose screen through Web Intent. It never posts anything and needs no X credentials,
// so members who signed in with Google can use it too. Opening the window is not treated as "posted".
export function XShareActions({ locale, text, path, shareable = true, preview, compact = false }: { locale: Locale; text: string; path: string; shareable?: boolean; preview?: SharePreview; compact?: boolean }) {
 const t = words[locale];
 const [tags, setTags] = useState(true);
 const [copied, setCopied] = useState<'ok' | 'fail' | null>(null);
 const url = absoluteUrl(path);
 const share = buildShare({ text, url, hashtags: tags ? shareHashtags(locale) : [] });
 async function copy() {
  try { await navigator.clipboard.writeText(url); setCopied('ok'); } catch { setCopied('fail'); }
  setTimeout(() => setCopied(null), 3000);
 }
 if (!shareable) return <div className="share-box"><div className="share-buttons"><button type="button" className="button outline" disabled aria-describedby="share-private"><XMark/> {t.share}</button></div><p id="share-private" className="curation-muted">{t.private}</p></div>;
 return <div className="share-box">
  <div className="share-buttons">
   <a className="button dark" href={share.intent} target="_blank" rel="noopener noreferrer"><XMark/> {t.share}</a>
   <button type="button" className="button outline" onClick={copy}>{t.copy}</button>
   {copied && <span role="status" className="curation-muted">{copied === 'ok' ? t.copied : t.copyFail}</span>}
  </div>
  {!compact && <>
   <label className="share-tags"><input type="checkbox" checked={tags} onChange={e => setTags(e.target.checked)}/> {t.tags} ({shareHashtags(locale).map(x => `#${x}`).join(' ')})</label>
   {share.truncated && <p className="curation-muted">{t.short}</p>}
   <p className="curation-muted">{t.how}</p>
   <p className="curation-muted">{t.cached}</p>
   {preview && <figure className="share-preview" aria-label={t.preview}><figcaption>{t.preview}</figcaption>
    <div className="share-preview-card"><div><strong>{preview.title}</strong><span>{preview.description}</span><small>{new URL(url).host}</small></div></div>
    <p className="curation-muted">{t.previewNote}</p></figure>}
  </>}
 </div>;
}
