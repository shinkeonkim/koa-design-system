// 갤러리 — 모든 컴포넌트의 살아 있는 목록. 새 컴포넌트를 만들면 여기에도 절(또는 예시)을 더한다.
// 절마다: 쓰임 한 줄 · 주요 props · 모든 변형. 테마는 왼쪽 아래, 좁은 폭은 창을 720px 아래로 줄여 본다.
import { StrictMode, useEffect, useRef, useState, type ReactNode } from 'react';
import { createRoot } from 'react-dom/client';
import '../src/css/styles.css';
import {
  Alert, AppShell, Badge, Button, Card, CardHeader, Checkbox, Chip, Combobox, DescriptionList, Dialog, Dot, EmptyState, Icon, ICON_NAMES, IconButton, Input, Kbd, Label,
  List, ListItem, Menu, NavItem, NavSection, Page, PageHeader, Panel, Progress, Range, Segmented, Select, Sidebar, Skeleton, Spinner, Stat, Switch, Table, Tabs, Textarea,
  ConfirmProvider, ToastProvider, applyTheme, tabPanelProps, useToast, type IconName, type ThemeMode,
} from '../src';
import { HelpSection, PatternsSection } from './extra';

const SECTIONS: Array<[id: string, title: string, icon: IconName]> = [
  ['tokens', '토큰', 'grid'],
  ['buttons', '버튼', 'zap'],
  ['chips', '칩', 'hash'],
  ['badges', '배지 · 점 · 키', 'flag'],
  ['forms', '폼', 'edit'],
  ['choose', '고르기 · 탭', 'columns'],
  ['lists', '목록 · 표', 'list'],
  ['cards', '카드 · 빈 상태', 'layers'],
  ['feedback', '피드백', 'bell'],
  ['overlays', '대화상자 · 서랍 · 메뉴', 'maximize'],
  ['help', '말풍선 · 시각 · 코드', 'info'],
  ['patterns', '패턴 — 화면 틀', 'workflow'],
  ['icons', '아이콘', 'sparkles'],
];

/** 절 머리 아래 — 언제 쓰는지 + 주요 props */
function Usage({ when, props }: { when: ReactNode; props: string }) {
  return (
    <div className="ds-stack" style={{ ['--ds-gap' as string]: '2px', marginBottom: 16 }}>
      <span style={{ fontSize: 13, color: 'var(--ds-text-2)' }}>{when}</span>
      <code style={{ alignSelf: 'flex-start', fontSize: 11, maxWidth: '100%', overflowWrap: 'anywhere' }}>{props}</code>
    </div>
  );
}

function Swatch({ name }: { name: string }) {
  return (
    <div className="ds-stack" style={{ ['--ds-gap' as string]: '4px' }}>
      <div style={{ height: 40, borderRadius: 8, background: `var(--ds-${name})`, border: '1px solid var(--ds-line)' }} />
      <span className="ds-mono" style={{ fontSize: 11 }}>--ds-{name}</span>
    </div>
  );
}

/** 스크롤 위치로 지금 절을 고른다 — 본문(.ds-main)이 스크롤 틀. 위에서 120px 선을 넘은 마지막 절, 맨 끝까지 내리면 마지막 절 */
function useScrollSpy(ids: string[]) {
  const [cur, setCur] = useState(ids[0]);
  // 사이드바에서 누른 절은 사용자가 직접 스크롤(휠·터치·키)할 때까지 고른 채로 둔다 — 맨 아래 짧은 절은 위로 못 올라와서
  const locked = useRef(false);
  const jump = (id: string) => {
    locked.current = true;
    setCur(id);
  };
  useEffect(() => {
    const root = document.querySelector<HTMLElement>('.ds-main');
    if (!root) return;
    let raf = 0;
    const pick = () => {
      raf = 0;
      const top = root.getBoundingClientRect().top + 120;
      const atEnd = root.scrollTop + root.clientHeight >= root.scrollHeight - 4;
      let hit = ids[0];
      for (const id of ids) {
        const el = document.getElementById(id);
        if (el && el.getBoundingClientRect().top <= top) hit = id;
      }
      setCur(atEnd ? ids[ids.length - 1] : hit);
    };
    const on = () => {
      if (!locked.current) raf ||= requestAnimationFrame(pick);
    };
    const unlock = () => (locked.current = false);
    root.addEventListener('scroll', on, { passive: true });
    for (const ev of ['wheel', 'touchmove', 'keydown'] as const) window.addEventListener(ev, unlock, { passive: true });
    pick();
    return () => {
      root.removeEventListener('scroll', on);
      for (const ev of ['wheel', 'touchmove', 'keydown'] as const) window.removeEventListener(ev, unlock);
      cancelAnimationFrame(raf);
    };
  }, [ids]);
  return [cur, jump] as const;
}

const IDS = SECTIONS.map(([id]) => id);

function Gallery() {
  const [theme, setTheme] = useState<ThemeMode>('system');
  const [cur, jump] = useScrollSpy(IDS);
  const [seg, setSeg] = useState<'all' | 'busy' | 'blocked'>('all');
  const [tab, setTab] = useState('a');
  const [vtab, setVtab] = useState('general');
  const [chk, setChk] = useState(true);
  const [sw, setSw] = useState(false);
  const [vol, setVol] = useState(80);
  const [offset, setOffset] = useState(0);
  const [sel, setSel] = useState('sonnet');
  const [effort, setEffort] = useState('high');
  const [combo, setCombo] = useState<string | null>(null);
  const [pinned, setPinned] = useState(true);
  const [tags, setTags] = useState(['로그인', 'ABC-12', '설정']);
  const [filters, setFilters] = useState<string[]>(['작업 중']);
  const [doc, setDoc] = useState('b');
  const [row, setRow] = useState<string | null>('calm-heron');
  const [open, setOpen] = useState<null | 'dialog' | 'drawer'>(null);
  const toast = useToast();
  const rows = [
    { id: 'brave-otter', status: 'busy', title: '로그인 화면 리팩터링' },
    { id: 'calm-heron', status: 'blocked', title: '배포 스크립트 점검' },
    { id: 'quiet-lynx', status: 'done', title: '테스트 정리' },
  ];
  const toggleFilter = (f: string) => setFilters((xs) => (xs.includes(f) ? xs.filter((x) => x !== f) : [...xs, f]));
  return (
    <AppShell
      sidebar={
        <Sidebar
          brand={<><Icon name="layers" /> <span className="ds-sidebar__brand-text">my-design-system</span></>}
          footer={<Segmented size="xs" block label="테마" value={theme} onChange={(v) => (setTheme(v), applyTheme(v))} options={[{ value: 'system', label: '시스템' }, { value: 'light', label: '라이트' }, { value: 'dark', label: '다크' }]} />}
        >
          <NavSection title="컴포넌트">
            {SECTIONS.map(([id, title, icon]) => (
              <NavItem key={id} href={`#${id}`} icon={icon} active={cur === id} onClick={() => jump(id)}>
                {title}
              </NavItem>
            ))}
          </NavSection>
        </Sidebar>
      }
    >
      <PageHeader eyebrow="v0.2" title="my-design-system" description="토큰 → 기본 → 컴포넌트. 화면은 컴포넌트를 조합해서만 만든다." actions={<><Button icon="external-link" variant="ghost">DESIGN.md</Button><Button variant="primary" icon="plus">새 컴포넌트</Button></>} />
      <Page>
        <Panel title="토큰" description="색은 이 이름으로만 쓴다 · 대비는 npm run check:contrast" id="tokens">
          <div className="ds-stack">
            <Label>바탕 · 글자 · 선</Label>
            <div className="ds-grid" style={{ ['--ds-min' as string]: '120px' }}>
              {['bg', 'surface', 'surface-2', 'surface-3', 'line', 'line-strong', 'control-line', 'text', 'text-2', 'text-3'].map((n) => <Swatch key={n} name={n} />)}
            </div>
            <Label>강조 · 의미</Label>
            <div className="ds-grid" style={{ ['--ds-min' as string]: '120px' }}>
              {['accent', 'accent-soft', 'success', 'success-soft', 'warning', 'warning-soft', 'danger', 'danger-soft', 'info', 'info-soft'].map((n) => <Swatch key={n} name={n} />)}
            </div>
            <Label>범주 색 — 뜻 없는 구분(에이전트·라벨)</Label>
            <div className="ds-grid" style={{ ['--ds-min' as string]: '120px' }}>
              {[1, 2, 3, 4, 5, 6].map((n) => <Swatch key={n} name={`cat-${n}`} />)}
            </div>
            <div className="ds-row">
              {[1, 2, 3, 4, 5, 6].map((n) => (
                <span key={n} className="ds-row" style={{ ['--ds-gap' as string]: '6px', color: `var(--ds-cat-${n})`, fontWeight: 700, fontSize: 13 }}>
                  <Dot style={{ color: `var(--ds-cat-${n})` }} /> 에이전트 {n}
                </span>
              ))}
            </div>
          </div>
        </Panel>

        <Panel title="버튼" id="buttons">
          <Usage when="누르면 일이 일어나는 것. 글 사이의 「더 보기·다시 시도」는 link, 아이콘만이면 IconButton(label 필수), 켜고 끄면 pressed." props="variant primary|secondary|soft|ghost|danger|danger-solid|link · size md|sm|xs · tone accent|danger|muted · icon · iconAfter · loading · block" />
          <div className="ds-stack">
            <div className="ds-row">
              <Button variant="primary" icon="send">보내기</Button>
              <Button>보조</Button>
              <Button variant="soft" icon="sparkles">부드러운</Button>
              <Button variant="ghost">고스트</Button>
              <Button variant="danger" icon="trash">지우기</Button>
              <Button variant="danger-solid">정말 지우기</Button>
              <Button loading>처리 중</Button>
              <Button disabled>못 누름</Button>
            </div>
            <div className="ds-row">
              <Button size="sm" variant="primary">sm</Button>
              <Button size="sm" icon="refresh">새로고침</Button>
              <Button size="xs" icon="copy">xs 복사</Button>
              <Button size="sm" iconAfter="chevron-down">뒤 아이콘</Button>
            </div>
            <p style={{ fontSize: 13 }}>
              글 사이 링크 버튼: 세션이 끝났습니다. <Button variant="link">결과 열기</Button> · <Button variant="link" tone="muted">숨기기</Button> · <Button variant="link" tone="danger">기록 지우기</Button> · <Button variant="link" iconAfter="external-link">PR 보기</Button>
            </p>
            <div className="ds-row">
              <IconButton icon="edit" label="이름 바꾸기" />
              <IconButton icon="pin" label={pinned ? '고정 풀기' : '고정'} pressed={pinned} onClick={() => setPinned((v) => !v)} />
              <IconButton icon="trash" label="지우기" tone="danger" />
              <IconButton icon="terminal" label="터미널 열기" variant="secondary" />
              <IconButton icon="refresh" label="새로고침" size="xs" />
            </div>
            <Button block variant="soft" icon="plus">block — 가로 전체</Button>
          </div>
        </Panel>

        <Panel title="칩" id="chips">
          <Usage when="태그·필터·제안. 하나만 고르면 Segmented, 여러 개를 켜고 끄면 Chip 여럿(selected), 지울 수 있으면 onRemove." props="selected · onClick · onRemove · count · icon · size sm|xs · variant outline|soft|dashed" />
          <div className="ds-stack">
            <div className="ds-row" role="group" aria-label="상태 필터">
              {['작업 중', '입력 필요', '대기', '끝남'].map((f, i) => (
                <Chip key={f} selected={filters.includes(f)} count={[3, 1, 7, 12][i]} onClick={() => toggleFilter(f)}>
                  {f}
                </Chip>
              ))}
            </div>
            <div className="ds-row">
              {tags.map((t) => (
                <Chip key={t} icon="hash" onRemove={() => setTags((xs) => xs.filter((x) => x !== t))}>
                  {t}
                </Chip>
              ))}
              <Chip variant="dashed" icon="plus" onClick={() => setTags((xs) => [...xs, `태그${xs.length + 1}`])}>
                태그 추가
              </Chip>
            </div>
            <div className="ds-row">
              <Chip size="xs" variant="soft">xs soft</Chip>
              <Chip size="xs" onClick={() => undefined}>xs 버튼</Chip>
              <Chip variant="soft" icon="git-branch">feature/login</Chip>
              <Chip disabled onClick={() => undefined}>못 누름</Chip>
            </div>
          </div>
        </Panel>

        <Panel title="배지 · 점 · 키" id="badges">
          <Usage when="상태 표시는 Badge(누를 수 없음 — 누르면 Chip). 색만으로 뜻을 전하지 않도록 글자를 같이." props="tone · variant soft|outline|solid · dot · pulse · icon · mono · size sm|md" />
          <div className="ds-row">
            <Badge tone="accent" dot pulse>작업 중</Badge>
            <Badge tone="warning" icon="alert-triangle">입력 필요</Badge>
            <Badge>대기</Badge>
            <Badge tone="success" icon="check">끝남</Badge>
            <Badge tone="danger">실패</Badge>
            <Badge tone="info" variant="outline">정보</Badge>
            <Badge tone="accent" variant="solid">NEW</Badge>
            <Badge mono>ABC-123</Badge>
            <Badge size="md" tone="accent">md 배지</Badge>
            <Badge cat={2} mono>N 3</Badge>
            <Badge cat={1} mono>H 7</Badge>
            <Badge cat={5} mono>E 14</Badge>
            <Badge cat={4} variant="outline">범주 outline</Badge>
            <Dot tone="success" /> <Dot tone="warning" pulse /> <Dot />
            <span><Kbd>⌘</Kbd> <Kbd>N</Kbd></span>
            <Label>마이크로 라벨</Label>
          </div>
        </Panel>

        <Panel title="폼" id="forms">
          <Usage when="label·hint·error 를 주면 Field 로 감싸고 aria-describedby 로 잇는다. 줄 안·툴바의 작은 칸은 xs, 값만 바꾸는 셀렉트는 ghost." props="Input size md|sm|xs · icon · Select size · variant default|ghost · inline · hint · error · placeholder · Textarea maxRows" />
          <div className="ds-grid" style={{ ['--ds-min' as string]: '260px' }}>
            <Input label="세션 이름" placeholder="예: brave-otter" hint="비우면 자동 이름" />
            <Input label="찾기" icon="search" placeholder="세션·티켓·브랜치" />
            <Input label="오류 예" defaultValue="??" error="폴더가 없습니다" />
            <Select label="모델" hint="새 세션 기본값" value={sel} onChange={setSel} options={[{ value: 'opus', label: 'Opus' }, { value: 'sonnet', label: 'Sonnet' }, { value: 'haiku', label: 'Haiku' }]} />
            <div className="ds-field">
              <label className="ds-field__label" htmlFor="g-combo">찾아 고르기</label>
              <Combobox id="g-combo" value={combo} onChange={setCombo} placeholder="레포 고르기" options={['my-draco', 'my-design-system', 'oh-my-blog', 'oh-my-webtoon'].map((r) => ({ value: r, label: r, hint: `~/004-Projects/${r}` }))} />
            </div>
            <Textarea label="작업 지시" placeholder="⌘↵ 보내기" maxRows={6} />
          </div>
          <div className="ds-row" style={{ marginTop: 16, ['--ds-gap' as string]: '20px' }}>
            <Checkbox checked={chk} onChange={setChk} label="worktree 만들기" description="레포 최상위에서 따로 된 작업 폴더" />
            <Switch checked={sw} onChange={setSw} label="끝나면 다음 것 자동으로" />
          </div>
          <div className="ds-grid" style={{ marginTop: 16, ['--ds-min' as string]: '260px' }}>
            <Range label="음량" value={vol} onChange={setVol} min={0} max={100} step={5} format={(v) => `${v}%`} />
            <Range label="싱크 보정" hint="소리보다 늦게 쳐야 맞으면 + 쪽으로" value={offset} onChange={setOffset} min={-300} max={300} step={5} format={(v) => `${v > 0 ? '+' : ''}${v}ms`} />
          </div>
          <div className="ds-row" style={{ marginTop: 16 }}>
            <Label>툴바 · 줄 안</Label>
            <Input size="xs" placeholder="xs 입력" style={{ width: 120 }} aria-label="xs 입력" />
            <Select size="xs" inline aria-label="정렬" value="new" onChange={() => undefined} options={[{ value: 'new', label: '최근 것 먼저' }, { value: 'old', label: '오래된 것 먼저' }]} />
            <Select size="sm" inline aria-label="종류" value="" placeholder="종류 전체" onChange={() => undefined} options={[{ value: 'asis', label: 'As-Is' }, { value: 'tobe', label: 'To-Be' }]} />
            <span style={{ fontSize: 12, color: 'var(--ds-text-2)' }}>
              모델 <Select size="xs" variant="ghost" aria-label="모델" value={sel} onChange={setSel} options={[{ value: 'opus', label: 'opus' }, { value: 'sonnet', label: 'sonnet' }]} />
              effort <Select size="xs" variant="ghost" aria-label="effort" value={effort} onChange={setEffort} options={['low', 'medium', 'high', 'max'].map((x) => ({ value: x, label: x }))} />
            </span>
          </div>
        </Panel>

        <Panel title="고르기 · 탭" id="choose">
          <Usage when="같은 구역에서 값만 바꾸면 Segmented, 구역(내용 칸)을 바꾸면 Tabs. 설정처럼 왼쪽 목록이면 Tabs orientation=vertical. idPrefix + tabPanelProps 로 탭과 내용 칸을 잇는다." props="Segmented size sm|xs · block · count · Tabs size md|sm · block · orientation · idPrefix" />
          <div className="ds-stack" style={{ ['--ds-gap' as string]: '16px' }}>
            <div className="ds-row">
              <Segmented label="상태" value={seg} onChange={setSeg} options={[{ value: 'all', label: '전체', count: 12 }, { value: 'busy', label: '작업 중', count: 3 }, { value: 'blocked', label: '입력 필요', count: 1 }]} />
              <Segmented size="xs" label="기간" value={seg} onChange={setSeg} options={[{ value: 'all', label: '일간' }, { value: 'busy', label: '주간' }, { value: 'blocked', label: '월간' }]} />
            </div>
            <div>
              <Tabs label="세션 보기" idPrefix="g-tabs" value={tab} onChange={setTab} tabs={[{ value: 'a', label: '타임라인', icon: 'message' }, { value: 'b', label: '작업 흐름', icon: 'workflow' }, { value: 'c', label: '코드 변경', icon: 'git-branch', count: 4 }, { value: 'd', label: '못 고름', disabled: true }]} />
              <div {...tabPanelProps('g-tabs', tab)} style={{ padding: '12px 4px', fontSize: 13, color: 'var(--ds-text-2)' }}>
                「{{ a: '타임라인', b: '작업 흐름', c: '코드 변경', d: '' }[tab]}」 내용 칸 — 탭과 aria-controls 로 이어져 있다.
              </div>
            </div>
            <div className="ds-grid" style={{ ['--ds-min' as string]: '280px' }}>
              <Card>
                <Tabs size="sm" block label="옆 칸" value={tab} onChange={setTab} tabs={[{ value: 'a', label: '할 일', count: 3 }, { value: 'b', label: '흐름' }, { value: 'c', label: '이웃' }]} />
                <div className="ds-card__body" style={{ fontSize: 12, color: 'var(--ds-text-3)' }}>sm · block — 좁은 옆 칸</div>
              </Card>
              <Card padded>
                <div className="ds-row" style={{ alignItems: 'flex-start', flexWrap: 'nowrap' }}>
                  <Tabs orientation="vertical" label="설정" idPrefix="g-vtabs" value={vtab} onChange={setVtab} tabs={[{ value: 'general', label: '일반', icon: 'settings' }, { value: 'alerts', label: '알림', icon: 'bell' }, { value: 'accounts', label: '계정·사용량', icon: 'users', count: 2 }, { value: 'diag', label: '진단', icon: 'activity' }]} />
                  <div {...tabPanelProps('g-vtabs', vtab)} style={{ fontSize: 12, color: 'var(--ds-text-3)', paddingTop: 8 }}>vertical — ↑/↓ 로 옮긴다</div>
                </div>
              </Card>
            </div>
          </div>
        </Panel>

        <Panel title="목록 · 표" id="lists" flush>
          <div className="ds-card__body">
            <Usage when="하나를 골라 옆에서 열어 보는 목록은 ListItem(current). 열이 여럿이면 Table — onRowClick 줄은 Tab·Enter 로도 열린다." props="ListItem title · description · icon · trailing · current · onClick|href · size sm|md · wrap · List divided · Table label · currentKey" />
            <div className="ds-grid" style={{ ['--ds-min' as string]: '280px' }}>
              <List aria-label="문서">
                {[
                  { k: 'a', t: 'DESIGN.md', d: '규칙·토큰·컴포넌트 표', i: 'file-text' as IconName, tr: <Badge size="sm">문서</Badge> },
                  { k: 'b', t: '개선 방안 조사', d: '2026-12-08 · 보고서', i: 'clipboard-check' as IconName, tr: '방금' },
                  { k: 'c', t: '아주 긴 제목이 들어가면 한 줄에서 말줄임으로 줄어든다 — wrap 을 주면 여러 줄', d: 'ListItem 기본은 한 줄', i: 'file' as IconName, tr: '3일 전' },
                ].map((x) => (
                  <li key={x.k}>
                    <ListItem title={x.t} description={x.d} icon={x.i} trailing={x.tr} current={doc === x.k} onClick={() => setDoc(x.k)} />
                  </li>
                ))}
              </List>
              <Card>
                <CardHeader title="세션" actions={<Badge>3</Badge>} />
                <List divided>
                  {rows.map((r) => (
                    <li key={r.id}>
                      <ListItem size="sm" title={r.title} description={<span className="ds-mono">{r.id}</span>} icon={<Dot tone={r.status === 'busy' ? 'accent' : r.status === 'blocked' ? 'warning' : 'success'} />} trailing={r.status} />
                    </li>
                  ))}
                </List>
              </Card>
            </div>
          </div>
          <Table
            label="세션 목록"
            rows={rows}
            rowKey={(r) => r.id}
            currentKey={row}
            onRowClick={(r) => setRow(r.id)}
            columns={[
              { key: 'id', header: '세션', render: (r) => <span className="ds-mono">{r.id}</span> },
              { key: 'title', header: '제목', render: (r) => r.title },
              { key: 'status', header: '상태', render: (r) => <Badge tone={r.status === 'busy' ? 'accent' : r.status === 'blocked' ? 'warning' : 'success'} dot>{r.status}</Badge> },
            ]}
          />
          <div className="ds-card__body">
            <DescriptionList items={[['폴더', '~/004-Projects/my-draco'], ['브랜치', 'main'], ['모델', 'Opus 5.5 · high'], ['고른 줄', row ?? '없음']]} />
          </div>
        </Panel>

        <Panel title="카드 · 빈 상태" id="cards">
          <Usage when="Card 는 기본 여백이 없다(padded). 제목이 있으면 Panel, 몸통을 직접 그리면 Card + CardHeader. 목록 자리의 「없습니다」는 EmptyState inline." props="Card padded · interactive · selected · subtle · CardHeader title · description · actions · as · EmptyState compact · inline" />
          <div className="ds-grid" style={{ ['--ds-min' as string]: '220px' }}>
            <Card padded>padded</Card>
            <Card padded interactive onClick={() => undefined}>interactive — 올려 보기</Card>
            <Card padded selected>selected</Card>
            <Card padded subtle>subtle</Card>
            <Card>
              <CardHeader title="실행 기록" description="최근 7일" actions={<Button size="xs" variant="ghost" icon="refresh">새로고침</Button>} />
              <div className="ds-card__body">
                <EmptyState inline title="아직 기록이 없습니다" description="— 구성원이 턴을 마치면 쌓입니다" />
              </div>
            </Card>
            <Card>
              <EmptyState compact title="항목이 없습니다" description="compact — 표·카드 안" />
            </Card>
          </div>
          <EmptyState icon="inbox" title="세션이 없습니다" description="⌘N 으로 새 작업을 시작하세요." action={<Button variant="primary" icon="plus">새 작업</Button>} />
        </Panel>

        <Panel title="피드백" id="feedback">
          <div className="ds-stack">
            <div className="ds-grid" style={{ ['--ds-min' as string]: '160px' }}>
              <Stat label="작업 중" value={3} icon="activity" tone="accent" hint="5초마다 갱신" />
              <Stat label="입력 필요" value={1} icon="message-question" tone="warning" onClick={() => undefined} pressed />
              <Stat label="대기" value={7} icon="pause" />
              <Stat label="끝남" value={12} icon="check-circle" tone="success" />
            </div>
            <Alert tone="info" title="정보">세션 목록은 5초마다 갱신됩니다.</Alert>
            <Alert tone="success" title="정리했습니다" />
            <Alert tone="warning" title="폴더를 신뢰하지 않았습니다" actions={<Button size="sm">신뢰하기</Button>}>처음 한 번 터미널에서 claude 를 실행해야 합니다.</Alert>
            <Alert tone="danger" title="보내지 못했습니다" onClose={() => undefined}>세션이 꺼져 있습니다.</Alert>
            <div className="ds-row"><Progress label="진행" value={62} style={{ width: 200 }} /><Progress label="한도" tone="warning" value={88} style={{ width: 200 }} /><Progress label="불러오는 중" style={{ width: 200 }} /><Spinner /></div>
            <Skeleton style={{ width: 240 }} />
          </div>
        </Panel>

        <Panel title="대화상자 · 서랍 · 메뉴 · 토스트" id="overlays">
          <Usage when="결정을 받으면 Dialog, 목록·기록·자세히를 옆에 펼치면 side=right(서랍). 처리 중에는 dismissible=false. 메뉴는 트리거에 Button 을 그대로 준다(↑↓·Esc)." props="Dialog open · onClose · title · description · footer · size md|wide|full · side center|right · dismissible · Menu trigger · items · align · Toast tone · actions · duration" />
          <div className="ds-row">
            <Button onClick={() => setOpen('dialog')}>대화상자 열기</Button>
            <Button icon="panel-left" onClick={() => setOpen('drawer')}>서랍 열기</Button>
            <Menu
              label="세션 동작"
              trigger={<Button size="sm" iconAfter="chevron-down">메뉴</Button>}
              items={[{ label: '이름 바꾸기', icon: 'edit', onSelect: () => toast.show({ title: '이름 바꾸기' }) }, { label: '못 고름', icon: 'pause', disabled: true, onSelect: () => undefined }, 'separator', { label: '지우기', icon: 'trash', danger: true, onSelect: () => toast.show({ title: '지웠습니다', tone: 'danger' }) }]}
            />
            <Button onClick={() => toast.show({ title: '보고서를 만들었습니다', body: '문서 › 보고서', tone: 'success', actions: <Button size="xs">열기</Button> })}>성공 토스트</Button>
            <Button onClick={() => toast.show({ title: '작업 지시 실패', body: '세션이 꺼져 있습니다', tone: 'danger' })}>위험 토스트</Button>
          </div>
        </Panel>

        <HelpSection />

        <PatternsSection />

        <Panel title="아이콘" id="icons" description={`${ICON_NAMES.length}개`}>
          <div className="ds-grid" style={{ ['--ds-min' as string]: '120px' }}>
            {ICON_NAMES.map((n) => (
              <div key={n} className="ds-row" style={{ fontSize: 12 }}><Icon name={n} size={18} /> <span className="ds-mono ds-muted">{n}</span></div>
            ))}
          </div>
        </Panel>
      </Page>
      <Dialog
        open={open === 'dialog'}
        onClose={() => setOpen(null)}
        title="세션 정리"
        description="고른 세션을 끝내고 목록에서 지웁니다."
        footer={<><Button onClick={() => setOpen(null)}>취소</Button><Button variant="danger-solid" onClick={() => setOpen(null)}>정리</Button></>}
      >
        <div className="ds-stack"><Checkbox checked onChange={() => undefined} label="세션 종료" /><Checkbox checked={false} onChange={() => undefined} label="worktree 삭제" description="변경이 남아 있으면 버림을 따로 체크" /></div>
      </Dialog>
      <Dialog open={open === 'drawer'} onClose={() => setOpen(null)} side="right" title="백그라운드 작업" description="최근 실행 3건">
        <List divided>
          {['보고서 만들기', '스크린샷 정리', '세션 재개'].map((t, i) => (
            <li key={t}>
              <ListItem title={t} description={`${i + 1}분 전`} icon={i === 0 ? <Spinner /> : 'check-circle'} trailing={i === 0 ? <Badge tone="accent" dot pulse>진행</Badge> : <Badge tone="success">끝남</Badge>} />
            </li>
          ))}
        </List>
      </Dialog>
    </AppShell>
  );
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <ToastProvider>
      <ConfirmProvider>
        <Gallery />
      </ConfirmProvider>
    </ToastProvider>
  </StrictMode>,
);
