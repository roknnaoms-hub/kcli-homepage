// The public search and offline evaluator use the same index and ranking function.
(() => {
  'use strict';
  // Use the verified title-first ranking before the config loads and if it fails.
  const shorts = typeof module === 'object' && module.exports
    ? require('./shorts-data.js') : window.KCLIShorts;
  const defaults = [3, 2, 2];
  function valid(w) {
    return Array.isArray(w) && w.length === 3 && w.every(n => Number.isInteger(n) && n >= 1 && n <= 6);
  }
  const clean = s => s.normalize('NFKC').toLowerCase()
    .replace(/iso\s*(?:\/?\s*(?:iec|undp)\s*)?[-:]?\s*(?=\d)/g, 'iso ')
    .replace(/\b(\d{4,5})(?!년)(?=[가-힣a-z])/g, '$1 ')
    .replace(/[^a-z0-9가-힣]+/g, ' ').trim();
  const flat = s => clean(s).replaceAll(' ', '');
  // Course numbers and editions must match the published guide, including for shared services.
  const edition = {
    19011:'2026', 9001:'2026', 14001:'2026', 45001:'2018', 22301:'2019',
    27001:'2022', 27701:'2025', 42001:'2023', 53001:'2026'
  };
  const estimated = [19011, 9001, 14001, 45001, 27001, 27701, 42001];
  // Published issues, newest first. Keep older issues searchable when adding a release.
  const issues = [
    {slug:'2027-01', ko:'2027-1호 · 출하와 승인 사이 14분', en:'2027-1 · The 14-minute approval gap',
      terms:'2027년 1월호 January 2027 출하 승인 기록 부적합 제조 AI 권고 의무 불량 검출 정확도 99.9% shipment approval recommendation requirement manufacturing defects'}
  ];
  function catalogue(en, links) {
    const docs = [];
    const version = number => number + ':' + edition[number];
    const priced = estimated.map(version).join(' ');
    const practice = en ? './audit-practice/' : '';
    const about = en ? './institute/' : '';
    const clauses = en ? './clauses/' : '';
    function add(id, href, ko, english, alias, related = '') {
      const title = en ? english : ko;
      const refs = links.get(href) || [];
      const values = [title, alias + ' ' + (en ? ko : english), [related, ...refs].join(' ')];
      const fields = values.map(s => ({flat:flat(s), words:clean(s).split(' ')}));
      docs.push({id, href, title, labels:refs.map(flat), fields});
    }
    add('login', 'https://kcli-iso19011-records.roknaoms.chatgpt.site/classroom' + (en ? '?lang=en' : ''), '수강생 로그인 · 공식 온라인 강의실', 'Student sign-in · Online classroom', '로그인 강의실 수강 영상 시청 학습자 LMS login student sign in watch videos 동영상 강의 듣기 강의실 입장 온라인강의실', '교육 온라인 수업 access ISO ' + version(19011));
    add('courses','./iso-auditor-training/', 'ISO 인증심사원 교육과정 비교', 'Compare ISO auditor courses', '연수교육 수강 과정 비교 선택 course guide training overview', '교육 신청 registration');
    add('resources',en ? '#learning' : '#learning-hub','분야별 학습자료','Learning resources','교육자료 학습자료 교재 learning resources study materials','ISO AI');
    add('class','./iso-19011-classroom/', 'ISO 19011 공개 강의실 · 교육 및 평가 절차', 'ISO 19011 classroom preview and assessment', '12시간 인정 12 hours 시험 워크숍 워크샵 필기평가 수료 조건 CBT workshop exam completion 미리보기', '수강 절차 교육 training ' + version(19011));
    add('certificate','./iso-19011-classroom/#cohort-notices','ISO 19011 회차별 수료·수료증 안내','ISO 19011 cohort and certificate information','수료증 재발급 재출력 수강이력 certificate reprint','교육 수료 completion ' + version(19011));
    add('fees','./iso-auditor-training/#course-inquiries', '교육 일정·접수 문의', 'Course dates and enrolment', '수강료 교육비 비용 강의료 가격 교육일정 수강신청 교육 신청 학비 등록금 tuition price cost schedule course fees enrollment sign up', '교육 문의 contact training');
    add('contact',en ? '#course-inquiries' : '#contact', '연구원 연락처·교육 문의', 'Contact KCLI', '전화 이메일 주소 위치 단체 문의 교육 상담 기업 기관 맞춤 연수 문의 상담 연락처 email phone address inquiries group training enquiry', '교육비 과정 신청 fees');
    add('register','./iqcs-auditor-registration/', 'IQCS 심사원 자격 등록', 'IQCS auditor registration', '심사원보 등록비 자격증 등급 심사원등록 구비 서류 auditor grades registration documents', '인증 교육 자격 비용 fees');
    add('codes','./audit-codes/', '산업분야별 심사코드', 'IAF sector codes', 'iaf 산업분류 업종 코드 심사코드 sector industry scope code', '심사원 등록 auditor');
    add('organizational-knowledge','./organizational-knowledge/', '암묵지와 형식지 · 조직의 지식과 업무 인수인계', 'Tacit and explicit knowledge at work',
      '암묵지 형식지 암묵적 지식 명시적 지식 조직지식 지식경영 지식관리 현장 노하우 전수 업무 인수인계 조직 학습 지식 전수 조직 프로세스 표준화 공동화 표출화 연결화 내면화 SECI 인지과업분석 CTA 사후검토 AAR',
      'organizational knowledge organisational knowledge knowledge transfer knowledge management tacit knowledge explicit knowledge cognitive task analysis mentoring after action review SOP ISO 9001 7.1.6 ' + version(9001));
    add('graph','./iso-knowledge-graph/', 'ISO 품질경영 용어 지식그래프', 'Knowledge graph of ISO terminology', '온톨로지 품질 용어 지식 그래프 knowledge graph ontology vocabulary', '품질경영 자료 quality');
    add('dqms','./dqms/', '국방품질경영체제 인증', 'Defense quality management', 'DQMS 국방품질 군수 방산 defence quality certification', 'ISO 9001 심사');
    add('overseas-certification', '#overseas-certification', '해외인증제도 · KnowTBT', 'Overseas product certification · KnowTBT',
      '해외인증 기술규제 정보포털 국가별 인증제도 품목별 인증제도 해외 시행 예고 규제 수출 인증 의무 인증 강제 인증 자율 인증 제품인증 적합성평가 CE 표시 CE 마킹 HS 코드 WTO TBT Know TBT',
      '해외기술규제 무역기술장벽 해외제품인증 overseas certification export requirements certification by country product compliance technical barriers to trade CE marking HS code');
    add('history',about+'#records', '교육 실적과 연수 이력', 'Training history', '교육성과 교육실적 교육이력 수료인원 records track record attendance', '교육 실적 training');
    add('faq',about+'#faq', '자주 묻는 질문', 'Frequently asked questions', 'FAQ 질문 답변 도움 help', '교육 문의');
    add('policies',about+'#policies', '연구원 운영방침', 'Training policies', '공평성 품질방침 운영 정책 impartiality policy', '교육 연구원');
    add('goals','#quality-goals','목표 수립과 품질관리 실습','Goal setting and quality practice','목표수립 품질목표 성과지표 KPI quality objectives goals', '품질경영 실습 tools');
    const readings = en ? './reading/' : '';
    add('after-change','./reading/after-change/','애프터 체인지 · 변화에 대처하는 7가지 방법','The Other Side of Change · Seven ways to adapt',
      '애프터체인지 무너진 뒤에 강해지는 힘 마야 샹카르 Maya Shankar 이상미 21세기북스 9791176610032 회복탄력성 회복 탄력성 변화 대응력 resilience adapting to change',
      '인문학 독서 정체성 가능한 자기 반추 심리적 거리두기 메타인지 자기연민 심사보고서 가상 사례 humanities identity metacognition self compassion audit report');
    add('nietzsche',en?'../reading/nietzsche/':'./reading/nietzsche/','AI 시대, 니체의 위버멘쉬를 위하여','Nietzsche and the Übermensch in the AI era (Korean)','인문학 철학 초인 위버멘슈 자기극복 심사증거 낙타 사자 아이 차라투스트라 Nietzsche');
    add('think-like-the-greats','./reading/think-like-the-greats/','거인처럼 생각하라 · 위대한 성취를 이룬 거인들의 10가지 생각법','Think Like the Greats · Ten ways of thinking',
      '피터 홀린스 Peter Hollins 서애경 비즈니스북스 9791162544891 인문학 독서 사고법 humanities 마르쿠스 아우렐리우스 아르키메데스 미켈란젤로 히포크라테스 레오나르도 다빈치 아리스토텔레스 마리 퀴리 헤로도토스 윌리엄 셰익스피어 모차르트',
      'Marcus Aurelius Archimedes Michelangelo Hippocrates Leonardo da Vinci Aristotle Marie Curie Herodotus William Shakespeare Mozart AI 보충교육 비판적 사고');
    add('strategy',readings+'#management-strategy','경영전략과 ISO 9001 실습','Management strategy','경영전략 사업전략 전략 목표와 실행 경영 전략 ISO 9001 실습 business strategy ISO 9001 exercises','SWOT 경영 사례');
    add('strategy-service',readings+'#strategy-service','고객 응대와 재문의 분석','Customer service and repeat contacts','고객 응대 재문의율 답변 기한 상담팀 응답시간 서비스 품질 customer support repeat enquiries response time');
    add('strategy-case',readings+'#strategy-case','추가 주문과 납기 관리','Delivery planning','납품 사례 분할 납품 납기 관리 주문 검토 납기일 납기관리 배송 일정 delivery dates split shipment repeat order delivery planning Allgot');
    add('strategy-handover',readings+'#strategy-handover','업무 인수인계 점검','Staff handovers','후임자 업무 공백 담당자 휴가 업무 인계 확인 인수인계 점검 staff absence handover check backup colleague');
    add('classic-library',readings+'#classic-library','인문학 선택 읽기 · 동양 고전','Optional reading in East Asian classics','인문학 선택자료 동양고전 고전 읽기 동양 고전으로 살펴보는 의사결정 decision making in East Asian classics classical literature optional reading');
    add('suntzu', readings+'#suntzu', '손자병법 13편', 'Sun Tzu · 13 chapters', '손자 병법 13편 손자병법 Sunzi Sun Tzu The Art of War', '동양 고전 지피지기');
    add('book-suntzu','./director/#book-suntzu','21세기 인공지능시대 관리자를 위한 손자병법','Sun Tzu’s The Art of War for Managers in the 21st-Century AI Era','오명섭 손자병법 전자책 교보문고 교보eBook 저서 도서 21세기 인공지능 시대 관리자 AI 9791198532251 Oh Myeongseop Sun Tzu Kyobo ebook','한국사이버리터러시연구원 리더십 출판 KCLI book');
    add('stratagems', readings+'#stratagems', '병법36계 6계열', '36 Stratagems · 6 groups', '병법 36계 삼십육계 36계 thirty six stratagems 36 tactics', '동양 고전 승전계 적전계 공전계 혼전계 병전계 패전계');
    const names = [
      // strategy-names:start
      ["chapter-01", "시계편", "計篇", "Planning"],
      ["chapter-02", "작전편", "作戰篇", "The cost of action"],
      ["chapter-03", "모공편", "謀攻篇", "Strategy before action"],
      ["chapter-04", "군형편", "軍形篇", "Position and readiness"],
      ["chapter-05", "병세편", "兵勢篇", "Organising effort"],
      ["chapter-06", "허실편", "虛實篇", "Strengths and gaps"],
      ["chapter-07", "군쟁편", "軍爭篇", "Coordination"],
      ["chapter-08", "구변편", "九變篇", "Adapting the plan"],
      ["chapter-09", "행군편", "行軍篇", "Observing the situation"],
      ["chapter-10", "지형편", "地形篇", "Understanding the terrain"],
      ["chapter-11", "구지편", "九地篇", "Different situations"],
      ["chapter-12", "화공편", "火攻篇", "Consequences of escalation"],
      ["chapter-13", "용간편", "用間篇", "Sources of information"],
      ["stratagem-01", "만천과해", "瞞天過海", "Routine can hide change"],
      ["stratagem-02", "위위구조", "圍魏救趙", "Indirect relief"],
      ["stratagem-03", "차도살인", "借刀殺人", "Third-party leverage"],
      ["stratagem-04", "이일대로", "以逸待勞", "Wait for the right time"],
      ["stratagem-05", "진화타겁", "趁火打劫", "Instability and opportunity"],
      ["stratagem-06", "성동격서", "聲東擊西", "Diversion"],
      ["stratagem-07", "무중생유", "無中生有", "Appearances and reality"],
      ["stratagem-08", "암도진창", "暗渡陳倉", "An alternative route"],
      ["stratagem-09", "격안관화", "隔岸觀火", "Observe before intervening"],
      ["stratagem-10", "소리장도", "笑裏藏刀", "Courtesy and competing interests"],
      ["stratagem-11", "이대도강", "李代桃僵", "Accepting a limited loss"],
      ["stratagem-12", "순수견양", "順手牽羊", "Small opportunities"],
      ["stratagem-13", "타초경사", "打草驚蛇", "Test an assumption"],
      ["stratagem-14", "차시환혼", "借屍還魂", "Reuse an existing structure"],
      ["stratagem-15", "조호이산", "調虎離山", "A change of setting"],
      ["stratagem-16", "욕금고종", "欲擒故縱", "Give a decision space"],
      ["stratagem-17", "포전인옥", "抛磚引玉", "Invite a more useful contribution"],
      ["stratagem-18", "금적금왕", "擒賊擒王", "Find the pivotal dependency"],
      ["stratagem-19", "부저추신", "釜底抽薪", "Remove the underlying cause"],
      ["stratagem-20", "혼수막어", "混水摸魚", "Clarity during uncertainty"],
      ["stratagem-21", "금선탈각", "金蟬脫殼", "A planned transition"],
      ["stratagem-22", "관문착적", "關門捉賊", "Define the boundary"],
      ["stratagem-23", "원교근공", "遠交近攻", "Partnerships across distance"],
      ["stratagem-24", "가도벌괵", "假道伐虢", "Terms of access"],
      ["stratagem-25", "투량환주", "偷梁換柱", "Hidden substitutions"],
      ["stratagem-26", "지상매괴", "指桑罵槐", "Indirect feedback"],
      ["stratagem-27", "가치부전", "假痴不癲", "Appearances of capability"],
      ["stratagem-28", "상옥추제", "上屋抽梯", "An exit route"],
      ["stratagem-29", "수상개화", "樹上開花", "Presentation and substance"],
      ["stratagem-30", "반객위주", "反客爲主", "A change of role"],
      ["stratagem-31", "미인계", "美人計", "Bias from personal appeal"],
      ["stratagem-32", "공성계", "空城計", "Confidence and uncertainty"],
      ["stratagem-33", "반간계", "反間計", "Conflicting accounts"],
      ["stratagem-34", "고육계", "苦肉計", "Costly signals"],
      ["stratagem-35", "연환계", "連環計", "Linked decisions"],
      ["stratagem-36", "주위상", "走爲上", "Withdrawing responsibly"]
      // strategy-names:end
    ];
    for (const [id, name, hanja, topic] of names) {
      const title = en ? topic + ' · ' + name : name + ' · ' + hanja;
      // Match the numbered labels used in the readings and their cross-references.
      const [kind, digits] = id.split('-');
      const number = Number(digits);
      const koLabel = '제' + number + (kind === 'chapter' ? '편' : '계');
      const enLabel = kind + ' ' + number;
      const aliases = [name, hanja, topic, title, koLabel, enLabel, koLabel + ' ' + name, enLabel + ' ' + topic];
      if (kind === 'chapter') {
        aliases.push('손자병법 '+koLabel, '손자병법 '+name, 'Sun Tzu '+enLabel, 'Sun Tzu '+number);
        if (number !== 13) aliases.push('손자병법 '+number+'편');
      } else {
        aliases.push('병법36계 '+koLabel, '병법36계 '+name, '36계 '+koLabel, '36 Stratagems '+enLabel);
      }
      docs.push({id, title, href: readings+'#'+id, names: aliases.map(readingKey)});
    }
    add('clauses',clauses+'#iso-clauses','ISO 표준 조항 목록','Browse ISO clauses','규격 조항 요구사항 조문 standards clauses requirements','ISO 교육');
    add('esg','./ai-learning/ai-planning/#esg','ESG·지속가능성','ESG and sustainability','ESG 지속가능경영 환경 사회 지배구조 K-Taxonomy 녹색분류체계 공시 내부통제 ICSR DPP 디지털 제품 여권 Catena-X 공급망 실사 기후 탄소 배출량 SK AX MI 리포트 sustainability reporting supply chain governance climate due diligence','환경경영 AI 에너지');
    const standards = [
      ['9001','품질경영','Quality management','QMS 품질관리'],
      ['14001','환경경영','Environmental management','EMS 환경'],
      ['45001','안전보건경영','Occupational health and safety','OH&S 안전 산업안전'],
      ['22301','비즈니스 연속성','Business continuity','BCMS 업무연속성 재난 business continuity management'],
      ['27001','정보보호','Information security','ISMS 정보보안'],
      ['27701','개인정보보호','Privacy management','PIMS 개인정보 privacy'],
      ['42001','인공지능경영','AI management','AIMS AI경영 인공지능 artificial intelligence'],
      ['53001','지속가능발전목표','Sustainable development goals','SDG SDGs 지속가능성'],
      ['19011','경영시스템 심사 지침','Auditing guidelines','심사지침']
    ];
    for (const [num, ko, title, alias] of standards) {
      const name = (['27001','27701','42001'].includes(num) ? 'ISO/IEC ' : num === '53001' ? 'ISO/UNDP ' : 'ISO ') + num;
      if (num !== '19011') {
        const duration = num === '42001' ? ' 교육시간 교육 기간 3일 28시간 duration 28 hours 3 days' : '';
        add('c'+num, './iso-auditor-training/#iso-'+num, name+' '+ko+' 교육',name+' '+title+' course',
          alias+' 인증심사원 과정 training', version(num)+' 교육과정'+duration);
      }
      add('s'+num, clauses+'#iso-'+num+'-clauses', name+' 조항 · '+ko, name+' clauses · '+title, '요구사항 목록 규격 requirements sections', alias+' 표준 standard '+version(num));
    }
    add('case','./iso-45001-case/', 'ISO 45001 조선소 안전보건 심사 사례', 'ISO 45001 shipyard audit case', '아차사고 조선소 위험성평가 near miss safety shipyard', '안전보건경영 안전 교육');
    add('handbooks','./director/#books','KCLI 인증심사원 안내서','KCLI auditor handbooks','교육안내서 심사원 안내서 교재 도서 출판 auditor handbook publications');
    add('audit-glossary',practice+'#audit-glossary','ISO 심사 기본 용어','Audit glossary','인증심사 용어집 심사용어 audit terminology definitions');
    const quality = en ? practice : './iso-9001-learning/';
    add('turtle-diagram',quality+'#turtle-diagram','ISO 9001 4.4 터틀 다이어그램','ISO 9001 4.4 Turtle diagram','프로세스 접근법 거북이 도표 process approach process map',version(9001));
    add('iso-9001-competence',quality+'#iso-9001-competence','ISO 9001 7.2 역량','ISO 9001 7.2 Competence','적격성 역량평가 competence records',version(9001));
    add('iso-9001-concession',practice+'#iso-9001-concession','ISO 9001 8.7 부적합 출력 관리와 특채','ISO 9001 8.7 Nonconforming outputs and concessions','특채 승인 양보 허가 concession',version(9001));
    add('iso-9001-performance',practice+'#iso-9001-performance','ISO 9001 9.1 성과평가 사례','ISO 9001 9.1 Performance evaluation example','모니터링 측정 분석 평가 monitoring measurement analysis evaluation',version(9001));
    for (const number of [9001, 19011]) {
      const id = 'iso-'+number+'-visuals';
      add(id,practice+'#'+id,'ISO '+number+' 교재 시각자료','ISO '+number+' textbook visuals',
        '도해 교재 그림 학습자료 diagrams textbook illustrations',version(number));
    }
    add('iso-jobs','./iso-at-work/','직무별 ISO 교육의 필요성과 장점','ISO training by profession',
      '직업별 직종별 직무별 교육 필요성 이점 실무 professional benefits ISO training by role','행정사 정보시스템감리원 안전관리자');
    add('iso-agent','./iso-at-work/#agent','행정사 ISO 교육 · 신청서와 증빙 검토','ISO training for administrative agents',
      '행정사 교육 인허가 서류 보완요청 정정공고 신청서 증빙 요건대조표 administrative agent documents applications','ISO 9001 19011 quality');
    add('iso-supervisor','./iso-at-work/#supervisor','정보시스템감리원 ISO 교육 · 요구사항 추적과 재시험','ISO training for information systems supervisors',
      '정보시스템 감리원 감리 교육 과업 이행 추적표 시험 결과 시정조치 IT supervision IT supervisor requirements traceability retest','ISO 19011 ISO IEC 27001 보안');
    add('iso-safety','./iso-at-work/#safety','안전관리자 ISO 교육 · 위험성평가와 개선 효과 확인','ISO training for safety managers',
      '산업안전관리자 안전 관리자 교육 안전보건관리자 아차사고 근로자 참여 위험요인 재점검 safety manager occupational health risk assessment','ISO 45001 ISO 19011');
    add('g-valley',en?'../g-valley/':'./g-valley/','G밸리의 역사와 산업 변화','G-Valley industrial history (Korean)','G밸리 지밸리 G-Valley G Valley 금천 가산디지털단지 구로공단 서울디지털산업단지 지식산업센터 산업관광 체험교육 인포그래픽');
    add('math-proofs',en?'../ai-learning/math-proofs/':'./ai-learning/math-proofs/',
      '수학난제 증명논문 67편 통합 분석','67 mathematical proof papers and the role of AI (Korean)',
      '수학 난제 논문 증명 반증 반례 형식 검증 Lean 가케야 힐베르트 제6문제 탈라그랑 에르되시 단위 거리 야코비안 KLS 나비에 스토크스 리만 가설 VP VNP abc 추측 산술 텐서 곡선 우주 검열 뉴턴 다체 문제 중력 붕괴 평면 색칠 OpenAI 57편 67편 통합 분석',
      'AI 연구 브리프 재현 경계값 실습 2027년 전망 mathematics conjectures proofs counterexamples formal verification Kakeya Hilbert Talagrand Erdos unit distances Jacobian Navier Stokes Riemann Hypothesis');
    add('agentic-ai-education',en?'../ai-learning/agentic-ai-education/':'./ai-learning/agentic-ai-education/',
      '에이전틱 AI 시대, 교육의 대전환','Education in the age of agentic AI (Korean)',
      '에이전틱AI 글로벌인재포럼 2026 라파엘 레이프 라이프 김성근 MIT 포스텍 인지적 항복 학습의 착각 협력학습 agentic AI education Rafael Reif',
      'AI 연구 브리프 직관력 창의력 판단력 근거 검증 인포그래픽');
    add('trend-analysis','#trend-analysis','트렌드 분석','Trend analysis',
      '2026 2027 기술 트렌드 분석 기술 전망 디지털 경제 경영 동향 technology trends outlook forecasts','연도별 산업별');
    add('papers',en?'../ai-learning/#ai-papers-2026':'./ai-learning/#ai-papers-2026','2026 AI 논문 102편 종합분석','2026 review of 102 AI papers (Korean)','102편 논문분석','연구 브리프');
    add('glossary-2026',en?'../ai-learning/glossary-2026/':'./ai-learning/glossary-2026/','NIA AI 핵심용어 2026','NIA AI Glossary 2026 (Korean)','NIA 2026 인공지능 용어집 핵심 용어 사전 120개 AI terms glossary');
    add('trends-2027',en?'../ai-learning/trends-2027/':'./ai-learning/trends-2027/','2027 주제별 트렌드 대시보드','2027 Trends Dashboard (Korean)','2027 주제별 트렌드 아틀라스 대시보드 trends atlas dashboard');
    add('agi-chronicles',en?'../ai-learning/agi-chronicles/':'./ai-learning/agi-chronicles/','『The AGI Chronicles』가 던지는 질문 · 2026년 인공지능의 현주소와 2027년 전망','The AGI Chronicles · AI in 2026 and outlook for 2027 (Korean)','케빈 루스 Kevin Roose AGI 범용인공지능 기술적 특이점 AI 의식 인포그래픽 에이전트 Morris Butlin','AI 연구 브리프');
    add('nia-2027',en?'../ai-learning/nia-2027/':'./ai-learning/nia-2027/','NIA가 전망한 2027년 12대 AI·디지털 트렌드','NIA 2027 · 12 AI and Digital Trends (Korean)','한국지능정보사회진흥원 NIA AI 디지털 트렌드 인포그래픽 피지컬 AI 주권 에이전트 자율 실험실 착용형 AI 데이터센터 투자 성과 2027 전망','경제정책과 트렌드');
    add('mgi-2026',en?'../mgi-2026/':'./mgi-2026/','맥킨지 글로벌 연구소(MGI) 2026 주요 연구 10선과 대한민국 대응전략','McKinsey Global Institute 2026 · Ten studies and Korea (Korean)','맥킨지 매킨지 MGI McKinsey 세계경제 경제전망 AI 반도체 무역 공급망 에너지 인포그래픽','경제정책과 트렌드');
    add('business-outlook-2027',en?'../business-outlook-2027/':'./business-outlook-2027/','2027년 기업 경영전망과 AI 생산성','2027 Business Outlook and AI Productivity (Korean)','경총 한국경영자총협회 기업경영전망 경제전망 투자 채용 긴축경영 확대경영 인공지능 AI 도입 생산성 인포그래픽','경제정책과 트렌드');
    add('keyword-graph-2027',en?'../keyword-graph-2027/':'./keyword-graph-2027/','2027 키워드 온톨로지 지식그래프 대시보드','2027 Keyword Ontology and Knowledge Graph (Korean)',
      '2027년 키워드 지식 그래프 온톨로지 온토로지 트렌드 아틀라스 의미 출처 빈도수 영향력 대시보드 62개 전망 keyword graph dashboard ontology','경제정책과 트렌드 AI 학습자료');
    add('turning-points-2027',en?'../turning-points-2027/':'./turning-points-2027/','2027년 세계의 변곡점과 대한민국 대응전략','Global Turning Points in 2027 and Korea’s Response (Korean)',
      '지식인사이드 지식인초대석 200회 특집 대담 2026 결산 2027 전망 세계 변곡점 한국 대응 전략 AI 위임 국방 안보 전장 AI 의사결정권 거시경제 물가 금리 방산 조선 양산 공급망 인포그래픽 global turning points Korea defense shipbuilding','경제정책과 트렌드');
    add('world-ahead-2027',en?'../world-ahead-2027/?v=png2':'./world-ahead-2027/?v=png2','이코노미스트 2027 세계경제 대전망과 대한민국 대응전략','The Economist · The World Ahead 2027 and Korea (Korean)','세계대전망 세계경제전망 이코노미스트 경제전망 10대 의제 한국 대응전략 IMF 한국은행 반도체 공급망 인포그래픽','경제정책과 트렌드');
    add('economy-2027','./economic-policy-2027/','2027년 경제정책방향 · 경제전망과 3대 성장동력','Korea’s 2027 economic policy and outlook',
      '2027 27년도 경제정책 방향 경제전망 민생 안정 일자리 서민금융 주거 실질 GDP 성장률 물가 고용 정책 요약 Korean economy economic policy growth forecast inflation jobs',
      '3대 메가프로젝트 한국형 녹색대전환 K-GX 7대 SEED');
    add('growth-2027','./economic-policy-2027/#growth','3대 성장동력 · 메가프로젝트, K-GX, 7대 SEED','Three growth drivers · megaprojects, K-GX and SEED',
      '2027년 3대 성장동력 육성과제 중점 추진계획 3대 메가프로젝트 반도체 피지컬 AI 데이터센터 AIDC 한국형 녹색대전환 KGX 7대 SEED 프로젝트 growth drivers green transition physical AI semiconductor',
      '경제정책방향 미래산업');
    add('audit-roles','./audit-roles/','ISO 인증심사원·CISA·정보시스템감리원 비교','ISO auditors, CISA and Korean IT supervision compared',
      'CISA ISACA IT 감사 정보시스템 감사사 국제공인정보시스템감사사 정보시스템감리사 감리원 수석감리원 감리 유사자격 감리원증 자격 인정 CPE 계속교육 IT audit roles Korean information systems supervision certification auditor',
      'ISO 19011 27001 42001 내부통제 퇴직자 계정 생성형 AI 사례 audit controls access review');
    add('iso-lean-six-sigma','./lean-six-sigma/','ISO 9001과 린 6시그마 비교','ISO 9001 and Lean Six Sigma compared',
      'ISO와 린6시그마 비교분석 린식스시그마 린 시그마 LSS ISO 9001:2026 vs Lean 6 Sigma PDCA DMAIC DPMO Cpk DOWNTIME 8대 낭비 공정능력지수 ISO 13053 ISO 18404',
      '개선과제 수료증 오류율 심사 증거 lean six sigma comparison defects process capability');
    const auditTopics = [
      ['quality-principles','품질경영 7대 원칙','Seven quality management principles','품질 7원칙 품질경영원칙 고객중시 리더십 인원의 적극 참여 프로세스 접근법 개선 증거 기반 의사결정 관계관리 quality principles','ISO 9000 ISO 9001 경영'],
      ['audit-principles','심사원 7대 원칙','Seven audit principles','심사의 원칙 심사원칙 심사 7원칙 심사원 7원칙 7가지 심사원칙 성실성 공정한 보고 전문가로서의 적절한 주의 기밀유지 독립성 증거 기반 접근법 리스크 기반 접근법 seven principles of auditing','ISO 19011 심사 실무 auditor principles'],
      ['principles-comparison','품질경영과 심사원 7대 원칙 비교','Quality management and auditing compared','품질경영 7대 원칙 비교 심사원 7대 원칙 비교 심사 원칙 차이 비교 출하 승인 사례 compare quality audit principles','ISO 9000 ISO 19011 7원칙'],
      ['quality-pdca','PDCA 개선 절차','PDCA cycle','지속적 개선 계획 실행 점검 조치 continual improvement','품질경영'],
      ['ai-pdca','인공지능 시대의 PDCA 품질관리','PDCA for AI-assisted quality control','AI PDCA 품질관리 인공지능시대 베어링 균열 인포그래픽 세부 방법론 불량 검출률 미검출 오검출 합격품 표본 검사 quality control false negatives false positives bearing inspection defects','ISO 9001 정확도 독립 검사 신뢰구간 시정조치 AI inspection sampling confidence interval'],
      ['swot-analysis','SWOT 분석 사례 · 중소기업 ㈜올곧','SWOT analysis · Allgot SME case','강점 약점 기회 위협 strengths weaknesses opportunities threats 중소기업 실제 사례 올곧 냉동김밥 미국 수출 TOWS Allgot SME frozen gimbap kimbap','경영전략'],
      ['pestle-analysis','PESTLE 분석 방법론','PESTLE analysis','PESTEL PEST 분석 외부환경 거시환경 분석 페스틀 분석 정치 경제 사회 문화 기술 법률 환경 political economic social technological legal environmental macro external environment','경영전략 외부 요인 기회 위협 external factors opportunities threats'],
      ['lean-six-sigma-tools','품질관리도구와 린 6시그마','Quality tools and Lean Six Sigma','품질도구 파레토 관리도 특성요인도 DMAIC pareto control charts lean 6 sigma','품질관리 실습 quality practice'],
      ['iso-19011-guide','심사 지침과 실무 · ISO 19011','ISO 19011 audit practice','심사 지침 감사 audit guidelines','심사절차 증거 교육 evidence procedure ' + version(19011)],
      ['auditor-competence','심사원 역량과 전문성','Auditor competence','역량 스킬 자질 전문성 skills competency','심사원 교육 개발 development'],
      ['auditor-cpd','심사원 전문성 개발 · CPD','Continuing professional development · CPD','보수교육 지속적 전문성개발 continuing education','심사원 역량 competence'],
      ['audit-procedure','심사 절차와 단계','Audit procedure','심사절차 심사계획 절차 단계 audit steps process plan','ISO 19011'],
      ['audit-time','심사 기간과 심사원 배정','Audit duration and staffing','심사일수 심사시간 심사기간 심사원수 인원수 근로자수 심사공수 배정표 man days audit time employees','심사계획 심사원'],
      ['audit-information','심사 정보수집 방법','Audit information collection','면담 관찰 문서검토 정보수집 인터뷰 interview observation document review','심사증거 audit evidence'],
      ['audit-sampling','심사 샘플링 방법과 예시','Audit sampling methods','표본추출 표본수 표본 샘플 크기 샘플링 sampling sample size','통계 심사증거 evidence'],
      ['audit-findings','심사 발견사항과 부적합','Audit findings and nonconformity','부적합 보고서 적합 판정 findings nonconformance reporting','심사증거 evidence'],
      ['ai-management','ISO/IEC 42001 인공지능 경영 핵심','ISO/IEC 42001 AI management essentials','AI경영시스템 인공지능경영시스템 AIMS','인공지능 교육 심사 audit']
    ];
    for (const [id,...fields] of auditTopics) add(id, practice+'#'+id, ...fields);
    add('ai','./ai-learning/','인공지능 기술 연결도','AI learning hub','인공지능 학습 AI기술 머신러닝 딥러닝 machine learning deep learning','AI 연구');
    add('ai-history','./ai-learning/#ai-history','인공지능 발전 연표','AI timeline · History of AI','AI 발전연표 AI 역사 타임라인 AI timeline');
    add('turing-1950','./ai-learning/#turing-1950','1950년 튜링 시험 · 모방 게임','1950 Turing test · The imitation game','앨런 튜링 튜링 테스트 튜링테스트 튜링시험 모방게임 Alan Turing Computing Machinery and Intelligence');
    add('ai-winter-1','./ai-learning/#ai-winter-1','1차 인공지능 겨울 · 전문가 시스템','First AI winter · Expert systems','1차 AI 겨울 인공지능의 겨울 AI winter 1970s 라이트힐 R1 해결책 연구비 위축 Lighthill');
    add('ai-winter-2','./ai-learning/#ai-winter-2','2차 인공지능 겨울 · 통계적 기계학습','Second AI winter · Statistical learning','2차 AI 겨울 인공지능의 겨울 AI winter 1980s 1990s 통계적 기계번역 해결책 규칙 유지비 machine translation');
    add('agi-1997','./ai-learning/#agi-1997','AGI · 범용인공지능의 의미와 초기 용례','AGI · Artificial general intelligence and its origins',
      '1997 범용 인공지능 범용 AI 인공일반지능 일반인공지능 AGI란 뜻 정의 용어 유래 마크 구브루드 Mark Gubrud general AI meaning definition origins','AGI 역사 발전연표 history timeline');
    add('agi-2024','./ai-learning/#agi-2024','AGI 평가 · 성능과 범용성','AGI assessment · Performance and generality',
      '2024 ICML Levels of AGI Morris 모리스 수준 단계 평가 기준 범용인공지능 general intelligence capabilities');
    add('physical-ai-2023','./ai-learning/#physical-ai-2023','RT-2 · 피지컬 AI 연표','Physical AI timeline · RT-2','시각 언어 행동 VLA RT2 vision language action');
    add('physical-ai-2025','./ai-learning/#physical-ai-2025','Gemini Robotics · 피지컬 AI 연표','Physical AI timeline · Gemini Robotics','로봇 제어 휴머노이드 robot control humanoid');
    add('agi-2026','./ai-learning/#agi-2026','AGI 2026 연구 · 10가지 인지 능력','AGI research · Ten cognitive abilities',
      '2026 구글 딥마인드 10가지 인지능력 학습 기억 추론 범용인공지능 Google DeepMind cognitive framework memory reasoning');
    add('rsi','./ai-learning/rsi/','RSI · 재귀적 자기개선과 AI 거버넌스','RSI governance · Recursive self-improvement','RSI 자기개선 감독 AI governance','인공지능 research');
    add('rsi-architecture','./ai-learning/rsi/#architecture','RSI 기술 발전 과정과 아키텍처','History and architecture of RSI','RSI 기술 발전경과 발전연표 인포그래픽 기술 아키텍처 다윈 괴델 머신 DGM Darwin Gödel Machine AlphaEvolve MASS 자기개선 루프 모델 미세 조정 LoRA infographic timeline architecture','Sakana AI 내부 외부 이중 루프 탐색 학습 dual loop history');
    add('rsi-controls','./ai-learning/rsi/#structure','RSI 17개 통제장치와 역할','RSI · 17 controls and their roles',
      '17개 구성요소 통제 장치 AI가 AI를 검증 When AI Checks AI elements safeguards oversight');
    add('rsi-approval','./ai-learning/rsi/#approval','RSI 위험등급과 7단계 승인 절차','RSI risk tiers and approval process',
      '위험 등급 승인권한 작업절차 인간 감독 후속 모델 7 steps risk levels human oversight successor model');
    add('rsi-audit','./ai-learning/rsi/#audit','RSI 심사 질문과 증거 예시','RSI audit questions and evidence',
      '감사 체크리스트 독립 평가 변경 이력 추적성 비상 중단 복구 audit checklist traceability evaluation');
    add('defense-ai',en?'../ai-learning/defense-ai/':'./ai-learning/defense-ai/','통신이 끊겨도 믿을 수 있는 국방 AI','Reliable offline defense AI (Korean)','국방AI 경량 모델 오프라인 엣지 AI 지도학습 비지도학습 강화학습 장비 정비 신뢰성 인포그래픽');
    add('ml-digits',en?'../ai-learning/digits/':'./ai-learning/digits/','손글씨 숫자 분류기','Handwritten digit classifier (Korean)',
      '손글씨 숫자분류 손글씨숫자 인식 필기 이미지 불러오기 지도학습 신경망 실습 handwriting digits image classification');
    add('ml-dataset','./ai-learning/#ml-dataset','지도학습 데이터셋 · 붓꽃 분류','Supervised learning dataset · iris classification',
      '지도 학습 지도학습 붓꽃 분류 데이터 실습 붓꽃 데이터셋 산점도 정답 라벨 iris dataset data exercise scatter plots');
    add('ml-clustering','./ai-learning/#ml-clustering','비지도학습 · 붓꽃 군집분석','Unsupervised learning · iris cluster analysis',
      '비지도 학습 비 지도 학습 군집 분석 붓꽃 군집화 클러스터링 K-평균 K-means Kmeans 계층적 군집분석 iris clustering clustering irises hierarchical clustering 실습 exercise');
    add('rl-taxonomy','./ai-learning/#rl-taxonomy','강화학습(RL) 기술 분류도','Reinforcement learning (RL) taxonomy',
      '강화 학습 기술 분류도 강화학습 분류도 강화학습 알고리즘 분류 체계 모델 프리 모델 기반 가치 기반 정책 최적화 액터 크리틱 SARSA Q-learning DQN DRQN REINFORCE PPO PPO-Clip SAC Dyna-Q MuZero Dreamer QGF Q-Guided Flow',
      'model free model based actor critic algorithms on-policy off-policy 온폴리시 오프폴리시 온라인 학습 오프라인 학습 누적보상 분포강화학습 C51 QR-DQN IQN DSAC 선박 냉각수 펌프 distributional RL');
    add('rl-rsi','./ai-learning/#rl-rsi','강화학습(RL)과 재귀적 자기개선(RSI) 비교','Reinforcement learning (RL) and recursive self-improvement (RSI)','강화학습과 RSI 비교분석 강화 학습 인포그래픽 알파고 제로 AlphaGo Zero STOP RL vs RSI infographic','보상 정책 개선 절차 연구 브리프');
    add('undercurrents','./ai-learning/undercurrents/','AI와 노동시장 · 핵심 통찰 | Anthropic Undercurrents','AI and the labour market | Anthropic Undercurrents','앤트로픽 언더커런츠 경제지수 수면 아래의 변화 Claude 클로드 생산성 고용 임금 재작업 업무 분장 인포그래픽 핵심통찰 AI 노동시장 Economic Index labor market productivity employment pay','심사보고서 성과지표 지식관리 검증');
    add('ai-planning','./ai-learning/ai-planning/','AI 시대의 BPR·ISP·ISMP','AI projects · BPR, ISP and ISMP','BPR ISP ISMP 업무재설계 업무 프로세스 혁신 정보화전략계획 정보시스템 마스터플랜 제안요청서 RFP 인수시험 business process reengineering information strategy plan information system master plan','경영전략 AI 기획');
    add('investment','./ai-learning/ai-planning/#investment','정보화 투자관리 가이드','IT investment guide','정보화투자관리가이드 공공 정보화사업 사전준비도 소규모 사업계획서 총구축비 개념검증 PoC NIA investment management public budget readiness','사업타당성 실현가능성 규모적정성');
    add('ready','./ai-learning/ai-ready-data/','AI-Ready Data 준비도','AI-ready data assessment','데이터 준비도 AI레디데이터 데이터품질 data readiness quality','검증 dataset');
    add('trend-korea','./ai-learning/trend-korea/','트렌드 코리아 2009–2027 소비 트렌드 분석','Trend Korea 2009–2027 consumer trends','김난도 트렌드코리아 소비트렌드 키워드 안목자본 휴먼엣지 권태사회 라이프 ROI 해봄경제 바이브 워킹 저장인류 190개 Rando Kim Nan Do Kim Alpha Sheep human edge taste capital vibe working consumer trends','2009 2010 2011 2012 2013 2014 2015 2016 2017 2018 2019 2020 2021 2022 2023 2024 2025 2026 2027 데이터셋 dataset');
    add('report','./ai-learning/state-of-ai/','State of AI Report 동향 분석','State of AI Report trends','인공지능 동향 연차 보고서 트렌드 trends annual report','AI 연구');
    add('rag','./ai-learning/#llm-rag-lab','RAG 문서 검색 실습','RAG retrieval exercise','근거 검토 문서검색 검색증강생성 retrieval augmented generation evidence','AI 실습 LLM');
    add('attention-paper','./ai-learning/attention-is-all-you-need/','트랜스포머 논문 해설 · Attention Is All You Need','Attention Is All You Need · Transformer paper',
      '어텐션 어텐션이 전부다 셀프 어텐션 자기 어텐션 멀티헤드 어텐션 교차 어텐션 트랜스포머 구조 원논문 바스와니 transformer self attention multi head attention cross attention query key value QKV Vaswani',
      '인코더 디코더 마스킹 위치 인코딩 기계번역 논문 분석 소프트맥스 scaled dot product softmax positional encoding encoder decoder causal mask BLEU WMT 2014 2017');
    add('manufacturing-ai',en?'../manufacturing-ai/':'./manufacturing-ai/','제조 AI 대시보드','Manufacturing AI dashboard (Korean)',
      '제조AI 제조데이터 정책 불량 검출 비전 검사 manufacturing data quality inspection');
    add('manufacturing-ai-audit',en?'../manufacturing-ai-audit/':'./manufacturing-ai-audit/','제조 AI 심사 · 피지컬 AI 인증심사와 내부심사','Manufacturing AI and physical AI audits (Korean)',
      '제조 AI 심사 피지컬 AI 심사 로봇 안전 내부심사 인증심사 manufacturing AI audit physical AI audit');
    add('physical-ai','./ai-learning/physical-ai/','피지컬 AI 통합 아키텍처 · Berkeley Humanoid Lite','Physical AI architecture · Berkeley Humanoid Lite','버클리 휴머노이드 라이트 로봇 액추에이터 PPO VLA sim-to-real robotics 인포그래픽','강화학습 센서 보행');
    add('ai-memory','./ai-learning/ai-memory/','AI 메모리 공간과 J-스페이스','AI memory and J-space',
      '인공지능 메모리 공간 인공지능 기억 J 스페이스 제이스페이스 J-space Jspace J-lens J렌즈 야코비안 렌즈 전역 작업공간 제이 스페이스 거미 개미 실험 global workspace Jacobian lens workspace experiment KV 캐시 잔차 스트림 작업기억 외부기억 AI memory spaces KV cache residual stream',
      '트랜스포머 문맥 가중치 순환 기억 통합 아키텍처 인포그래픽 Non-J-space W-space RMT parametric memory context window architecture infographic');
    add('ai-governance','./ai-learning/ai-governance/','AI 거버넌스와 내부감사 · IIA','AI governance and internal audit · IIA',
      '국제내부감사인협회 인공지능 거버넌스 모범사례 내부통제 AI 감사 모델 거버넌스 독립적 검증 AI Governance Best Practices The Institute of Internal Auditors',
      '심사 증거 배포 승인 변경관리 위험수용 수준 통제 효과성 independent assurance change control release approval audit evidence');
    add('ai-safety-map','./ai-learning/ai-safety-map/','AI 안전성 연구 동향 · 논문 12,987편','AI safety research · 12,987 papers',
      '인공지능 안전성 AI 안전 연구지도 AI 안전성 논문 12987편 14개 분야 LLM 안전성 환각 사실성 적대적 강건성 목표 정렬 분포 외 탐지 The shape of AI safety Altun',
      '에이전트 안전 OOD RLHF 답변 보류 LLM safety survey hallucination factuality adversarial robustness alignment uncertainty');
    add('research','./ai-learning/#ai-research','AI 연구 브리프','AI research briefs','논문 인공지능 연구 동향 AI papers research','AI 보고서 자료');
    if (!en) {
      add('stanford-hai','./ai-learning/stanford-hai/','Stanford HAI 워크숍 · AI 안전성 평가와 감사','Building Credible AI Safety Evaluation and Auditing','스탠퍼드 스탠포드 스탠퍼드대 HAI 워크숍 워크샵 보고서 인포그래픽 AI 신뢰성 표준 독립 평가 조사 실증 인증 인정 신뢰도 PACT AI trustworthiness reliability workshop','ISO/IEC 42001 42005 42006 17025 24028 25059 23894 42119-2 AIMS 심사 증거');
      add('science','./ai-learning/ai-in-science/','과학 연구의 AI 활용과 검증','AI in Science Early Insights','과학 연구 과학자 생산성 검증 부담 병목 순절감 가설 실험 Gemini 구글 딥마인드 Google DeepMind MIT FutureTech','진동 시험 함정 설계 국방 M&S 모의실험 연구 브리프 6.9시간');
      add('effort','./ai-learning/ai-and-effort/','AI 시대, 어떤 수고를 남길 것인가?','AI and effort','이지영 송길영 솔로몬 수고인류 AI 리터러시 칼럼 판단력','심사 실습 명단 대조 성인 재교육');
      add('agent','./ai-learning/#administrative-agent-iso','행정사의 ISO 심사원 자격 활용','Administrative agents','행정사 자격 이점','인증심사원');
      add('ontology-basics','./ai-learning/ontology/','온톨로지, 국방 M&S 그리고 인공지능','Ontology, defense M&S and AI','온톨로지 개념 기초 온토로지 RDF RDFS OWL OWL2 SPARQL SHACL TTL Turtle RDF/XML 셰이프 데이터 검증 보고 분류 지식표현 시맨틱 웹 국방 모델링 시뮬레이션','함정 선박 탐지 중복 집계 지식그래프 오명섭 W3C 모의실험');
      add('hanbit-vibration','./ai-learning/ontology/#hanbit','한빛호 추진축 진동 분석 · 국방 M&S와 AI','Hanbit shaft vibration analysis','정상 데이터 비정상 데이터 베어링 진동센서 잔차 오경보 미탐지 RMS 한빛호 인포그래픽','온톨로지 RDF SPARQL SHACL 진동 속도 입력 벡터');
      add('ontology','./ai-learning/#ontologybench','OntologyBench 온톨로지 검증','OntologyBench','온톨로지 평가 벤치마크','지식그래프 AI');
    }
    add('open-world', en ? './ai-learning/open-world/' : './ai-learning/ontology/#open-world',
      '열린 세계와 닫힌 세계 · OWA와 CWA', 'Open and closed world assumptions · OWA and CWA',
      '열린 세계 가정 닫힌 세계 가정 개방 세계 폐쇄 세계 OWA CWA Open World Assumption Closed World Assumption 한빛함 훈련 참가 명단 제412대대 지휘관',
      '온톨로지 OWL 2 SHACL sh:minCount 추론 검증 ontology inference missing data Hanbit roster 412th Battalion commander infographic 인포그래픽');
    add('training-fit','#iso-fit','나에게 맞는 ISO 교육 추천과 상담','Which ISO course fits my job?',
      '교육이 필요한 이유 왜 필요한가요 직무별 교육 상담 맞춤교육 내 업무 고민 필요성 어떤 교육을 들어야 수강해야 할까요 관심 분야 why learn ISO benefits career training for my role');
    add('fit-public','#iso-fit','공직자 · 민원 처리와 답변 품질','Public service and repeat requests',
      '공무원 민원 응대 처리기한 재접수 행정서비스 품질 civil servants public sector service deadlines');
    add('fit-career','#iso-fit','전역 후 진로와 품질·심사 경력 전환','Career after military service',
      '제대군인 경력기술서 이직 전직 준비 재취업 전역 예정자 경험 civilian jobs transition veterans career change');
    add('fit-auditor','#iso-fit','인증심사원 준비, 어디서부터 시작할까요?','How do I become an auditor?',
      '첫 과정 입문 순서 처음 심사원이 되려면 start new auditor first steps course order');
    add('path-finder','./paths/',"목적별 교육 찾기","Find training by goal","과정추천 맞춤교육 과정찾기 교육추천 course finder learning paths");
    add('path-evidence','./paths/evidence/',"서명이 빠진 점검표","An unsigned inspection sheet","심사 증거를 판단하고 싶습니다 Assess audit evidence 서명 없는 서명 누락 미서명 점검표 미실시 missing inspection signature incomplete checklist");
    add('path-repeat-claims','./paths/repeat-claims/',"같은 불만이 다시 들어온 이유","When a case reopens","반복되는 고객 불만을 줄이고 싶습니다 Reduce repeat complaints 불만 반복 재접수 재문의 고객 불만 반복 민원 complaint handling recurring repeat repeated customer customers complaints");
    add('path-ai-review','./paths/ai-review/',"AI 초안의 근거 확인","Checking a claim in an AI draft","AI가 작성한 보고서를 검토하고 싶습니다 Review reports drafted by AI 보고서 검토 신뢰성 오류 근거 확인 믿어도 검증 승인 hallucination check AI reports trust source verification");
    add('ndc-2030','./ndc-2030/',
      '대한민국 2030년 국가 온실가스 감축목표(NDC)와 이산화탄소 배출량 분석',
      'Korea’s 2030 NDC and carbon dioxide emissions',
      '2030 NDC 국가온실가스감축목표 온실가스 배출량 탄소중립 탄소 배출 감축률 기후행동 CO2 CO2eq CO₂eq greenhouse gas emissions climate action nationally determined contribution',
      'ISO 14001 ISO/UNDP 53001 SDG 13 40% 436.6 기후변화 환경성과');
    add('path-energy','./paths/energy/',"전력 사용량이 줄어든 달","Lower energy use","환경 개선 효과를 확인하고 싶습니다 Evaluate environmental performance 에너지 절감 효과 생산량 전력 소비량 energy savings electricity use per unit");
    add('path-near-miss','./paths/near-miss/',"다시 보고된 아차사고","A recurring near miss","현장의 안전 개선을 확인하고 싶습니다 Check workplace safety improvements 아차사고 재발 안전 조치 효과 현장 위험 recurring near misses safety follow up");
    add('path-continuity','./paths/continuity/',"서버 복구와 업무 재개","When service actually resumes","업무 중단에 대비하고 싶습니다 Prepare for business disruption ISO 22301:2019 BIA MTPD RTO RPO 업무영향분석 사업영향분석 최대허용중단기간 목표복구시간 목표복구시점 복구목표시간 복구목표시점 업무연속성 재난대응 복구 가이드 인포그래픽 모의훈련 business impact analysis maximum tolerable period of disruption recovery time objective recovery point objective disaster recovery guide 업무 재개 기준 장애 서비스 중단 복구 service recovery criteria");
    add('path-access-review','./paths/access-review/',"부서 이동 후 남은 권한","Access after a transfer","정보 접근권한을 점검하고 싶습니다 Review information access 인사이동 후 접근권한 회수 이전 부서 퇴사자 계정 revoke staff permissions access after transfer");
    add('path-privacy','./paths/privacy/',"신청서에 남은 필수 항목","A reused sign-up form","개인정보 수집 항목을 검토하고 싶습니다 Review personal data collection 개인정보 수집 최소화 신청서 필수항목 수집 목적 collect less personal data data minimisation form fields");
    add('path-impact','./paths/impact/',"교육 횟수와 현장 변화","Training and workplace outcomes","지속가능발전 목표의 성과를 보고 싶습니다 Assess progress on sustainability goals 지속가능발전 성과 측정 SDGs 실적 교육 효과 sustainability outcomes training effectiveness");
    add('safety-2027','./iso-auditor-training/safety-2027/', '2027년 ISO 교육안', '2027 ISO Training Plan', '2027 ISO 교육안 2027년 교육계획 인증심사원 자격과정 공통과정 전문과정 6개 분야 안전교육 강사 auditor courses training programme', '공통 전문 core specialist');
    add('safety-core','./iso-auditor-training/safety-2027/#core',
      '2027년 ISO 19011 공통과정 · 교육시간과 평가', '2027 ISO 19011 core course · Hours and assessment',
      '교육 시간 수업시간 교육기간 공통 과정 온라인 10시간 대면 6시간 총 16시간 사전학습 강의 필기시험 모의심사 결과 평가',
      version(19011)+' 10 hours online 6 hours in person 16 hours course duration written exam mock audit');
    add('safety-tasks','./iso-auditor-training/safety-2027/#fees', '2027년 과정별 모의심사 실습', '2027 mock audits by course', '예상 교육비 계산기 수강료 가격 비용 실습 결과물 교안 영향평가서 재난안전 교안 fees calculator tuition cost price safety lesson', '2027 ISO '+priced);
    add('safety-case','./iso-auditor-training/safety-2027/#case', 'ISO 19011 모의심사 · 전산 승인과 서면 승인', 'ISO 19011 mock audit · Shipment approvals', '전산 승인 기록 부품 제조사 출하대장 모의심사 사례 종이 승인 dispatch approval evidence audit case');
    add('military-pdca','./military-pdca/','장교·부사관의 PDCA 관리능력 함양','PDCA for military officers and NCOs',
      '현역 군인 군 간부 군인교육 장교 및 부사관 부대 교육관리 ISO 교육 필요성 관리능력 함양 지휘관 인수인계 사후검토 출석부 이수대장 non-commissioned officers noncommissioned officer NCO active duty service members',
      '교육훈련 보충교육 점검표 시정조치 재발 방지 ISO 9001 ISO 19011 training records handover after action review');
    const archive = en ? '../newsletter/' : './newsletter/';
    issues.forEach(({slug,ko,en:title,terms},i) => {
      add('newsletter-'+slug, archive+slug+'/', 'KCLI 뉴스레터 '+ko, 'KCLI Newsletter '+title+' (Korean)',
        slug+' '+terms+(i === 0 ? ' 최신호 이번 호 주간 뉴스레터 latest issue weekly newsletter' : ''));
    });
    add('newsletter-archive', archive, '뉴스레터 모아보기', 'Newsletter archive (Korean)',
      '전체 호 보기 지난호 지난 호 뉴스레터 목록 아카이브 전체보기 all issues past issues archives');
    if (shorts) {
      add('shorts', '#shorts', 'KCLI 지식 쇼츠', 'KCLI Knowledge Shorts', '쇼츠 지식쇼츠 쇼트 shorts 영상 short videos');
      for (const ep of shorts.episodes) {
        const id = 'short-' + ep.no;
        const alias = ['쇼츠', 'shorts', 'episode', Number(ep.no)+'편', ...ep.concept, ep.caption].join(' ');
        add(id, '?short='+ep.no+'#shorts', '쇼츠 '+ep.no+'편 · '+ep.title[0],
          'Shorts '+ep.no+' · '+ep.title[1], alias, ep.courses.join(' '));
      }
    }
    return docs;
  }
  // Only labels for known destinations affect scores. Never take a URL from a query.
  function labels(html) {
    const refs = new Map();
    for (const [, href, body] of html.matchAll(/<a\b[^>]*?\bhref="([^"]+)"[^>]*>([\s\S]*?)<\/a>/gi)) {
      if (!refs.has(href)) refs.set(href, []);
      refs.get(href).push(body.replace(/<[^>]+>/g, ' '));
    }
    return refs;
  }
  const readingKey = s => s.normalize('NFKC').toLowerCase().replace(/[\s.-]/g, '');
  const numberMatch = (field, word) => field.words.some(term =>
    term.startsWith(word) && !/^\d/.test(term.slice(word.length)));
  // The LMS and the enquiry desk serve multiple standards. Recognise only explicit
  // service requests, so these shared links never displace ordinary course results.
  function serviceFor(query, editions) {
    const intent = query.replaceAll(' ', '');
    if (/^(?:수강신청|교육신청|signup|enrolment|enrollment)$/.test(intent)) return 'fees';
    // General needs open the workplace finder. Explicit enquiries go to the desk.
    // A named role, course number or edition still follows its own search path.
    if (/^(?:iso)?(?:(?:교육|수강)(?:의?필요성|수요|이필요한이유)|(?:training|course)(?:needs?|benefits?))$/.test(intent))
      return 'training-fit';
    if (/^(?:iso)?(?:(?:교육|수강|과정)문의|(?:training|course)(?:enquir|inquir)(?:y|ies))$/.test(intent))
      return 'contact';
    const words = query.split(' ');
    const numbers = words.filter(t => Object.hasOwn(edition, t));
    if (numbers.length !== 1) return;
    const [number] = numbers;
    if (editions.some(pair => pair !== number + edition[number])) return;
    const request = words.filter(t => t !== 'iso' && t !== number && t !== edition[number]).join('');
    const access = /^(?:수강생|학생|공식)?(?:온라인)?(?:강의실|강의영상|동영상강의|동영상|영상시청|강의듣기|로그인|로그인하기|lms)(?:로그인|입장|바로가기|시청)?$/;
    const accessEn = /^(?:student)?(?:online)?(?:lms|login|signin|classroom|videos?|watchvideos?)(?:login|signin|access)?$/;
    if (access.test(request) || accessEn.test(request)) {
      // The stand-alone ISO 19011 classroom page also provides a public preview.
      if (number === '19011' && /^(강의실|classroom)$/.test(request)) return;
      return 'login';
    }
    if (/^(?:교육|수강|과정|강의|개강|course|training)?(?:일정|일자|신청|접수|신청방법|문의|schedule|dates?|enrolment|enrollment|signup|apply)$/.test(request)) return 'fees';
    if (number === '19011' && /^(?:교육시간|수업시간|hours|coursehours|duration)$/.test(request)) return 'safety-core';
    if (/^(?:교육비|수강료|강의료|가격|비용|(?:course|training)?(?:fees?|cost|price|tuition))$/.test(request))
      return estimated.includes(Number(number)) ? 'safety-tasks' : 'fees';
  }
  function rank(docs, raw, w) {
    const name = readingKey(raw.slice(0,80));
    const reading = docs.find(d => d.names?.includes(name));
    if (reading) return [{...reading, score: 1}];
    const query = clean(raw.slice(0,80))
      .replace(/(첫\s*번째|두\s*번째)\s*(ai|인공지능)\s*겨울/g,
        (_,ordinal,topic)=>(ordinal.startsWith('첫')?'1차 ':'2차 ')+topic+' 겨울');
    // Keep explicit editions together when several standards share one result.
    const editions = Array.from(raw.slice(0,80).normalize('NFKC').matchAll(/(\d{4,5})\s*:\s*(\d{4})/g),
      ([, standard, year]) => standard + year);
    if (!query) return [];
    if (shorts && /^(?:kcli )?(?:지식 ?쇼츠|쇼츠|knowledge shorts|shorts)$/.test(query)) {
      return docs.filter(d=>d.id==='shorts').map(d=>({...d,score:1}));
    }
    // An explicit issue number should never resolve to a different issue.
    const issue = /^(?:kcli )?(?:(?:뉴스 ?레터|newsletter|issue) ?)?(20\d{2})(?:년 ?| )(?:제 ?)?(\d{1,2})(?: ?호)?(?: 뉴스 ?레터| newsletter)?$/.exec(query);
    if (issue) {
      const id = 'newsletter-'+issue[1]+'-'+issue[2].padStart(2,'0');
      return docs.filter(d=>d.id===id).map(d=>({...d,score:1}));
    }
    // Resolve the current issue and the archive independently of issue count and weights.
    if (/^(?:kcli )?(?:뉴스 ?레터|newsletter|최신호|이번 호|latest issue)$/.test(query)) {
      return ['newsletter-'+issues[0].slug, 'newsletter-archive'].map(id => docs.find(d=>d.id===id))
        .filter(Boolean).map((d,i)=>({...d,score:2-i}));
    }
    const numbered = /^(?:kcli )?(?:지식 |knowledge )?(?:쇼츠|shorts?|episode|ep) ?(0?[1-9]|[12]\d|30)(?:편)?$/.exec(query);
    if (shorts && numbered) return docs.filter(d=>d.id==='short-'+numbered[1].padStart(2,'0')).map(d=>({...d,score:1}));
    const service = serviceFor(query, editions);
    if (service) return docs.filter(d => d.id === service).map(d => ({...d, score:1}));
    // Drop an introductory question only when an English subject remains.
    const subject = query.replace(/^how (?:to|do i|can i) (?:use|apply|find) (?=[a-z])/, '');
    const tokens = [...new Set(subject.split(' '))].slice(0,10);
    const topics = tokens.filter(t => t === 'rsi' || t === 'agi');
    const phrase = flat(subject);
    const training = tokens.includes('training') && !tokens.some(t=>/^(?:shorts?|episode|쇼츠)$/.test(t));
    const hits = [];
    for (const d of docs) {
      if (d.names) continue;
      if (topics.length && !topics.some(t => d.fields.some(f => f.words.includes(t)))) continue;
      if (editions.some(pair => !d.fields.some(field => field.flat.includes(pair)))) continue;
      let score = 0, matched = 0;
      for (const word of tokens) {
        let best = 0;
        for (let i = 0; i < 3; i++) {
          const f = d.fields[i];
          // Keep numbers distinct, e.g. 6시간 must not match 16시간.
          const has = /^[0-9]/.test(word)
            ? numberMatch(f, word)
            : /^[a-z]{1,3}$/.test(word) ? f.words.includes(word) : f.flat.includes(word);
          if (has) best = Math.max(best, w[i]);
        }
        if (best) matched++;
        score += best;
      }
      if (!matched || matched * 2 < tokens.length) continue;
      // Avoid suggesting a book from a partial word alone (관리 in 관리자).
      if (d.id === 'book-suntzu' && matched < tokens.length &&
          !tokens.some(t => d.fields.some(f => f.words.includes(t)))) continue;
      if (tokens.some(t => /^\d{4,5}$/.test(t) && !d.fields.some(f=>numberMatch(f, t)))) continue;
      score += 8 * matched;
      // Prefer a matching standard over incidental mentions of training in a video.
      if (training && /^c[0-9]+$/.test(d.id) && matched>=2) {
        if (matched===tokens.length) score+=2;
        else if (tokens.includes('auditor') && matched===tokens.length-1 &&
                 tokens.some(t=>t!=='training' && t!=='iso' && d.fields[0].words.includes(t))) score++;
      }
      if (d.fields[0].flat.startsWith(phrase)) score += 2;
      else if (tokens.length > 1 && d.fields[0].flat.includes(phrase)) score++;
      if (d.fields[0].flat === phrase) score += 8;
      // A visitor may paste a menu label verbatim, including a standard's short name.
      if (d.labels?.includes(phrase)) score += 5;
      hits.push({ ...d, score });
    }
    return hits.sort((a,b) => b.score - a.score).slice(0,5);
  }

  // Each resource has one primary parent. Related concepts are symmetric, non-hierarchical links.
  function ontology(en) {
    const roots = [];
    const groups = new Map();
    const root = (ko, english) => roots.push({title:en ? english : ko, children:[]});
    function group(id,ko,english,ids) {
      if (groups.has(id)) throw Error('Duplicate concept '+id);
      const node = {id,title:en ? english : ko,ids:ids.split(' '),related:[]};
      roots.at(-1).children.push(node);
      groups.set(id,node);
    }
    root('ISO 교육과 수강','ISO training');
    group('fit','목적별 과정 선택','Choose a course','training-fit fit-public fit-career fit-auditor courses path-finder');
    group('roles','직무별 활용','Professional roles','iso-jobs iso-agent iso-supervisor iso-safety military-pdca'+(en?'':' agent'));
    group('classroom','강의실·일정·수료','Classroom and schedules','login class certificate fees contact handbooks resources');
    group('workshop','2027 교육과 모의심사','2027 workshops','safety-2027 safety-core safety-tasks safety-case');
    root('ISO 표준과 적용 사례','ISO standards and cases');
    group('guide','표준 조항과 심사 지침','Clauses and guidance','clauses s19011 iso-19011-guide iso-19011-visuals path-evidence');
    group('quality','9001 품질경영','9001 Quality','c9001 s9001 iso-9001-visuals turtle-diagram iso-9001-competence iso-9001-concession iso-9001-performance path-repeat-claims');
    group('environment','14001 환경경영','14001 Environment','c14001 s14001 path-energy ndc-2030');
    group('safety','45001 안전보건','45001 Health and safety','c45001 s45001 case path-near-miss');
    group('continuity','22301 업무연속성','22301 Continuity','c22301 s22301 path-continuity');
    group('security','27001 정보보호','27001 Information security','c27001 s27001 path-access-review');
    group('privacy','27701 개인정보','27701 Privacy','c27701 s27701 path-privacy');
    group('aims','42001 인공지능경영','42001 AI management','c42001 s42001 ai-management path-ai-review');
    group('sdg','53001 지속가능발전','53001 Sustainability','c53001 s53001 esg path-impact');
    root('심사 실무와 자격','Auditing and qualifications');
    group('principles','용어와 원칙','Terms and principles','audit-glossary audit-principles principles-comparison quality-principles');
    group('audit','심사 계획부터 발견사항까지','Planning and evidence','audit-procedure audit-time audit-information audit-sampling audit-findings');
    group('credentials','심사원 등록과 역량','Auditor registration and skills','register codes audit-roles auditor-competence auditor-cpd');
    group('systems','국방품질과 해외인증','Defence quality and certification','dqms overseas-certification');
    root('인공지능과 RSI','Artificial intelligence and RSI');
    group('history','AI 발전 연표 · 튜링 시험부터 피지컬 AI까지','AI history · From the Turing test to physical AI','ai ai-history turing-1950 ai-winter-1 ai-winter-2 agi-1997 physical-ai-2023 agi-2024 physical-ai-2025 agi-2026');
    group('learning','지도·비지도·강화학습','Machine learning','ml-dataset ml-digits ml-clustering rl-taxonomy rl-rsi defense-ai');
    group('models','생성형 AI와 피지컬 AI','Generative and physical AI','attention-paper rag ai-memory physical-ai manufacturing-ai manufacturing-ai-audit');
    group('rsi','재귀적 자기개선(RSI)','Recursive self-improvement','rsi rsi-architecture rsi-controls rsi-approval rsi-audit');
    group('trust','AI 안전성과 거버넌스','AI safety and governance','ai-governance ai-pdca'+(en?'':' stanford-hai'));
    group('research','AI 연구와 교육','AI research and education','research math-proofs agentic-ai-education'+(en?'':' science effort'));
    root('온톨로지와 지식관리','Ontology and knowledge management');
    group('ontology','지식표현과 지식그래프','Knowledge representation','graph open-world'+(en?'':' ontology-basics ontology hanbit-vibration'));
    group('data','조직 지식과 데이터 준비','Organizational knowledge and data','organizational-knowledge ready');
    group('planning','정보화 기획과 투자','IT planning and investment','ai-planning investment');
    root('품질개선과 경영전략','Quality improvement and strategy');
    group('improve','PDCA와 린 6시그마','PDCA and Lean Six Sigma','quality-pdca iso-lean-six-sigma lean-six-sigma-tools');
    group('strategy','경영전략 실습과 환경분석','Strategy exercises and analysis','strategy strategy-service strategy-case strategy-handover swot-analysis pestle-analysis');
    root('트렌드 분석','Trend analysis');
    group('trend-research','2026 연구·기술 동향','2026 research and technology','papers ai-safety-map mgi-2026 glossary-2026');
    group('trend-tech','2027 AI·디지털 전망','2027 AI and digital trends','nia-2027 agi-chronicles trends-2027 keyword-graph-2027');
    group('policy','2027 경제·경영 전망','2027 business and economic outlook','business-outlook-2027 world-ahead-2027 turning-points-2027 economy-2027 growth-2027');
    group('trend-industry','연도별·산업별 변화','Trends over time and across industries','trend-analysis report trend-korea undercurrents g-valley');
    root('인문학 선택 읽기','Optional humanities');
    group('books','사고와 변화','Thinking and change','after-change nietzsche think-like-the-greats classic-library');
    const series = (key,n) => Array.from({length:n},(_,i)=>key+'-'+String(i+1).padStart(2,'0')).join(' ');
    group('sun','손자병법 13편','The Art of War','suntzu book-suntzu '+series('chapter',13));
    group('tactics','병법36계','Thirty-Six Stratagems','stratagems '+series('stratagem',36));
    if (shorts) {
      root('KCLI 지식 쇼츠','KCLI Knowledge Shorts');
      group('short-home','전체 쇼츠 검색','Search all shorts','shorts');
      shorts.groups.forEach(([ko,english,related], i) => {
        const id = 'short-group-'+i;
        group(id,ko,english,shorts.episodes.filter(ep=>ep.group===i).map(ep=>'short-'+ep.no).join(' '));
        groups.get(id).related.push(related);
        groups.get(related).related.push(id);
      });
      groups.get('short-home').related.push('fit');
      groups.get('fit').related.push('short-home');
    }
    root('연구원 소개','About KCLI');
    group('newsletter','뉴스레터','Newsletter',['newsletter-archive', ...issues.map(item=>'newsletter-'+item.slug)].join(' '));
    group('institute','운영방침·목표·실적','Policies, goals and history','policies goals history faq');
    for (const pair of [
      'newsletter audit','newsletter research','newsletter models',
      'fit roles','classroom workshop','guide audit','quality improve','environment sdg','safety workshop',
      'continuity security','security privacy','aims trust','principles guide','credentials roles','systems quality',
      'history research','learning rsi','models ontology','rsi trust','ontology data','planning strategy',
      'trend-research research','trend-research trend-tech','trend-tech policy','trend-industry trend-research','trend-industry policy',
      'policy research','books strategy','sun tactics','institute improve','data planning','audit rsi'
    ]) {
      const [a,b]=pair.split(' ');
      groups.get(a).related.push(b);
      groups.get(b).related.push(a);
    }
    return {roots,groups};
  }

  function browse(en,docs,box,linkFor) {
    const {roots,groups}=ontology(en);
    const byId=new Map(docs.map(d=>[d.id,d]));
    const paths=new Map(), panels=new Map();
    function panel(parent,label,count) {
      const item=document.createElement('details');
      const title=document.createElement('summary');
      title.textContent=label;
      const badge=document.createElement('small');
      badge.textContent=count;
      title.append(badge);
      item.append(title);
      parent.append(item);
      return item;
    }
    const nav=document.createElement('nav');
    nav.id='topic-tree';
    const name=en?'Browse by topic':'주제별 찾아보기';
    nav.setAttribute('aria-label',name);
    const tree=panel(nav,name,docs.length);
    for(const root of roots) {
      const branch=panel(tree,root.title,root.children.reduce((n,g)=>n+g.ids.length,0));
      for(const g of root.children) {
        const leaf=panel(branch,g.title,g.ids.length);
        panels.set(g.id,leaf);
        for(const id of g.ids) {
          paths.set(id,root.title+' › '+g.title);
          if(byId.has(id)) leaf.append(linkFor(byId.get(id)));
        }
        const more=document.createElement('div');
        more.textContent=en?'Related':'관련 주제';
        for(const key of g.related) {
          const button=document.createElement('button');
          button.type='button';
          button.textContent=groups.get(key).title;
          button.onclick=()=>{
            const next=panels.get(key);
            next.parentElement.open=next.open=true;
            next.firstElementChild.focus({preventScroll:true});
            next.firstElementChild.scrollIntoView({block:'center'});
          };
          more.append(button);
        }
        leaf.append(more);
      }
    }
    box.after(nav);
    return paths;
  }
  if (typeof module === 'object' && module.exports) {
    module.exports = { valid, defaults, catalogue, labels, rank, ontology };
    return;
  }
  const readingLayout = document.querySelector('#humanities .humanities-layout');
  if (readingLayout && !document.getElementById('nietzsche') && document.documentElement.lang.startsWith('ko')) {
    readingLayout.insertAdjacentHTML('afterend', `    <div class="container" style="margin-top:28px">
      <article class="featured-book" id="nietzsche" style="grid-template-columns:repeat(auto-fit,minmax(min(100%,300px),1fr));scroll-margin-top:100px">
        <a href="./reading/nietzsche/"><img style="max-width:260px;margin:auto" src="./reading/nietzsche/KCLI_Nietzsche.png" width="1122" height="1402" loading="lazy" alt="니체의 세 가지 변신과 심사 실무 인포그래픽 보기"></a>
        <div><p class="book-byline">인문학 · ISO 인증심사원 연수 자료</p>
        <h3><a href="./reading/nietzsche/">AI 시대, 니체의 위버멘쉬를 위하여</a></h3>
        <p>AI가 전원 이수로 요약한 교육 기록에서 심사원은 무엇을 더 확인해야 할까요? 낙타와 사자, 아이의 비유를 따라 판단의 근거를 다시 살펴봅니다.</p>
        <a class="auditor-inline-link" href="./reading/nietzsche/">인포그래픽과 실습 보기</a></div>
      </article></div>`);
    document.querySelector('[aria-labelledby="humanities-path-title"] .path-links')?.insertAdjacentHTML('beforeend','<a href="./reading/nietzsche/">AI 시대, 니체의 위버멘쉬를 위하여</a>');
  }
  const box = document.getElementById('topic-search');
  if (!box) return;
  const en = document.documentElement.lang.startsWith('en');
  const field = box.querySelector('input');
  const results = box.querySelector('.topic-links');
  const status = box.querySelector('[role="status"]');
  const target = new URL('topic-weights.json', document.currentScript.src);
  const docs = catalogue(en, labels(document.querySelector('main').innerHTML));
  // Short labels keep the first screen compact. Reuse the verified catalogue URLs.
  const shortcuts = document.createElement('nav');
  shortcuts.className = 'topic-shortcuts';
  shortcuts.setAttribute('aria-label', en ? 'Learning shortcuts' : '학습자료 바로가기');
  results.after(shortcuts);
  function linkFor(topic, title = topic.title) {
    const link = document.createElement('a');
    link.href = topic.href;
    if (['fit-career','fit-auditor','fit-public'].includes(topic.id)) {
      link.href = '?topic=' + topic.id.slice(4) + '#iso-fit';
    }
    if (topic.id === 'login') link.target = '_top';
    link.textContent = title;
    return link;
  }
  function quickLinks(emptySearch) {
    const items = emptySearch ? [
      ['military-pdca','군 간부 PDCA','Military PDCA'],
      ['audit-roles','심사 자격 비교','Audit roles'],
      ['iso-lean-six-sigma','린 6시그마','Lean Six Sigma'],
      ['rsi','RSI','RSI']
    ] : [
      ['training-fit','내게 맞는 ISO 교육','Find my course'],
      ['contact','KCLI 교육 상담','Contact KCLI'],
      ['courses','교육과정 비교','Compare courses'],
      ['resources','학습자료','Resources'],
      ['login','수강생 로그인','Student sign-in']
    ];
    shortcuts.replaceChildren();
    for (const [id, ko, english] of items) {
      const topic = docs.find(d => d.id === id);
      if (!topic) continue;
      const link = linkFor(topic, en ? english : ko);
      link.title = topic.title;
      shortcuts.append(link);
    }
    shortcuts.hidden = false;
  }
  // Keep the learning menus and search results on the same destinations.
  const menus = document.querySelectorAll('#learning-hub .path-links, #learning .path-links, #ai-learning-resources .ai-management-links');
  const methods = ['ml-dataset', 'ml-digits', 'ml-clustering', 'rl-taxonomy'].map(id => docs.find(topic => topic.id === id));
  for (const menu of menus) {
    const comparison = menu.querySelector('a[href="./ai-learning/#rl-rsi"]');
    if (!comparison) continue;
    for (const topic of methods) {
      const existing = menu.querySelector('a[href="' + topic.href + '"]');
      const link = existing || linkFor(topic);
      if (topic.id === 'rl-taxonomy') link.textContent = en ? 'Reinforcement learning taxonomy' : '강화학습 기술 분류도';
      link.className = comparison.className;
      comparison.before(link);
    }
  }
  for (const id of ['science', 'math-proofs']) {
    const topic = docs.find(doc => doc.id === id);
    if (!topic) continue;
    for (const menu of menus) {
      const briefs = menu.querySelector('a[href="./ai-learning/#ai-research"]');
      if (!briefs || menu.querySelector('a[href="' + topic.href + '"]')) continue;
      const link = document.createElement('a');
      link.href = topic.href;
    if (['fit-career','fit-auditor','fit-public'].includes(topic.id)) {
      link.href = '?topic=' + topic.id.slice(4) + '#iso-fit';
    }
      if (id === 'math-proofs' && en) link.hreflang = 'ko';
      link.className = briefs.className;
      link.textContent = topic.title;
      briefs.after(link);
    }
  }
  const changeGuide = docs.find(topic => topic.id === 'after-change');
  if (changeGuide) {
    const guideLink = document.createElement('a');
    guideLink.href = changeGuide.href;
    guideLink.textContent = changeGuide.title;
    const humanities = document.querySelector(en
      ? '#learning .path-links a[href="./reading/#humanities"]'
      : '#learning-hub .path-links a[href="#humanities"]')?.parentElement;
    const existingGuide = 'a[href="' + changeGuide.href + '"]';
    if (humanities && !humanities.querySelector(existingGuide)) humanities.append(guideLink);

    // The English humanities section is a separate reading page.
    const readingCopy = document.querySelector('#humanities .reading-copy');
    const firstQuestion = readingCopy?.querySelector('.reading-question');
    if (!en && firstQuestion && !readingCopy.querySelector(existingGuide)) {
      const discussion = document.createElement('div');
      discussion.className = 'reading-question';
      const heading = document.createElement('h3');
      heading.textContent = 'AI가 보고서 초안을 쓰면 내 역할은 어떻게 달라질까요?';
      const readingLink = guideLink.cloneNode(true);
      readingLink.className = 'auditor-inline-link';
      readingLink.textContent = '『애프터 체인지』 · 변화에 대처하는 7가지 방법과 심사 사례 읽기';
      discussion.append(heading, readingLink);
      firstQuestion.after(discussion);
    }
  }
  const paths=browse(en,docs,box,linkFor);
  let weights = defaults;
  function hide() {
    results.hidden = true;
    results.replaceChildren();
    status.textContent = '';
    quickLinks(true);
  }
  function show() {
    if (!field.value.trim()) { hide(); return; }
    const hits = rank(docs, field.value, weights);
    results.replaceChildren();
    shortcuts.hidden = true;
    for (const hit of hits) {
      const link=linkFor(hit);
      const label=document.createElement('div');
      const path=document.createElement('small');
      path.textContent=paths.get(hit.id);
      label.append(path,hit.title);
      link.replaceChildren(label);
      results.append(link);
    }
    if (!hits.length) {
      const tip = document.createElement('span');
      tip.textContent = en ? 'No results. Try a standard number or a shorter term.' : '검색 결과가 없습니다. 규격 번호나 짧은 주제어를 입력해 주세요.';
      results.append(tip);
      quickLinks(false);
    }
    status.textContent = hits.length ? (en ? 'Results shown: '+hits.length : '검색 결과 '+hits.length+'건 표시') : results.textContent;
    results.hidden = false;
  }
  function search() {
    if (!field.value.trim()) { field.focus(); return; }
    show();
    const first = results.querySelector('a');
    if (first) first.focus();
    else field.focus();
  }
  show();
  box.hidden = false;
  field.addEventListener('input', show);
  field.addEventListener('focus', show);
  box.querySelector('button').addEventListener('click', search);
  box.addEventListener('keydown', e => {
    if (e.isComposing || e.keyCode === 229) return;
    if (e.key === 'Escape' && !results.hidden) { e.preventDefault(); field.focus(); hide(); }
    if (e.key === 'Enter' && e.target === field) { e.preventDefault(); search(); }
    if (e.key !== 'ArrowDown' && e.key !== 'ArrowUp') return;
    if (e.target === field && results.hidden) show();
    const links = Array.from((shortcuts.hidden ? results : shortcuts).querySelectorAll('a'));
    if (!links.length) return;
    e.preventDefault();
    const i = links.indexOf(e.target);
    const next = e.key === 'ArrowDown' ? Math.min(i+1, links.length-1) : i-1;
    (links[next] || field).focus();
  });
  // A missing or damaged configuration leaves the working built-in search in place.
  fetch(target, { cache:'no-cache', credentials:'omit', referrerPolicy:'no-referrer' })
    .then(r => r.ok ? r.json() : null).then(cfg => {
      if (cfg?.schema === 1 && valid(cfg.weights)) {
        weights = cfg.weights;
        if (!results.hidden && document.activeElement === field) show();
      }
    }).catch(() => {});
})();
