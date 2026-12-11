// 갤러리 — 말풍선·시각·코드(도움 컴포넌트)와 패턴(UX.md 화면 틀). main.tsx 가 절로 넣는다.
import { useRef, useState, type ReactNode } from 'react';
import {
  Alert, Badge, Button, Card, CardHeader, CodeBlock, CopyButton, CopyValue, Disclosure, Dialog, EmptyState, FileDrop, IconButton, InlineCode, Input, List, ListItem, Panel,
  ResizeHandle, Segmented, Shortcut, Skeleton, Spinner, Stat, Switch, Tabs, Time, Tooltip, Truncate, formatBytes, formatDuration, formatNumber, formatPercent, formatShortcut, tabPanelProps,
  useConfirm, useHotkey, useStoredSize, useToast,
} from '../src';

function Usage({ when, props }: { when: ReactNode; props: string }) {
  return (
    <div className="ds-stack" style={{ ['--ds-gap' as string]: '2px', marginBottom: 16 }}>
      <span style={{ fontSize: 13, color: 'var(--ds-text-2)' }}>{when}</span>
      <code style={{ alignSelf: 'flex-start', fontSize: 11, maxWidth: '100%', overflowWrap: 'anywhere' }}>{props}</code>
    </div>
  );
}

const Sub = ({ children }: { children: ReactNode }) => <h4 className="ds-label" style={{ margin: '20px 0 8px' }}>{children}</h4>;

const ago = (min: number) => new Date(Date.now() - min * 60_000).toISOString();

export function HelpSection() {
  const [files, setFiles] = useState<File[]>([]);
  const log = `$ npm run check:contrast\n116쌍 검사 · 미달 0건\n$ npm run build:gallery\n✓ built in 263ms`;
  return (
    <Panel title="말풍선 · 시각 · 코드" id="help">
      <Usage
        when="보충 설명은 Tooltip(키보드로도 보임), 잘릴 수 있는 글은 Truncate, 시각은 Time, 코드·출력은 CodeBlock, 복사는 CopyButton. 네이티브 title= 은 새로 쓰지 않는다(UX.md §10)."
        props="Tooltip content · side · when · describe · Truncate lines · full · Time format relative|date|time|datetime · CodeBlock code · title · tone terminal · wrap · maxHeight · CopyButton text · iconOnly · CopyValue value · Disclosure meta · variant · FileDrop accept · hint · compact · Shortcut keys"
      />
      <Sub>말풍선</Sub>
      <div className="ds-row">
        <Tooltip content="세션을 처음부터 다시 실행합니다">
          <Button icon="refresh" size="sm">다시 실행</Button>
        </Tooltip>
        <IconButton icon="pin" label="고정 (IconButton 은 label 이 이름이자 말풍선)" />
        <Tooltip content="세션이 꺼져 있어 보낼 수 없습니다">
          <span tabIndex={0} style={{ borderRadius: 6 }}>
            <Button size="sm" disabled>보내기</Button>
          </span>
        </Tooltip>
        <Tooltip content={<>찾기 <Shortcut keys="mod+k" /></>} side="bottom">
          <Button icon="search" size="sm" variant="ghost">찾기</Button>
        </Tooltip>
      </div>
      <Sub>말줄임 — 잘렸을 때만 말풍선</Sub>
      <div className="ds-grid" style={{ ['--ds-min' as string]: '220px' }}>
        <Card padded style={{ maxWidth: 260 }}>
          <Truncate>짧은 제목</Truncate>
          <br />
          <Truncate>아주 긴 세션 제목이 들어가면 한 줄에서 말줄임으로 줄어들고 올리면 전체가 보인다</Truncate>
          <br />
          <span className="ds-muted" style={{ fontSize: 12 }}>
            <Truncate lines={2}>두 줄까지 보이고 그 뒤는 말줄임 — lines=2. 설명이 길 때 카드 높이를 고정하려고 쓴다. 올리면 전체 글이 말풍선으로 나온다.</Truncate>
          </span>
        </Card>
        <Card padded style={{ maxWidth: 260 }}>
          <span className="ds-label">경로·id — CopyValue</span>
          <CopyValue value="/Users/koa/004-Projects/0000-my-ai/my-design-system/.claude/worktrees/ux-system" display="~/…/my-design-system/.claude/worktrees/ux-system" />
          <CopyValue value="cd5033dc1149aa31d8f0cd2ad012f5ffe673f4bc" display="cd5033d" />
        </Card>
      </div>
      <Sub>시각 · 숫자</Sub>
      <div className="ds-row" style={{ fontSize: 13 }}>
        <span>방금 <Time value={ago(0.2)} /></span>·<span><Time value={ago(3)} /></span>·<span><Time value={ago(180)} /></span>·<span><Time value={ago(60 * 30)} /></span>·<span><Time value={ago(60 * 24 * 4)} /></span>·<span><Time value={ago(60 * 24 * 40)} /></span>·
        <span><Time value={ago(3)} format="datetime" /></span>·<span><Time value={null} /></span>
      </div>
      <div className="ds-row ds-mono" style={{ fontSize: 12, marginTop: 8, color: 'var(--ds-text-2)' }}>
        <span>{formatNumber(1234567)}</span>·<span>{formatNumber(12345, { compact: true })}</span>·<span>{formatPercent(0.423)}</span>·<span>{formatBytes(3.4 * 1024 * 1024)}</span>·
        <span>{formatDuration(185_000)}</span>·<span>{formatDuration(7_800_000)}</span>·<span>{formatNumber(undefined)}</span>
      </div>
      <Sub>코드 · 출력</Sub>
      <div className="ds-grid" style={{ ['--ds-min' as string]: '300px' }}>
        <CodeBlock title="package.json — scripts" code={`"check:contrast": "node scripts/check-contrast.mjs",\n"count:handmade": "node scripts/count-handmade.mjs"`} />
        <CodeBlock title="npm run" tone="terminal" code={log} maxHeight={140} />
        <CodeBlock title="출력 (아직 없음)" tone="terminal" placeholder="(아직 출력이 없습니다)" copy={false} />
      </div>
      <p style={{ fontSize: 13, marginTop: 8 }}>
        글 사이 코드는 <InlineCode>npm run dev</InlineCode> 처럼. 복사 버튼만 따로: <CopyButton text="npm run dev" /> <CopyButton text="npm run dev" iconOnly label="명령 복사" />
      </p>
      <Sub>접고 펴기 · 파일 받기</Sub>
      <div className="ds-grid" style={{ ['--ds-min' as string]: '300px' }}>
        <div className="ds-stack">
          <Disclosure title="고급 설정" meta="3개" icon="settings">
            자주 바꾸지 않는 값 — 기본 모델, 기록 보관 기간, 실험 기능.
          </Disclosure>
          <Disclosure title="실행 기록" meta={<Badge tone="danger">실패 1</Badge>} defaultOpen>
            <CodeBlock tone="terminal" code={'✗ 14:05 build — exit 1\n✓ 14:02 typecheck'} copy={false} />
          </Disclosure>
          <Disclosure title="글 흐름 안 — variant=plain" variant="plain">
            카드 없이 문단 사이에서 접고 편다.
          </Disclosure>
        </div>
        <div className="ds-stack">
          <FileDrop accept="image/*,.md,.txt" hint="이미지·.md·.txt, 10MB 까지" onFiles={(f) => setFiles((x) => [...x, ...f])} />
          <FileDrop compact accept="image/*" label="이미지 첨부" onFiles={(f) => setFiles((x) => [...x, ...f])} />
          {files.length > 0 && (
            <div className="ds-row" style={{ fontSize: 12 }}>
              {files.map((f, i) => (
                <Badge key={i} icon="paperclip">{f.name} · {formatBytes(f.size)}</Badge>
              ))}
            </div>
          )}
        </div>
      </div>
    </Panel>
  );
}

const SESSIONS = [
  { id: 'brave-otter', title: '로그인 화면 리팩터링', status: '작업 중', tone: 'accent' as const, at: 2 },
  { id: 'calm-heron', title: '배포 스크립트 점검 — 홈랩 ArgoCD 이미지 갱신까지 이어서 확인', status: '입력 필요', tone: 'warning' as const, at: 25 },
  { id: 'quiet-lynx', title: '테스트 정리', status: '끝남', tone: 'success' as const, at: 60 * 26 },
];

type State = 'ready' | 'loading' | 'empty' | 'error';

export function PatternsSection() {
  const toast = useToast();
  const confirm = useConfirm();
  const [cur, setCur] = useState('calm-heron');
  const [dtab, setDtab] = useState('timeline');
  const [state, setState] = useState<State>('ready');
  const [q, setQ] = useState('');
  const [help, setHelp] = useState(false);
  const [list, setList] = useState(SESSIONS);
  const [setTab, setSetTab] = useState('general');
  const [auto, setAuto] = useState(true);
  const search = useRef<HTMLInputElement>(null);
  const size = useStoredSize('ds-gallery-list-width', 260, 200, 420);

  useHotkey('/', () => search.current?.focus());
  useHotkey('?', () => setHelp(true));
  useHotkey('mod+k', () => search.current?.focus());

  const shown = state === 'ready' ? list.filter((s) => s.title.includes(q) || s.id.includes(q)) : [];
  const sel = list.find((s) => s.id === cur);

  const remove = async () => {
    const ok = await confirm({
      title: `세션 ${list.length}개를 모두 지울까요?`,
      description: '작업 폴더(worktree)는 남고 대화 기록만 지웁니다. 지운 기록은 되돌릴 수 없습니다.',
      confirmLabel: '모두 지우기',
      tone: 'danger',
      requireText: String(list.length),
      onConfirm: () => new Promise((r) => setTimeout(r, 600)),
    });
    if (ok) {
      setList([]);
      toast.show({ title: `${list.length}개를 지웠습니다`, tone: 'success', actions: <Button size="xs" onClick={() => setList(SESSIONS)}>되돌리기</Button> });
    }
  };
  const archive = () => {
    if (!sel) return;
    setList((xs) => xs.filter((x) => x.id !== sel.id));
    toast.show({ title: `「${sel.title}」를 보관함으로 옮겼습니다`, actions: <Button size="xs" onClick={() => setList(SESSIONS)}>되돌리기</Button> });
  };

  return (
    <Panel title="패턴 — 화면 틀" id="patterns">
      <Usage
        when="UX.md 의 규칙을 그대로 조합한 화면 틀. 데이터 칸은 네 상태(불러오기·비어 있음·실패·준비)를 다 그리고, 되돌릴 수 있으면 바로 하고 「되돌리기」, 아니면 useConfirm. 단축키는 / ⌘K 찾기, ? 도움말."
        props="UX.md §4 상태 · §5 피드백 · §6 위험한 동작 · §8 화면 틀 · §9 키보드 — ResizeHandle value · min · max · onChange · label · useStoredSize · useConfirm · useHotkey"
      />
      <Sub>목록-상세 · 네 가지 상태</Sub>
      <div className="ds-row" style={{ marginBottom: 8 }}>
        <Segmented size="xs" label="상태 보기" value={state} onChange={setState} options={[{ value: 'ready', label: '준비' }, { value: 'loading', label: '불러오는 중' }, { value: 'empty', label: '비어 있음' }, { value: 'error', label: '실패' }]} />
        <span className="ds-muted" style={{ fontSize: 12 }}>
          <Shortcut keys="/" /> 찾기 · <Shortcut keys="?" /> 단축키
        </span>
      </div>
      {/* 칸이 600px 보다 좁으면 목록과 상세를 위아래로(UX.md §11) — 창 폭이 아니라 칸 폭 기준(container query). 경계 손잡이는 숨긴다 */}
      <style>{`.g-split{display:flex;min-height:300px;overflow:hidden}.g-split__list{width:var(--w);flex:none;display:flex;flex-direction:column;min-width:0}@container (max-width:600px){.g-split{flex-direction:column}.g-split__list{width:auto;max-height:240px;border-bottom:1px solid var(--ds-line)}.g-split .ds-resize{display:none}}`}</style>
      <div style={{ containerType: 'inline-size' }}>
      <Card className="g-split">
        <div className="g-split__list" style={{ ['--w' as string]: `${size.value}px` }}>
          <div style={{ padding: 8, borderBottom: '1px solid var(--ds-line)' }}>
            <Input ref={search} size="sm" icon="search" placeholder={`세션 찾기  (/ · ${formatShortcut('mod+k')})`} value={q} onChange={(e) => setQ(e.target.value)} aria-label="세션 찾기" />
          </div>
          <div style={{ flex: 1, overflow: 'auto', padding: 4 }}>
            {state === 'loading' && (
              <div className="ds-stack" style={{ padding: 8 }} aria-busy>
                {[0, 1, 2].map((i) => (
                  <div key={i} className="ds-stack" style={{ ['--ds-gap' as string]: '6px' }}>
                    <Skeleton style={{ width: '80%' }} />
                    <Skeleton style={{ width: '40%', height: 10 }} />
                  </div>
                ))}
              </div>
            )}
            {state === 'error' && (
              <div style={{ padding: 8 }}>
                <Alert tone="danger" title="목록을 불러오지 못했습니다" actions={<Button size="xs" icon="refresh" onClick={() => setState('ready')}>다시 시도</Button>}>
                  세션 서버가 응답하지 않습니다. 앱을 다시 켠 뒤에도 같으면 설정 › 진단을 봅니다.
                </Alert>
              </div>
            )}
            {state === 'empty' && <EmptyState compact title="아직 세션이 없습니다" description="오른쪽 위 「새 세션」으로 시작합니다" action={<Button size="sm" variant="primary" icon="plus">새 세션</Button>} />}
            {state === 'ready' && shown.length === 0 && (
              <EmptyState inline title={list.length ? `「${q}」에 맞는 세션이 없습니다` : '아직 세션이 없습니다'} description={list.length ? undefined : '「되돌리기」로 돌아옵니다'} action={list.length ? <Button size="xs" variant="link" onClick={() => setQ('')}>찾기 풀기</Button> : undefined} />
            )}
            {state === 'ready' && shown.length > 0 && (
              <List>
                {shown.map((s) => (
                  <li key={s.id}>
                    <ListItem
                      title={<Truncate>{s.title}</Truncate>}
                      description={<span className="ds-mono">{s.id}</span>}
                      current={cur === s.id}
                      onClick={() => setCur(s.id)}
                      trailing={<Time value={ago(s.at)} />}
                      size="sm"
                    />
                  </li>
                ))}
              </List>
            )}
          </div>
        </div>
        <ResizeHandle label="목록 칸 너비" {...size} />
        <div style={{ flex: 1, minWidth: 0, padding: '12px 16px' }}>
          {state === 'ready' && sel ? (
            <>
              <div className="ds-row" style={{ justifyContent: 'space-between' }}>
                <div style={{ minWidth: 0 }}>
                  <div style={{ fontWeight: 600 }}><Truncate>{sel.title}</Truncate></div>
                  <div className="ds-row" style={{ fontSize: 12, color: 'var(--ds-text-3)' }}>
                    <Badge tone={sel.tone} dot>{sel.status}</Badge>
                    <CopyValue value={sel.id} />
                    <Time value={ago(sel.at)} />
                  </div>
                </div>
                <div className="ds-row">
                  <Tooltip content="목록에서 숨깁니다 — 「되돌리기」로 돌아옵니다">
                    <Button size="sm" icon="archive" onClick={archive}>보관</Button>
                  </Tooltip>
                  <Button size="sm" variant="danger" icon="trash" onClick={remove}>모두 지우기</Button>
                </div>
              </div>
              <Tabs size="sm" idPrefix="g-pat" value={dtab} onChange={setDtab} tabs={[{ value: 'timeline', label: '타임라인' }, { value: 'output', label: '출력' }]} />
              <div {...tabPanelProps('g-pat', dtab)} style={{ paddingTop: 12 }}>
                {dtab === 'timeline' ? (
                  <List divided>
                    <li><ListItem size="sm" icon="send" title="작업 지시를 보냈습니다" trailing={<Time value={ago(sel.at + 3)} />} /></li>
                    <li><ListItem size="sm" icon="message-question" title="입력을 기다립니다 — 배포 대상 확인" trailing={<Time value={ago(sel.at)} />} /></li>
                  </List>
                ) : (
                  <CodeBlock tone="terminal" title="claude -p" code={'$ kubectl get application ds-gallery\nSynced  Healthy'} maxHeight={120} />
                )}
              </div>
            </>
          ) : state === 'loading' ? (
            <div className="ds-row" style={{ color: 'var(--ds-text-3)', fontSize: 13 }}><Spinner /> 불러오는 중</div>
          ) : (
            <EmptyState compact title="세션을 고르면 여기에 보입니다" />
          )}
        </div>
      </Card>
      </div>

      <Sub>설정 — 세로 탭 + 패널</Sub>
      <Card style={{ display: 'flex', gap: 16, padding: 16, flexWrap: 'wrap' }}>
        <Tabs orientation="vertical" idPrefix="g-set" value={setTab} onChange={setSetTab} tabs={[{ value: 'general', label: '일반', icon: 'settings' as const }, { value: 'alerts', label: '알림', icon: 'bell' as const }]} />
        <div {...tabPanelProps('g-set', setTab)} className="ds-stack" style={{ flex: 1, minWidth: 240 }}>
          <Panel title="바로 반영" description="바꾸면 곧바로 적용합니다">
            <Switch checked={auto} onChange={setAuto} label="끝나면 다음 할 일 자동으로" />
          </Panel>
          <Panel title="계정" description="저장을 눌러야 적용합니다" actions={<Button size="sm" variant="primary">저장</Button>}>
            <Input label="표시 이름" hint="타임라인에 보이는 이름" defaultValue="koa" />
          </Panel>
        </div>
      </Card>

      <Sub>대시보드 — 수치 칸 + 카드 격자</Sub>
      <div className="ds-grid" style={{ ['--ds-min' as string]: '160px' }}>
        <Stat label="작업 중" value={formatNumber(3)} tone="accent" />
        <Stat label="입력 필요" value={formatNumber(1)} tone="warning" />
        <Stat label="오늘 토큰" value={formatNumber(1_234_000, { compact: true })} />
        <Stat label="평균 턴" value={formatDuration(185_000)} />
      </div>
      <Card style={{ marginTop: 12 }}>
        <CardHeader title="최근 실패" description="지난 24시간" actions={<Button size="xs" variant="link">모두 보기</Button>} />
        <EmptyState inline title="실패한 작업이 없습니다" />
      </Card>

      <Dialog open={help} onClose={() => setHelp(false)} title="단축키" description="입력 칸에 글을 쓰는 중에는 ⌘ 조합만 동작합니다">
        <table className="ds-table" style={{ width: '100%' }}>
          <tbody>
            {[['mod+k', '찾기'], ['/', '이 화면의 찾기 칸'], ['?', '이 도움말'], ['escape', '열린 것 하나 닫기'], ['mod+enter', '지금 폼 보내기']].map(([k, d]) => (
              <tr key={k}>
                <td style={{ width: 120 }}><Shortcut keys={k} /></td>
                <td>{d}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </Dialog>
    </Panel>
  );
}
