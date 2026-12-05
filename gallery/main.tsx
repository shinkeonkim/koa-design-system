// 갤러리 — 모든 컴포넌트의 살아 있는 목록. 새 컴포넌트를 만들면 여기에도 예시를 더한다.
import { StrictMode, useState } from 'react';
import { createRoot } from 'react-dom/client';
import '../src/css/styles.css';
import {
  Alert, AppShell, Badge, Button, Checkbox, Combobox, DescriptionList, Dialog, Dot, EmptyState, Icon, ICON_NAMES, IconButton, Input, Kbd, Label,
  Menu, NavItem, NavSection, Page, PageHeader, Panel, Progress, Segmented, Select, Sidebar, Skeleton, Spinner, Stat, Switch, Table, Tabs, Textarea,
  ToastProvider, applyTheme, useToast, type ThemeMode,
} from '../src';

const SECTIONS = ['토큰', '버튼', '배지', '폼', '피드백', '목록', '아이콘'] as const;

function Swatch({ name }: { name: string }) {
  return (
    <div className="ds-stack" style={{ ['--ds-gap' as string]: '4px' }}>
      <div style={{ height: 40, borderRadius: 8, background: `var(--ds-${name})`, border: '1px solid var(--ds-line)' }} />
      <span className="ds-mono" style={{ fontSize: 11 }}>--ds-{name}</span>
    </div>
  );
}

function Gallery() {
  const [theme, setTheme] = useState<ThemeMode>('system');
  const [seg, setSeg] = useState<'all' | 'busy' | 'blocked'>('all');
  const [tab, setTab] = useState('a');
  const [chk, setChk] = useState(true);
  const [sw, setSw] = useState(false);
  const [sel, setSel] = useState('sonnet');
  const [combo, setCombo] = useState<string | null>(null);
  const [open, setOpen] = useState(false);
  const toast = useToast();
  const rows = [
    { id: 'brave-otter', status: 'busy', title: '로그인 화면 리팩터링' },
    { id: 'calm-heron', status: 'blocked', title: '배포 스크립트 점검' },
    { id: 'quiet-lynx', status: 'done', title: '테스트 정리' },
  ];
  return (
    <AppShell
      sidebar={
        <Sidebar brand={<><Icon name="layers" /> <span className="ds-sidebar__brand-text">my-design-system</span></>} footer={<Segmented size="xs" block value={theme} onChange={(v) => (setTheme(v), applyTheme(v))} options={[{ value: 'system', label: '시스템' }, { value: 'light', label: '라이트' }, { value: 'dark', label: '다크' }]} />}>
          <NavSection title="기초">
            {SECTIONS.map((s, i) => (
              <NavItem key={s} href={`#${s}`} icon={(['grid', 'zap', 'flag', 'edit', 'bell', 'list', 'sparkles'] as const)[i]} active={i === 0} count={i === 4 ? 3 : undefined} alert={i === 4}>
                {s}
              </NavItem>
            ))}
          </NavSection>
        </Sidebar>
      }
    >
      <PageHeader eyebrow="v0.1" title="my-design-system" description="토큰 → 기본 → 컴포넌트. 화면은 컴포넌트를 조합해서만 만든다." actions={<><Button icon="external-link" variant="ghost">DESIGN.md</Button><Button variant="primary" icon="plus" onClick={() => setOpen(true)}>대화상자 열기</Button></>} />
      <Page>
        <Panel title="토큰" description="색은 이 이름으로만 쓴다" id="토큰">
          <div className="ds-grid" style={{ ['--ds-min' as string]: '120px' }}>
            {['bg', 'surface', 'surface-2', 'surface-3', 'line', 'line-strong', 'text', 'text-2', 'text-3', 'accent', 'accent-soft', 'success', 'success-soft', 'warning', 'warning-soft', 'danger', 'danger-soft', 'info', 'info-soft'].map((n) => <Swatch key={n} name={n} />)}
          </div>
        </Panel>
        <Panel title="버튼" id="버튼">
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
              <IconButton icon="edit" label="이름 바꾸기" />
              <IconButton icon="trash" label="지우기" variant="danger" />
              <Menu trigger={<span className="ds-btn ds-btn--secondary ds-btn--sm">메뉴 <Icon name="chevron-down" /></span>} items={[{ label: '이름 바꾸기', icon: 'edit', onSelect: () => toast.show({ title: '이름 바꾸기' }) }, 'separator', { label: '지우기', icon: 'trash', danger: true, onSelect: () => toast.show({ title: '지웠습니다', tone: 'danger' }) }]} />
            </div>
          </div>
        </Panel>
        <Panel title="배지 · 점 · 키" id="배지">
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
            <Dot tone="success" /> <Dot tone="warning" pulse /> <Dot />
            <span><Kbd>⌘</Kbd> <Kbd>N</Kbd></span>
            <Label>마이크로 라벨</Label>
          </div>
        </Panel>
        <Panel title="폼" id="폼">
          <div className="ds-grid" style={{ ['--ds-min' as string]: '260px' }}>
            <Input label="세션 이름" placeholder="예: brave-otter" hint="비우면 자동 이름" />
            <Input label="찾기" icon="search" placeholder="세션·티켓·브랜치" />
            <Input label="오류 예" defaultValue="??" error="폴더가 없습니다" />
            <Select label="모델" value={sel} onChange={setSel} options={[{ value: 'opus', label: 'Opus' }, { value: 'sonnet', label: 'Sonnet' }, { value: 'haiku', label: 'Haiku' }]} />
            <div className="ds-field"><span className="ds-field__label">찾아 고르기</span><Combobox value={combo} onChange={setCombo} placeholder="레포 고르기" options={['my-draco', 'my-design-system', 'oh-my-blog', 'oh-my-webtoon'].map((v) => ({ value: v, label: v, hint: `~/004-Projects/${v}` }))} /></div>
            <Textarea label="작업 지시" placeholder="⌘↵ 보내기" maxRows={6} />
          </div>
          <div className="ds-row" style={{ marginTop: 16, ['--ds-gap' as string]: '20px' }}>
            <Checkbox checked={chk} onChange={setChk} label="worktree 만들기" description="레포 최상위에서 따로 된 작업 폴더" />
            <Switch checked={sw} onChange={setSw} label="끝나면 다음 것 자동으로" />
            <Segmented value={seg} onChange={setSeg} options={[{ value: 'all', label: '전체', count: 12 }, { value: 'busy', label: '작업 중', count: 3 }, { value: 'blocked', label: '입력 필요', count: 1 }]} />
            <Segmented size="xs" value={seg} onChange={setSeg} options={[{ value: 'all', label: '일간' }, { value: 'busy', label: '주간' }, { value: 'blocked', label: '월간' }]} />
          </div>
          <Tabs className="mt" value={tab} onChange={setTab} tabs={[{ value: 'a', label: '타임라인', icon: 'message' }, { value: 'b', label: '작업 흐름', icon: 'workflow' }, { value: 'c', label: '코드 변경', icon: 'git-branch', count: 4 }]} />
        </Panel>
        <Panel title="피드백" id="피드백">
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
            <div className="ds-row"><Progress value={62} style={{ width: 200 }} /><Progress tone="warning" value={88} style={{ width: 200 }} /><Progress style={{ width: 200 }} /><Spinner /></div>
            <Skeleton style={{ width: 240 }} />
            <div className="ds-row">
              <Button onClick={() => toast.show({ title: '보고서를 만들었습니다', body: '문서 › 보고서', tone: 'success', actions: <Button size="xs">열기</Button> })}>성공 토스트</Button>
              <Button onClick={() => toast.show({ title: '작업 지시 실패', body: '세션이 꺼져 있습니다', tone: 'danger' })}>위험 토스트</Button>
            </div>
            <EmptyState icon="inbox" title="세션이 없습니다" description="⌘N 으로 새 작업을 시작하세요." action={<Button variant="primary" icon="plus">새 작업</Button>} />
          </div>
        </Panel>
        <Panel title="목록" id="목록" flush>
          <Table rows={rows} rowKey={(r) => r.id} onRowClick={() => undefined} columns={[{ key: 'id', header: '세션', render: (r) => <span className="ds-mono">{r.id}</span> }, { key: 'title', header: '제목', render: (r) => r.title }, { key: 's', header: '상태', align: 'right', render: (r) => <Badge tone={r.status === 'busy' ? 'accent' : r.status === 'blocked' ? 'warning' : 'success'}>{r.status}</Badge> }]} className="m" />
          <div className="ds-card__body"><DescriptionList items={[['폴더', '~/004-Projects/my-draco'], ['브랜치', 'main'], ['모델', 'Opus 5.5 · high']]} /></div>
        </Panel>
        <Panel title="아이콘" id="아이콘" description={`${ICON_NAMES.length}개`}>
          <div className="ds-grid" style={{ ['--ds-min' as string]: '120px' }}>
            {ICON_NAMES.map((n) => (
              <div key={n} className="ds-row" style={{ fontSize: 12 }}><Icon name={n} size={18} /> <span className="ds-mono ds-muted">{n}</span></div>
            ))}
          </div>
        </Panel>
      </Page>
      <Dialog open={open} onClose={() => setOpen(false)} title="세션 정리" description="고른 세션을 끝내고 목록에서 지웁니다." footer={<><Button onClick={() => setOpen(false)}>취소</Button><Button variant="danger-solid" onClick={() => setOpen(false)}>정리</Button></>}>
        <div className="ds-stack"><Checkbox checked onChange={() => undefined} label="세션 종료" /><Checkbox checked={false} onChange={() => undefined} label="worktree 삭제" description="변경이 남아 있으면 버림을 따로 체크" /></div>
      </Dialog>
    </AppShell>
  );
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <ToastProvider>
      <Gallery />
    </ToastProvider>
  </StrictMode>,
);
