/* ===== 기가콩 공방에서 공장까지 : 게임 데이터 ===== */
const GAME_NAME = '기가콩 공방에서 공장까지';
const VERSION = '1.2.0';

/* 캐릭터 (img/*.png 도트) */
const CH = {
  kong:{n:'기가콩',img:'kong_01_idle'}, kong_joy:{n:'기가콩',img:'kong_02_joy'}, kong_shock:{n:'기가콩',img:'kong_10_shock'},
  kong_think:{n:'기가콩',img:'kong_11_think'}, kong_fix:{n:'기가콩',img:'kong_07_fix'}, kong_thumb:{n:'기가콩',img:'kong_09_thumb'},
  grandma:{n:'할머니 원숭이',img:'grandma'}, owl:{n:'부엉이 선생님',img:'owl_teacher'}, fox:{n:'여우 판매자',img:'fox_seller'},
  raccoon:{n:'너구리 중개인',img:'raccoon_agent'}, hedgehog:{n:'고슴도치 가게 주인',img:'hedgehog_shop'},
  turtle:{n:'거북이 상담사',img:'turtle_counselor'}, dog:{n:'강아지 이웃',img:'dog_neighbor'},
  toto:{n:'토토',img:'toto'}, gomgom:{n:'곰곰',img:'gomgom'}, nyang:{n:'냥냥',img:'nyangnyang'},
  mom:{n:'엄마 원숭이',img:'mom'}, dad:{n:'아빠 원숭이',img:'dad'},
  kong_phone:{n:'기가콩',img:'kong_phone'}, kong_diary:{n:'기가콩',img:'kong_diary'},
  grandma_phone:{n:'할머니 원숭이',img:'grandma'}, grandma_smile:{n:'할머니 원숭이',img:'grandma_smile'},
  raccoon_sly:{n:'너구리 중개인',img:'raccoon_sly'}, gomgom_sad:{n:'곰곰',img:'gomgom_sad'}, gomgom_happy:{n:'곰곰',img:'gomgom_happy'},
  fox_wink:{n:'여우 판매자',img:'fox_wink'}, toto_happy:{n:'토토',img:'toto_happy'}, toto_worry:{n:'토토',img:'toto_worry'}, nyang_happy:{n:'냥냥',img:'nyang_happy'}, nyang_worry:{n:'냥냥',img:'nyang_worry'}
};

/* 공방 수치 */
const STATS = [
  {k:'q',n:'품질',i:'🔧'},{k:'p',n:'생산성',i:'⏱️'},{k:'s',n:'안전',i:'⛑️'},
  {k:'e',n:'환경',i:'🌿'},{k:'t',n:'마을 신뢰',i:'🤝'}
];
const START = {q:50,p:35,s:50,e:60,t:50,m:300};

/* 기계화 단계 */
const MECH = [
  {n:'수공업',d:'손 공구(톱·끌·망치)로 하나씩 정성껏'},
  {n:'기계화',d:'전동 톱·드릴·선반으로 빠르게'},
  {n:'자동화·대량 생산',d:'분업·컨베이어·사출 성형기로 같은 물건을 많이'},
  {n:'스마트 공장',d:'센서·데이터·로봇 팔로 불량을 자동으로 찾고, 3D 프린터로 맞춤 생산'}
];

/* ===== 재료 =====
 성질 1~5: str 튼튼함, wat 물·녹에 강함, lit 가벼움, heat 열에 강함, rec 재활용 쉬움, safe 아이에게 안전(깨짐·가시 없음)
 cost 하나당 재료비(🪙), beauty 무늬·느낌, brittle 충격에 깨짐, kind: thermo(열가소성) / set(열경화성) */
const CATS = [
  {k:'wood',n:'목재',i:'🪵'},{k:'metal',n:'금속',i:'⚙️'},{k:'plastic',n:'플라스틱',i:'🧴'},{k:'etc',n:'세라믹·친환경',i:'🏺'}
];
const MATS = [
  {id:'solid',cat:'wood',n:'원목',str:4,wat:2,lit:2,heat:2,rec:4,safe:4,cost:9,beauty:5,
   d:'통나무를 그대로 켠 나무. 무늬가 예쁘고 튼튼하지만, 습도(공기 중 물기)에 따라 휘거나 갈라지고 비싸요.',
   lab:{water:'하룻밤 담갔더니 부풀고 결을 따라 금이 갔어요.',drop:'쿵! 끄떡없어요. 모서리만 살짝 눌렸어요.',heat:'뜨거운 냄비를 오래 두니 그을렸어요. 불에 타요.',bend:'잘 안 휘어요. 세게 누르면 결 방향으로 쪼개져요.',melt:'녹지 않아요. 대신 잘라서 다시 쓰거나 땔감·톱밥으로 써요.',weigh:'손바닥만 한 조각: 꽤 묵직해요.'}},
  {id:'ply',cat:'wood',n:'합판',str:3,wat:2,lit:3,heat:2,rec:3,safe:4,cost:5,beauty:2,wide:true,
   d:'얇은 나무판을 결 방향이 엇갈리게 겹쳐 붙인 판. 잘 안 휘고 넓은 판을 만들 수 있어요.',
   lab:{water:'겉은 버티지만 오래 두니 판 사이가 벌어졌어요.',drop:'튼튼해요. 넓은 판인데도 휘지 않아요.',heat:'그을리고 타요.',bend:'결이 엇갈려 있어서 어느 방향으로도 잘 안 휘어요.',melt:'녹지 않아요. 접착제 때문에 재활용이 원목보다 조금 어려워요.',weigh:'같은 크기 원목보다 조금 가벼워요.'}},
  {id:'glulam',cat:'wood',n:'집성재',str:5,wat:2,lit:2,heat:2,rec:3,safe:4,cost:7,beauty:3,big:true,
   d:'작은 나무 조각들을 결을 맞춰 붙여 크게 만든 나무. 크고 튼튼하며 변형(휘거나 뒤틀림)이 적어요.',
   lab:{water:'물에는 원목처럼 약해요. 칠(도장)이 필요해요.',drop:'아주 튼튼해요. 큰 기둥도 만들 수 있어요.',heat:'타요.',bend:'원목보다 덜 뒤틀려요.',melt:'녹지 않아요.',weigh:'묵직해요.'}},
  {id:'mdf',cat:'wood',n:'MDF·파티클보드',str:2,wat:1,lit:2,heat:2,rec:2,safe:3,cost:2,beauty:1,screwWeak:true,
   d:'나무 부스러기·섬유를 접착제로 눌러 굳힌 판. 싸고 표면이 매끈하지만 물에 약하고 나사가 잘 안 박혀요.',
   lab:{water:'금방 퉁퉁 불어서 부서졌어요!',drop:'모서리가 부스러졌어요.',heat:'타요.',bend:'뚝 부러져요.',melt:'녹지 않아요. 접착제가 섞여 재활용이 어려워요.',weigh:'의외로 묵직해요.'}},
  {id:'iron',cat:'metal',n:'순철',str:2,wat:1,lit:1,heat:4,rec:5,safe:3,cost:4,beauty:2,soft:true,
   d:'거의 철로만 된 금속. 무르고 잘 늘어나요(연성). 녹이 잘 슬어서 튼튼해야 하는 부품에는 맞지 않아요.',
   lab:{water:'이틀 만에 빨간 녹이 슬었어요.',drop:'찌그러졌지만 깨지진 않아요.',heat:'아주 뜨거워도 버텨요.',bend:'쉽게 휘어요. 무른 금속이에요.',melt:'녹여서 다시 쓸 수 있어요.',weigh:'아주 무거워요.'}},
  {id:'steel',cat:'metal',n:'강철(탄소강)',str:5,wat:2,lit:1,heat:5,rec:5,safe:3,cost:5,beauty:2,
   d:'철에 탄소를 조금 넣어 단단하고 강하게 만든 금속. 바퀴 축·스프링에 좋지만 녹이 슬어 칠이 필요해요.',
   lab:{water:'며칠 지나니 녹이 슬기 시작했어요. 칠하면 막을 수 있어요.',drop:'끄떡없어요!',heat:'아주 뜨거워도 버텨요.',bend:'세게 눌러도 잘 안 휘고, 놓으면 돌아오려 해요(탄성).',melt:'녹여서 다시 쓸 수 있어요.',weigh:'아주 무거워요.'}},
  {id:'cast',cat:'metal',n:'주철',str:3,wat:2,lit:1,heat:5,rec:4,safe:2,cost:3,beauty:2,brittle:true,
   d:'탄소가 많이 든 철. 녹여서 틀에 붓는 주조(쇳물 붓기)에 좋고 단단하지만, 충격을 받으면 깨져요.',
   lab:{water:'녹이 슬어요.',drop:'쨍! 바닥에 떨어뜨렸더니 두 조각으로 깨졌어요.',heat:'열에 아주 강해요. 무쇠 솥이 주철이에요.',bend:'휘지 않고 갑자기 부러져요(취성).',melt:'녹여서 다시 부을 수 있어요.',weigh:'아주 무거워요.'}},
  {id:'stain',cat:'metal',n:'스테인리스강',str:5,wat:5,lit:1,heat:5,rec:5,safe:4,cost:9,beauty:3,
   d:'철에 크롬(니켈)을 넣어 녹이 잘 슬지 않게 한 강철. 튼튼하고 녹에 강하지만 비싸요.',
   lab:{water:'일주일을 담가도 반짝반짝해요.',drop:'끄떡없어요.',heat:'열에 강해요.',bend:'잘 안 휘어요.',melt:'녹여서 다시 쓸 수 있어요.',weigh:'무거워요.'}},
  {id:'alu',cat:'metal',n:'알루미늄',str:3,wat:4,lit:5,heat:4,rec:5,safe:4,cost:5,beauty:3,
   d:'가볍고 녹에 강하며 재활용이 아주 잘 되는 금속. 강철보다는 약해요.',
   lab:{water:'녹이 거의 안 슬어요.',drop:'살짝 찌그러졌어요.',heat:'열을 잘 전해요(뜨거워져요).',bend:'강철보다 쉽게 휘어요.',melt:'녹여서 다시 쓰기 쉬워요. 캔이 다시 캔이 돼요.',weigh:'금속인데 아주 가벼워요!'}},
  {id:'abs',cat:'plastic',kind:'thermo',n:'ABS (열가소성)',str:3,wat:5,lit:4,heat:2,rec:4,safe:5,cost:2,beauty:3,
   d:'단단하고 색이 예쁜 열가소성 플라스틱(열을 가하면 다시 말랑해짐). 블록 장난감에 많이 쓰고 사출 성형으로 대량 생산해요.',
   lab:{water:'물에 끄떡없어요.',drop:'통! 튕기고 멀쩡해요.',heat:'뜨거운 냄비에 닿았더니 말랑해지며 모양이 일그러졌어요.',bend:'조금 휘다가 돌아와요.',melt:'녹여서 다시 모양을 만들 수 있어요(재활용 가능).',weigh:'가벼워요.'}},
  {id:'pp',cat:'plastic',kind:'thermo',n:'PP (열가소성)',str:2,wat:5,lit:5,heat:3,rec:4,safe:5,cost:1,beauty:2,
   d:'가볍고 물에 강하며 잘 휘는 열가소성 플라스틱. 물병·컵·물놀이 장난감에 많이 써요.',
   lab:{water:'물에 둥둥 떠요. 물에 아주 강해요.',drop:'튕겨요. 멀쩡해요.',heat:'끓는 물 정도는 버티지만 불에 닿으면 녹아요.',bend:'잘 휘고 잘 안 부러져요.',melt:'녹여서 다시 쓸 수 있어요.',weigh:'아주 가벼워요.'}},
  {id:'melamine',cat:'plastic',kind:'set',n:'멜라민·페놀 수지 (열경화성)',str:4,wat:4,lit:3,heat:5,rec:1,safe:4,cost:4,beauty:2,
   d:'한 번 열로 굳으면 다시 녹지 않는 열경화성 플라스틱. 열과 전기에 강해 냄비 손잡이·전기 부품에 써요. 재활용은 어려워요.',
   lab:{water:'물에 강해요.',drop:'단단해요. 세게 떨어뜨리면 금이 가요.',heat:'뜨거운 냄비에 닿아도 그대로예요!',bend:'휘지 않고 단단해요.',melt:'다시 녹지 않아요. 남은 조각은 재활용이 어려워요.',weigh:'보통이에요.'}},
  {id:'ceramic',cat:'etc',n:'세라믹(도자기)',str:3,wat:5,lit:1,heat:5,rec:2,safe:2,cost:4,beauty:4,brittle:true,
   d:'흙을 빚어 가마에 구운 재료. 단단하고 열·물에 강하지만 떨어뜨리면 깨지기 쉬워요.',
   lab:{water:'물에 강해요.',drop:'쨍그랑! 깨졌어요.',heat:'아주 뜨거워도 버텨요.',bend:'휘지 않고 부러져요.',melt:'녹지 않아요. 부순 가루를 다시 쓰기도 해요.',weigh:'무거워요.'}},
  {id:'recyc',cat:'etc',kind:'thermo',n:'재활용 플라스틱',str:2,wat:5,lit:4,heat:2,rec:5,safe:4,cost:3,beauty:2,eco:true,
   d:'버려진 열가소성 플라스틱을 녹여 다시 만든 재료. 환경 부담이 적지만 색이 고르지 않고 조금 약해요.',
   lab:{water:'물에 강해요.',drop:'멀쩡해요.',heat:'열에 약해요.',bend:'조금 약하게 휘어요.',melt:'또 녹여서 다시 쓸 수 있어요.',weigh:'가벼워요.'}},
  {id:'bio',cat:'etc',kind:'thermo',n:'바이오 플라스틱(PLA)',str:2,wat:3,lit:4,heat:1,rec:4,safe:5,cost:4,beauty:3,eco:true,
   d:'옥수수 같은 식물에서 얻은 플라스틱. 환경 부담이 적고 3D 프린터에 많이 쓰지만, 조금 비싸고 열에 약해요.',
   lab:{water:'잠깐은 괜찮지만 오래 두면 약해져요.',drop:'괜찮아요.',heat:'따뜻한 차 정도에도 말랑해져요.',bend:'뚝 부러질 수 있어요.',melt:'녹여 다시 쓰거나, 특별한 시설에서 썩게(퇴비화) 할 수 있어요.',weigh:'가벼워요.'}}
];
const MAT = Object.fromEntries(MATS.map(m=>[m.id,m]));

const LABS = [
  {k:'water',n:'물에 담그기',i:'💧'},{k:'drop',n:'떨어뜨리기',i:'🔨'},{k:'heat',n:'뜨거운 냄비 대기',i:'🔥'},
  {k:'bend',n:'구부리기',i:'💪'},{k:'melt',n:'녹여 보기',i:'♻️'},{k:'weigh',n:'무게 재기',i:'⚖️'}
];

/* ===== 가공 방법 ===== fit: 재료별 어울림 0(맞지 않음) 1(되긴 함) 2(알맞음), mech: 필요한 기계화 단계 */
const PROCS = [
  {id:'hand',cap:8,n:'톱질·끌·대패 (손 공구)',i:'🪚',mech:0,fit:{wood:2,plastic:1,metal:0,etc:0},d:'나무를 자르고 깎는 손 공구. 느리지만 정성껏.'},
  {id:'file',cap:5,n:'쇠톱·줄질 (손 공구)',i:'🗡️',mech:0,fit:{metal:1,wood:0,plastic:1,etc:0},d:'금속을 손으로 자르고 갈아요. 아주 느려요.'},
  {id:'castp',cap:12,n:'주조 (녹여 틀에 붓기)',i:'🫕',mech:0,fit:{cast:2,alu:2,iron:1,steel:1,stain:1},d:'금속을 녹여 틀(주형)에 부어 굳혀요.'},
  {id:'mold',cap:15,n:'틀에 넣고 열·압력으로 굳히기',i:'🧇',mech:0,fit:{melamine:2,abs:1,pp:1,recyc:1,bio:1},d:'압축 성형. 열경화성 수지는 이렇게 한 번에 굳혀요.'},
  {id:'thermo',cap:10,n:'열풍기로 데워 구부리기',i:'🔥',mech:0,fit:{abs:1,pp:1,recyc:1,bio:1},d:'열가소성 판을 데워 말랑할 때 구부려요(열성형).'},
  {id:'kiln',cap:8,n:'빚어서 가마에 굽기',i:'🏺',mech:0,fit:{ceramic:2},d:'흙을 빚고 높은 온도에서 구워 단단하게.'},
  {id:'power',cap:35,n:'전동 톱·전동 드릴',i:'🔌',mech:1,fit:{wood:2,plastic:1,metal:0,etc:0},d:'모터로 빠르게 자르고 구멍을 뚫어요. 보안경·장갑 필수!'},
  {id:'lathe',cap:30,n:'선반으로 깎기',i:'🌀',mech:1,fit:{steel:2,stain:2,alu:2,iron:1,solid:2,glulam:1},d:'재료를 돌리면서 날로 깎아 둥근 축·팽이를 정밀하게.'},
  {id:'press',cap:150,n:'프레스로 찍어 내기',i:'⬇️',mech:2,fit:{steel:2,stain:2,alu:2,iron:2},d:'금속판을 틀로 꾹 눌러 같은 모양을 빠르게 많이.'},
  {id:'inject',cap:150,n:'사출 성형기',i:'🏭',mech:2,fit:{abs:2,pp:2,recyc:2,bio:1},d:'녹인 열가소성 플라스틱을 틀에 쏘아 넣어 같은 모양을 대량으로.'},
  {id:'cnc',cap:60,n:'CNC 자동 가공기',i:'🤖',mech:3,fit:{wood:2,metal:2},d:'컴퓨터 설계대로 기계가 자동으로 깎아요.'},
  {id:'print3d',cap:25,n:'3D 프린터',i:'🖨️',mech:3,needPrinter:true,fit:{bio:2,abs:2,recyc:1},d:'얇은 층을 한 겹씩 쌓아 맞춤 모양을 만들어요.'}
];
function procFit(p,m){ if(p.fit[m.id]!=null) return p.fit[m.id]; if(p.fit[m.cat]!=null) return p.fit[m.cat]; return 0; }

/* ===== 붙이기(조립) ===== */
const JOINS = [
  {id:'nail',n:'못 박기',i:'🔨',fit:{wood:2,mdf:1}},
  {id:'screw',n:'나사 조이기',i:'🪛',fit:{wood:2,metal:1,plastic:1,mdf:0}},
  {id:'glue',n:'접착제',i:'🧴',fit:{wood:1,plastic:1,ceramic:2,etc:1,metal:0}},
  {id:'joint',n:'끼워 맞춤 (짜맞춤·스냅핏)',i:'🧩',fit:{wood:2,plastic:2,etc:1,metal:0}},
  {id:'bolt',n:'볼트·너트',i:'🔩',fit:{metal:2,wood:1,plastic:1}},
  {id:'weld',n:'용접 (녹여 붙이기)',i:'⚡',fit:{steel:2,stain:2,iron:2,alu:1,cast:0,abs:1,pp:1,recyc:1}},
  {id:'one',n:'한 덩어리로 만들기 (붙이지 않음)',i:'🟢',fit:{ceramic:2,melamine:2,cast:2,plastic:1}}
];
function joinFit(j,m){ if(j.fit[m.id]!=null) return j.fit[m.id]; if(j.fit[m.cat]!=null) return j.fit[m.cat]; return 1; }
const JOIN_WHY = {
  'screw:mdf':'MDF는 부스러기를 눌러 만든 판이라 나사가 잘 안 박히고 쉽게 빠져요.',
  'nail:metal':'금속에는 못이 들어가지 않아요.',
  'weld:cast':'주철은 탄소가 많아 용접하면 금이 가기 쉬워요.',
  'weld:melamine':'열경화성 수지는 녹지 않아 용접(녹여 붙이기)할 수 없어요.',
  'weld:wood':'나무는 녹지 않고 타 버려요!',
  'glue:metal':'무거운 금속 부품은 접착제만으로는 떨어지기 쉬워요.'
};

/* ===== 주문 =====
 need: 조건 성질들, qty: 개수, price: 하나 값(🪙), toy: 품질 검사 그림 종류 */
const ORDERS = {
 1:[
  {id:'rattle',who:'hedgehog',n:'아기 딸랑이',toy:'rattle',need:['lit','safe'],qty:5,price:30,
   say:'축제 날 아기 손님들께 드릴 딸랑이 5개 부탁해요. 아기가 입에 넣고 떨어뜨려도 괜찮게요!'},
  {id:'top',who:'mom',n:'할아버지께 드릴 팽이',toy:'top',need:['str','beauty'],qty:5,price:35,
   say:'축제 날 마을 어르신들께 드릴 팽이 5개요. 오래오래 쓰시게 튼튼하고 무늬도 예뻤으면 좋겠어.'}
 ],
 2:[
  {id:'duck',who:'dog',n:'욕조 오리 배',toy:'duck',need:['wat','lit'],qty:6,price:25,
   say:'축제 물놀이 체험장에 띄울 오리 배 6개요. 물에 계속 떠 있어야 해요, 멍!'},
  {id:'booth',who:'dad',n:'안내 부스 지붕판',toy:'house',need:['wide','str'],qty:4,price:40,
   say:'축제 안내 부스 지붕이랑 벽판 4장이 필요해. 넓은 판인데 휘면 안 된다!'}
 ],
 3:[
  {id:'axle',who:'toto',n:'퍼레이드 자전거 바퀴 축',toy:'axle',need:['str'],qty:30,price:8,
   say:'축제 자전거 퍼레이드에 쓸 바퀴 축 30개! 아이들이 타도 휘지 않게 튼튼하게 부탁해!'},
  {id:'chair',who:'gomgom',n:'관람석 놀이 의자',toy:'chair',need:['str','big'],qty:20,price:12,
   say:'축제 공연 관람석에 놓을 큰 놀이 의자 20개야. 어른이 앉아도 튼튼하게!'}
 ],
 4:[
  {id:'block',who:'hedgehog',n:'축제 기념 블록',toy:'block',need:['cheap','safe','lit'],qty:100,price:3,
   say:'축제 기념품 블록 100개요! 값은 싸게, 아이들 손에 안전하게. 이틀 안에 꼭이요!'},
  {id:'cup',who:'nyang',n:'축제 물병·컵',toy:'cup',need:['wat','lit','cheap'],qty:100,price:3,
   say:'축제 물 나눔 부스 컵 100개! 가볍고 물에 강하게, 냥!'}
 ],
 5:[
  {id:'pot',who:'mom',n:'먹거리 부스 냄비 손잡이',toy:'pot',need:['heat','safe'],qty:40,price:8,
   say:'축제 먹거리 부스 냄비 손잡이 40개가 필요해. 뜨거운 불 앞에서 계속 쓸 거야.'},
  {id:'wind',who:'dog',n:'야외 바람개비',toy:'pinwheel',need:['outdoor','lit'],qty:40,price:8,
   say:'축제 길가에 꽂을 바람개비 40개요. 비 오고 햇빛 쨍쨍해도 버텨야 해요!'}
 ],
 6:[
  {id:'pot2',who:'turtle',n:'재활용 화분',toy:'planter',need:['eco','wat'],qty:40,price:6,
   say:'축제 \'초록 장터\'에서 팔 화분 40개를 부탁해요. 버려지는 재료를 살리면 더 좋겠어요.'},
  {id:'sand',who:'dad',n:'모래놀이 세트',toy:'bucket',need:['outdoor','eco','safe'],qty:40,price:6,
   say:'축제 모래놀이터에 둘 삽·양동이 40세트! 친환경이면 더 좋겠다.'}
 ],
 7:[
  {id:'fest',who:'hedgehog',n:'축제 기념품 + 맞춤 선물',toy:'gift',need:['safe','lit'],qty:100,price:3,custom:true,
   say:'드디어 축제 날! 기념품 100개, 그리고 어르신들 손에 꼭 맞는 맞춤 컵 손잡이도 부탁해요.'}
 ]
};
const NEED_NAME = {str:'튼튼하게',wat:'물에 강하게',lit:'가볍게',heat:'열에 강하게',safe:'아이에게 안전하게',beauty:'무늬·느낌 예쁘게',
  wide:'넓은 판, 안 휘게',big:'크고 튼튼하게',cheap:'싸게',outdoor:'비·햇빛에 강하게',eco:'친환경으로'};

/* 조건 점수(0~5) */
function needScore(k,m){
  switch(k){
    case 'str': return m.brittle? Math.min(m.str,2) : (m.soft? 1 : m.str);
    case 'wat': return m.wat;
    case 'lit': return m.lit;
    case 'heat': return m.heat;
    case 'safe': return m.brittle? 1 : m.safe;
    case 'beauty': return m.beauty;
    case 'wide': return m.wide? 5 : (m.id==='mdf'?3:(m.cat==='wood'?2:(m.id==='abs'||m.id==='pp'?2:2)));
    case 'big': return m.big? 5 : (m.cat==='wood'? 2 : (m.cat==='metal'? 3 : 2));
    case 'cheap': return Math.max(1, 6-Math.ceil(m.cost/2));
    case 'outdoor': return Math.min(m.wat, m.id==='bio'?2:5);
    case 'eco': return m.eco? 5 : (m.rec>=5? 4 : m.rec);
  }
  return 3;
}
/* 재료가 조건에 안 맞을 때 생기는 '실제 같은' 문제 (다음 날 아침 소식) */
function materialTrouble(order,m){
  const n = order.need, out=[];
  if((n.includes('wat')||n.includes('outdoor')) && m.wat<=2){
    if(m.cat==='wood') out.push({t:`${order.n}이(가) 물을 먹고 퉁퉁 불어 결을 따라 갈라졌어요!`,why:`${m.n}은(는) 물을 빨아들이는 목재라 물에 약해요. 물에 닿는 물건은 플라스틱(PP·ABS)이나 스테인리스강처럼 물에 강한 재료가 알맞아요.`});
    else out.push({rust:true,t:`${order.n}에 빨간 녹이 슬었어요!`,why:`${m.n}은(는) 철이 많아 물과 공기를 만나면 녹이 슬어요. 크롬을 넣은 스테인리스강이나 녹에 강한 알루미늄, 또는 칠(도장)이 필요해요.`});
  }
  if(m.brittle && (n.includes('safe')||n.includes('str'))) out.push({t:`아이가 ${order.n}을(를) 떨어뜨렸는데 쨍그랑 깨졌어요!`,why:`${m.n}은(는) 단단하지만 충격에 깨지는 성질(취성)이 있어요. 떨어뜨릴 수 있는 물건에는 맞지 않아요.`});
  if(m.soft && n.includes('str')) out.push({t:`${order.n}이(가) 하루 만에 휘어 버렸어요!`,why:`순철은 무르고 잘 늘어나요. 튼튼해야 하는 부품은 철에 탄소를 넣은 강철이 알맞아요.`});
  if(n.includes('heat') && m.kind==='thermo') out.push({t:`뜨거운 냄비에 ${order.n}이(가) 말랑해지며 녹았어요!`,why:`${m.n}은(는) 열가소성이라 열을 받으면 다시 말랑해져요. 냄비 손잡이는 한 번 굳으면 녹지 않는 열경화성 수지가 알맞아요.`});
  if(n.includes('heat') && m.cat==='wood') out.push({t:`${order.n}이(가) 불길에 그을렸어요.`,why:`나무는 열에 타요. 불 가까이 쓰는 손잡이는 열경화성 수지가 알맞아요.`});
  if(n.includes('lit') && m.lit<=1) out.push({t:`${order.n}이(가) 너무 무거워서 아이들이 못 들어요!`,why:`${m.n}은(는) 아주 무거운 재료예요. 가벼워야 하면 플라스틱이나 알루미늄을 생각해 봐요.`});
  if(n.includes('wide') && m.cat==='wood' && !m.wide && m.id!=='mdf') out.push({t:`넓은 ${order.n}이(가) 습한 밤 사이 휘어 버렸어요.`,why:`넓은 판은 얇은 판을 결 방향이 엇갈리게 붙인 합판이 잘 안 휘어요.`});
  if(m.id==='mdf' && (n.includes('wat')||n.includes('outdoor'))) out.push({t:`MDF가 비를 맞고 부스러졌어요!`,why:`MDF는 부스러기를 눌러 굳힌 판이라 물에 아주 약해요.`});
  if(n.includes('eco') && !m.eco && m.rec<=2) out.push({t:`'초록 장터' 손님들이 "이건 재활용이 안 되잖아요?" 하고 돌아갔어요.`,why:`${m.n}은(는) 재활용이 어려워요. 재활용 플라스틱이나 바이오 플라스틱, 알루미늄처럼 다시 쓰기 쉬운 재료가 친환경이에요.`});
  return out;
}

/* ===== 저녁 사건 =====
 eff: 수치 변화, m: 살림(🪙), set: 상태 바꾸기, key: 반 통계용 갈림길 기록, bond: 할머니 유대
 need: 고를 수 있는 조건 (함수) */
const MAIN_EVENTS = {
 1:{id:'d1fox',who:'fox_wink',title:'여우의 싼 플라스틱',scene:'door',
   text:['안녕, 새 공방장님~ 반짝반짝 싼 플라스틱 한 자루 어때? 원래 값의 절반!','무슨 플라스틱이냐고? 음… 그건 중요하지 않아~ 싸니까!'],
   choices:[
    {t:'싸니까 한 자루 살게요',eff:{t:-3,e:-4},m:-20,set:{cheapPlastic:true},key:['d1','buy'],reply:'여우: 현명한 선택이야~ (기가콩은 무슨 플라스틱인지 몰라 조금 불안해요.)'},
    {t:'무슨 플라스틱인지 표시가 없으면 안 살래요',eff:{q:3,t:3},key:['d1','refuse'],reply:'여우: 쳇, 깐깐하네. 다음엔 꼭 사 가!',owl:'좋은 질문이에요. 플라스틱은 열가소성인지 열경화성인지에 따라 쓰임이 완전히 달라요. 재료 표시를 꼭 확인해요.'},
    {t:'조금만 사서 재료 실험실에서 시험해 볼게요',eff:{q:2},m:-5,set:{testFirst:true},key:['d1','test'],reply:'여우: 시험까지? 흠, 공방장답네.',owl:'재료를 쓰기 전에 성질을 시험하는 건 진짜 공장에서도 하는 일이에요(품질 관리의 시작).'}
   ]},
 2:{id:'d2safe',who:'gomgom',title:'곰곰이 손을 다칠 뻔',scene:'work',
   text:['아야! …휴, 끌이 미끄러져서 손가락 바로 옆을 스쳤어.','장갑도 보안경도 없이 하니까 좀 무섭다…'],
   choices:[
    {t:'살림을 써서 안전 장비(보안경·장갑·귀마개)를 사요',eff:{s:12,t:2},m:-40,set:{gear:true},key:['d2','gear'],reply:'거북이 상담사: 잘했어요. 안전 장비는 사고가 나기 전에 갖추는 거예요.'},
    {t:'돈이 없으니 작업 규칙만 정해요 (공구는 몸 바깥쪽으로!)',eff:{s:5},key:['d2','rule'],reply:'곰곰: 규칙을 벽에 붙여 둘게!',owl:'안전 수칙도 중요해요. 하지만 보안경·장갑 같은 보호구가 함께 있어야 더 안전해요.'},
    {t:'괜찮아, 조심만 하면 돼! 오늘 주문이 급해',eff:{p:4,s:-8},key:['d2','none'],reply:'곰곰: …응, 알았어.',set:{riskTalk:true}}
   ]},
 3:{id:'d3machine',who:'fox_wink',title:'주문 폭주! 밤샘이냐, 기계냐',scene:'door',
   text:['소문 들었어~ 주문이 밀려서 큰일이라며?','이 전동 톱·전동 드릴·선반 세트면 일이 몇 배는 빨라져. 단돈 120🪙!'],
   choices:[
    {t:'전동 공구 세트를 들여요 (기계화)',eff:{p:15,q:3,e:-3},m:-120,set:{mech:1},need:s=>s.st.m>=120,key:['d3','machine'],reply:'윙— 공방에 처음으로 모터 소리가 울렸어요!',owl:'손 공구에서 동력 공구로! 이것이 기계화예요. 빨라지지만 소음·전기·안전 문제가 함께 와요.'},
    {t:'기계 없이 친구들과 밤새워 손으로 만들어요',eff:{q:5,p:-3,s:-6,t:3},set:{allNight:true},key:['d3','night'],reply:'토토: 하아암… 그래도 우리 손으로 해냈다!',owl:'손으로 만들면 하나하나 정성이 들지만, 오래 일하면 피로 때문에 사고 위험이 커져요.'},
    {t:'손님께 사정을 말하고 주문을 줄여요',eff:{t:-4,s:3},key:['d3','reduce'],reply:'토토: 좀 아쉽지만… 무리하지 않는 것도 공방장의 일이지!'}
   ]},
 4:{id:'d4mass',who:'raccoon',title:'너구리의 대량 생산 제안',scene:'door',
   text:['어이, 공방장. 블록 100개를 손으로? 하하, 축제 끝나고 받겠구먼.','내가 컨베이어 벨트랑 사출 성형기를 빌려주지. 대신 나중에 이 공방 이야기를 좀 하자고.'],
   choices:[
    {t:'컨베이어와 사출 성형기를 들여요 (자동화·대량 생산)',eff:{p:20,e:-6,t:-2},m:80,set:{mech:2,raccoonDebt:true},key:['d4','mass'],reply:'철컹철컹— 같은 블록이 줄지어 쏟아져 나와요!',owl:'같은 물건을 틀로 빠르게 많이 만드는 것이 대량 생산이에요. 대신 처음 기계·틀 값이 많이 들고 에너지도 많이 써요.'},
    {t:'기계는 사양! 친구들과 분업만 해요',eff:{p:8,t:3},set:{division:true},key:['d4','division'],reply:'토토: 자르기, 조립, 검사! 나눠서 하니 훨씬 빠르다!',owl:'일을 나누어 각자 한 가지를 맡는 것이 분업이에요. 기계 없이도 생산성이 올라가요.'},
    {t:'할머니께 여쭤봐요',eff:{t:2},bond:1,key:['d4','ask'],reply:'할머니(전화): "많이 만드는 것도 좋지만, 누가 쓰는지 잊지 마렴." 기가콩은 친구들과 나눠서 해 보기로 했어요.',set:{division:true}}
   ]},
 5:{id:'d5defect',who:'nyang_worry',title:'불량을 숨길까?',scene:'work',
   text:['큰일이야, 냥… 어제 만든 것 중에 금이 간 게 섞여 있어.','축제는 이틀 남았는데, 다 다시 만들면 시간이 모자라.'],
   choices:[
    {t:'솔직하게 알리고 불량품을 모두 다시 만들어요',eff:{q:10,t:8,p:-8},m:-40,key:['d5','recall'],reply:'고슴도치: 솔직하게 말해 줘서 오히려 더 믿음이 가요.',owl:'불량을 찾아 고치고 원인을 막는 것이 품질 관리예요. 숨기면 나중에 더 큰 문제가 돼요.'},
    {t:'티 안 나는 건 그냥 섞어서 보내요',eff:{p:6,q:-6},set:{hidDefect:true},key:['d5','hide'],reply:'냥냥: …정말 괜찮을까?'},
    {t:'검사 단계를 하나 더 만들고, 원인(공정)을 고쳐요',eff:{q:8,p:-3},m:-15,set:{qcStep:true},key:['d5','fix'],reply:'냥냥: 원인이 건조 시간이었어! 이제 안 생길 거야.',owl:'불량품을 골라내는 것(검사)과 불량이 안 생기게 공정을 고치는 것, 둘 다 품질 관리예요.'}
   ]},
 6:{id:'d6env',who:'dog',title:'톱밥·플라스틱 조각·소음 민원',scene:'door',
   text:['멍! 공방장님, 밤마다 기계 소리가 너무 커요.','그리고 뒷마당에 톱밥이랑 플라스틱 조각이 산더미예요…'],
   choices:[
    {t:'분쇄기를 사서 플라스틱 조각을 녹여 재활용해요',eff:{e:15,t:5},m:-70,set:{recycleSys:true},need:s=>s.st.m>=70,key:['d6','recycle'],reply:'남은 열가소성 조각이 다시 재료가 됐어요!',owl:'열가소성 플라스틱은 녹여 다시 쓸 수 있지만, 열경화성은 다시 녹지 않아 재활용이 어려워요. 재료를 고를 때부터 버릴 때를 생각해요.'},
    {t:'방음벽을 세우고 밤에는 기계를 멈춰요',eff:{e:6,t:6,p:-6},m:-30,set:{quiet:true},key:['d6','quiet'],reply:'강아지 이웃: 이제 잠 좀 자겠어요, 멍!'},
    {t:'축제 끝나고 치울게요',eff:{e:-10,t:-8,p:3},key:['d6','later'],reply:'강아지 이웃: …멍.'}
   ]},
 7:{id:'d7final',who:'raccoon',title:'너구리의 마지막 제안',scene:'door',
   text:['축제 잘 끝났네, 공방장. 이제 진짜 이야기를 하지.','이 공방 땅을 팔면 저 언덕에 최신 공장을 지어 주겠네. 아니면 내 투자를 받든지.'],
   choices:[
    {t:'땅을 팔고 큰 공장으로 옮겨요',key:['d7','sell'],set:{final:'sell'},reply:'너구리: 좋아, 계약이지! (기가콩은 텅 빈 공방을 오래 바라봤어요.)'},
    {t:'투자를 받아 이 자리에서 공장을 키워요',key:['d7','invest'],set:{final:'invest'},reply:'너구리: 공방장 배짱이 마음에 드는군.'},
    {t:'마을 사람들과 함께 꾸리는 협동 공방으로 바꿔요',key:['d7','coop'],set:{final:'coop'},reply:'고슴도치·강아지 이웃: 우리도 함께할게요!'},
    {t:'할머니와 함께 손기술 공방을 지켜요',key:['d7','grandma'],set:{final:'grandma'},bond:1,reply:'할머니: 우리 기가콩, 많이 컸구나.'}
   ]}
};

/* 날마다 하나씩 뽑는 작은 사건 */
const SMALL_EVENTS = {
 1:[
  {id:'s1a',who:'grandma',text:['기가콩아, 공방 잘 되니? 재료는 손으로 만져 보고 두드려 보면 성질을 알 수 있단다.'],
   choices:[{t:'할머니께 재료 고르는 법을 더 배워요',eff:{q:3},bond:1,reply:'할머니: 나무는 결을 보고, 쇠는 소리를 듣는 거야.'},{t:'괜찮아요, 제가 알아서 할게요!',eff:{p:2},reply:'할머니: 허허, 그래 우리 공방장.'}]},
  {id:'s1b',who:'toto',text:['기가콩! 내가 공방 아르바이트 해도 돼? 뭐든 빨리 할 수 있어!'],
   choices:[{t:'좋아! 같이 하자',eff:{p:4},m:-10,set:{toto:true},reply:'토토: 야호!'},{t:'아직은 혼자 해 볼게',eff:{q:1},reply:'토토: 그럼 필요할 때 불러!'}]}
 ],
 2:[
  {id:'s2a',who:'owl',text:['가공 방법을 고를 때는 재료부터 생각해야 해요. 나무와 쇠를 같은 톱으로 자를 순 없지요.'],
   choices:[{t:'재료별 가공법을 공책에 정리해요',eff:{q:3},reply:'부엉이 선생님: 훌륭해요!'},{t:'해 보면서 익힐게요',eff:{p:2},reply:'부엉이 선생님: 실수도 공부랍니다.'}]},
  {id:'s2b',who:'hedgehog',text:['어제 산 물건 마음에 들었어요! 다음 주문도 공방에 맡길게요.'],
   choices:[{t:'감사 쪽지를 같이 넣어 드려요',eff:{t:4},reply:'고슴도치: 어머, 정성이네요.'},{t:'값을 조금 올려도 될까요?',eff:{t:-2},m:20,reply:'고슴도치: 음… 이번만이에요.'}]}
 ],
 3:[
  {id:'s3a',who:'turtle',text:['기계를 쓰면 손이 끼이거나 파편이 튈 수 있어요. 기계 사용 수칙을 붙여 두면 좋아요.'],
   choices:[{t:'기계 안전 수칙을 붙이고 교육해요',eff:{s:6,p:-2},set:{safetyRules:true},reply:'거북이 상담사: 안전 교육도 공방장의 일이에요.'},{t:'다들 알아서 잘 하겠죠',eff:{s:-4},reply:'거북이 상담사: …조심하세요.'}]},
  {id:'s3b',who:'mom',text:['기가콩, 너무 무리하지 마. 밥은 먹고 하니?'],
   choices:[{t:'친구들과 다 같이 쉬면서 밥 먹어요',eff:{s:4,p:-2,t:2},reply:'엄마: 그래야 오래 하지.'},{t:'할 일이 많아서요!',eff:{p:3,s:-3},reply:'엄마: 그래도 꼭 먹어.'}]}
 ],
 4:[
  {id:'s4c',who:'toto_worry',text:['컨베이어가 너무 빨라서 조립이 자꾸 밀려! 속도를 늦출까?'],
   choices:[{t:'공정 속도를 맞추고 쉬는 시간을 정해요',eff:{s:4,q:3,p:-3},reply:'토토: 휴, 이제 따라갈 수 있어!',owl:'공정마다 걸리는 시간을 고르게 맞추는 것(공정 균형)이 대량 생산에서 아주 중요해요.'},{t:'조금만 더 힘내서 빨리 해 보자!',eff:{p:5,s:-5,q:-2},reply:'토토: 으아아… 손이 안 따라가!'}]},
  {id:'s4b',who:'owl',text:['똑같은 물건을 많이 만들려면 크기와 모양을 정해 두는 \'표준화\'가 필요해요.'],
   choices:[{t:'블록 크기를 하나로 정하고 틀을 만들어요',eff:{q:4,p:4},reply:'부엉이 선생님: 그게 표준화예요!'},{t:'조금씩 달라도 개성이죠',eff:{q:-2},reply:'부엉이 선생님: 손으로 만들 땐 그것도 매력이지만, 대량 생산에선 맞지 않아요.'}]}
 ],
 5:[
  {id:'s5a',who:'hedgehog',text:['손님이 물건 모서리가 날카롭다고 하네요…'],
   choices:[{t:'모든 모서리를 사포로 둥글게 다듬어요',eff:{q:5,s:3,p:-3},reply:'고슴도치: 이제 안심이에요.'},{t:'다음부터 조심할게요',eff:{t:-3},reply:'고슴도치: 그래요…'}]},
  {id:'s5b',who:'owl',text:['품질 검사에는 눈으로 보기, 크기 재기, 떨어뜨려 보기 같은 방법이 있어요.'],
   choices:[{t:'검사 기준표를 만들어요',eff:{q:5},reply:'부엉이 선생님: 기준이 있어야 누구나 같은 검사를 해요.'},{t:'눈으로만 빨리 볼게요',eff:{p:3,q:-2},reply:'부엉이 선생님: 빠르지만 놓칠 수 있어요.'}]}
 ],
 6:[
  {id:'s6a',who:'turtle',text:['재활용 재료는 조금 비싸요. 그래도 초록 장터 손님들은 좋아할 거예요.'],
   choices:[{t:'재활용 재료를 쓰고 그 이야기를 포장지에 적어요',eff:{e:6,t:4},m:-20,reply:'거북이: 물건에 이야기가 담겼네요.'},{t:'값이 싼 새 재료를 써요',eff:{e:-4},m:15,reply:'거북이: 음, 그것도 선택이지요.'}]},
  {id:'s6b',who:'nyang',text:['기계를 밤새 켜 두니 전기 요금이 엄청 나왔어, 냥!'],
   choices:[{t:'안 쓰는 기계는 끄고 일하는 시간을 정해요',eff:{e:5},m:10,reply:'냥냥: 에너지도 아끼고 돈도 아끼고!'},{t:'생산이 더 중요해!',eff:{p:3,e:-5},m:-15,reply:'냥냥: 냥…'}]}
 ]
};

/* 7일째 아침: 스마트 공장 제안 */
const SMART_OFFER = {who:'fox_wink',title:'스마트 공장의 유혹',
  text:['마지막 날이네~ 최신 기계 구경 좀 해 봐.','불량을 자동으로 찾는 센서·로봇 팔, 그리고 맞춤 모양을 뽑는 3D 프린터!'],
  choices:[
   {t:'센서·로봇 팔과 3D 프린터를 모두 들여요 (스마트 공장)',eff:{q:8,p:10,e:-3},m:-150,set:{mech:3,printer:true},need:s=>s.mech>=2&&s.st.m>=150,needTxt:'(대량 생산 설비 + 150🪙 필요)',key:['d7s','smart'],reply:'삐빅— 화면에 불량률 그래프가 떠요!',owl:'센서와 데이터로 공정을 스스로 살피고 고치는 공장이 스마트 공장이에요. 사람은 데이터를 보고 판단하는 일을 해요.'},
   {t:'3D 프린터만 들여요 (맞춤 생산)',eff:{q:4},m:-60,set:{printer:true},need:s=>s.st.m>=60,needTxt:'(60🪙 필요)',key:['d7s','printer'],reply:'층층이 쌓아 올리는 프린터 소리가 신기해요!',owl:'3D 프린터는 틀 없이 한 개씩 다른 모양을 만들 수 있어 맞춤 생산에 좋아요.'},
   {t:'지금 공방 그대로 축제를 준비해요',eff:{t:2},key:['d7s','none'],reply:'여우: 아쉽네~ 다음에 또 올게.'}
  ]};

/* ===== 엔딩 ===== */
const ENDINGS = [
 {id:'accident',n:'작업장 사고로 문 닫음',i:'🚑',bad:true,face:'kong_shock',
  t:'기계가 돌아가는 공방에서 큰 사고가 났어요. 다행히 크게 다친 친구는 없었지만, 공방은 문을 닫고 안전 점검을 받아야 했어요.',
  lesson:'빨리 만드는 것보다 먼저 지켜야 할 것은 일하는 사람의 안전이에요.'},
 {id:'defect',n:'불량 사건으로 문 닫음',i:'📉',bad:true,face:'kong_shock',
  t:'축제에서 물건들이 깨지고 고장 나 손님들이 몰려왔어요. 숨겼던 불량이 드러나 마을의 믿음을 잃었어요.',
  lesson:'품질 관리는 검사로 끝나지 않아요. 문제를 솔직히 알리고 원인을 고쳐야 믿음이 지켜져요.'},
 {id:'sold',n:'땅을 팔고 떠난 공방',i:'🏚️',face:'kong_think',
  t:'공방 땅은 팔렸고 언덕 위에 큰 공장이 섰어요. 기가콩은 공장장이 되었지만, 가끔 텅 빈 공방 자리를 찾아가요.',
  lesson:'공장은 크고 빠르지만, 지역과 사람의 이야기도 제조의 일부예요.'},
 {id:'hidden',n:'할머니와 다시 시작',i:'💝',hidden:true,face:'kong_joy',
  t:'허리가 나은 할머니가 공방 문을 열고 들어왔어요. "기가콩, 이제 같이 하자." 손기술과 새 기술이 함께하는 공방이 다시 시작돼요.',
  lesson:'전통 손기술과 새 기술은 서로 밀어내는 것이 아니라 함께 갈 수 있어요.'},
 {id:'master',n:'명장의 수제 공방',i:'🏅',face:'kong_thumb',
  t:'기계 없이 끝까지 손으로 만든 물건들이 축제의 화제가 됐어요. 기가콩은 "콩콩 공방 명장"이라는 별명을 얻었어요.',
  lesson:'수공업은 느리지만 하나하나 정성과 개성이 담겨요. 지금도 명장의 손기술은 귀하게 여겨져요.'},
 {id:'smart',n:'콩콩 스마트 공장',i:'🤖',face:'kong_joy',
  t:'센서가 불량을 찾고 로봇 팔이 일하는 공장! 친구들은 데이터를 보며 기계를 돌봐요. 콩콩 공방은 마을 최초의 스마트 공장이 됐어요.',
  lesson:'스마트 공장은 센서·데이터·자동화로 품질과 생산성을 함께 높여요. 사람은 판단하고 관리하는 일을 맡아요.'},
 {id:'custom',n:'3D 프린터 맞춤 공방',i:'🖨️',face:'kong_thumb',
  t:'"내 손에 꼭 맞는 컵 손잡이!" 어르신들이 줄을 섰어요. 콩콩 공방은 한 사람 한 사람에게 맞춘 물건을 만드는 맞춤 공방이 됐어요.',
  lesson:'3D 프린터는 틀 없이 하나씩 다른 모양을 만들어 소량 맞춤 생산을 가능하게 해요.'},
 {id:'green',n:'초록 재활용 공방',i:'🌿',face:'kong_joy',
  t:'버려지던 플라스틱 조각이 화분과 장난감으로 다시 태어났어요. 콩콩 공방은 "초록 공방"으로 이웃 마을까지 소문이 났어요.',
  lesson:'재료를 고를 때부터 버리고 다시 쓰는 것까지 생각하는 것이 친환경 제조예요.'},
 {id:'coop',n:'마을 협동 공방',i:'🤝',face:'kong_joy',
  t:'고슴도치, 강아지 이웃, 친구들이 모두 조합원이 됐어요. 마을이 함께 만들고 함께 나누는 공방이 됐어요.',
  lesson:'제조는 물건만 만드는 게 아니라 일자리와 마을의 삶을 함께 만들어요.'},
 {id:'safe',n:'안전 모범 공방',i:'⛑️',face:'kong_thumb',
  t:'7일 동안 단 한 번의 사고도 없었어요! 거북이 상담사가 "안전 모범 공방" 현판을 달아 주었어요.',
  lesson:'안전 장비와 안전 수칙, 적당한 휴식이 있어야 오래 일할 수 있어요.'},
 {id:'mass',n:'대량 생산 대박 공장',i:'💰',face:'kong_think',
  t:'물건은 산더미처럼 팔리고 살림은 넉넉해졌어요. 그런데 뒷마당엔 쓰레기가, 이웃들 얼굴엔 걱정이 쌓였어요.',
  lesson:'대량 생산은 값을 낮추고 많은 사람에게 물건을 주지만, 환경과 이웃에 미치는 영향도 함께 생각해야 해요.'},
 {id:'hero',n:'축제의 영웅',i:'🎉',face:'kong_joy',
  t:'약속한 물건을 모두 제때 납품했어요! 축제는 대성공, 기가콩은 마을 축제의 영웅이 됐어요.',
  lesson:'좋은 재료를 고르고 알맞은 방법으로 가공하는 것, 그리고 약속을 지키는 것이 제조의 기본이에요.'},
 {id:'quiet',n:'조용한 공방',i:'🕯️',face:'kong_think',
  t:'축제는 무난하게 지나갔어요. 크게 잘된 것도 망한 것도 없이, 공방은 조용히 내일을 준비해요. 다음엔 어떤 공방을 만들어 볼까?',
  lesson:'어떤 선택을 하느냐에 따라 공방의 미래가 달라져요. 다시 해서 다른 길을 찾아보세요.'}
];
const END = Object.fromEntries(ENDINGS.map(e=>[e.id,e]));

function decideEnding(S){
  const st=S.st, f=S.flags, fin=f.final;
  if((f.accidents||0)>=2 || st.s<15) return 'accident';
  if((f.hidDefect && st.q<45) || st.t<10) return 'defect';
  if(fin==='sell') return 'sold';
  if(fin==='grandma' && (f.bond||0)>=3 && S.mech<=1 && st.t>=55 && st.q>=55) return 'hidden';
  if(S.mech===0 && st.q>=65 && fin!=='invest') return 'master';
  if(S.mech>=3 && st.q>=60 && st.p>=60 && fin!=='coop') return 'smart';
  if(f.printer && f.customDone && st.q>=55 && fin!=='coop') return 'custom';
  if(st.e>=78) return 'green';
  if(fin==='coop' && st.t>=60) return 'coop';
  if(st.s>=72 && !(f.accidents)) return 'safe';
  if(st.p>=70 && (st.e<45 || st.t<45)) return 'mass';
  if(f.delivered>=5 && st.t>=55) return 'hero';
  return 'quiet';
}

/* 반 통계용 갈림길 */
const KEYS = {
 d1:{n:'1일 · 여우의 싼 플라스틱',o:{buy:'샀다',refuse:'안 샀다',test:'시험해 봤다'}},
 d2:{n:'2일 · 안전 장비',o:{gear:'장비 구입',rule:'규칙만',none:'그냥 함'}},
 d3:{n:'3일 · 주문 폭주',o:{machine:'전동 공구',night:'밤샘 수작업',reduce:'주문 줄이기'}},
 d4:{n:'4일 · 대량 생산',o:{mass:'컨베이어·사출',division:'분업만',ask:'할머니께 여쭘'}},
 d5:{n:'5일 · 불량',o:{recall:'솔직히 다시 만듦',hide:'숨김',fix:'원인 고침'}},
 d6:{n:'6일 · 환경 민원',o:{recycle:'재활용 설비',quiet:'방음·야간 멈춤',later:'나중에'}},
 d7s:{n:'7일 · 스마트 설비',o:{smart:'스마트 공장',printer:'3D 프린터만',none:'그대로'}},
 d7:{n:'7일 · 마지막 선택',o:{sell:'땅 팔기',invest:'투자 받기',coop:'협동 공방',grandma:'할머니와 함께'}}
};

/* 4일차 분업 */
const STATIONS = [{k:'cut',n:'자르기·찍기',i:'✂️',best:'gomgom'},{k:'asm',n:'조립',i:'🧩',best:'toto'},{k:'qc',n:'검사·포장',i:'🔍',best:'nyang'}];
const WORKERS = [{k:'toto',d:'손이 아주 빨라요'},{k:'gomgom',d:'힘이 세지만 조금 덜렁대요'},{k:'nyang',d:'꼼꼼하고 눈이 밝아요'}];

/* 꾸미기 상점 (⭐ 별조각) */
const SHOP = [
 {id:'plant',n:'창가 화분',i:'🪴',c:6},{id:'clock',n:'뻐꾸기 시계',i:'🕰️',c:8},{id:'photo',n:'할머니 사진 액자',i:'🖼️',c:8},
 {id:'curtain',n:'꽃무늬 커튼',i:'🌸',c:10},{id:'rug',n:'빨간 카펫',i:'🟥',c:10},{id:'flag',n:'축제 깃발 줄',i:'🎏',c:12},
 {id:'lights',n:'반짝 전구 줄',i:'💡',c:14},{id:'bear',n:'곰인형 진열장',i:'🧸',c:14},{id:'fish',n:'어항',i:'🐟',c:16},
 {id:'cat',n:'공방 고양이',i:'🐈',c:20}
];
const STAR = {day:3,newEnd:10,newDex:1,labDone:2,qcPerfect:1};
