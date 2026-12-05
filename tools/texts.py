"""연습 글감. build.py가 js/texts.js로 바꿔 써요.
긴 글은 저작권 보호기간이 끝난 작품(작가 사후 70년 경과)과 운영자가 직접 쓴 글만 넣어요."""

KO_WORDS = """
가방 가을 가족 감자 강물 거울 겨울 고양이 고구마 공원 공책 과일 교실 구름 국수 귤 그림 기차 김치 꽃병
나무 나비 날씨 낮잠 내일 냉장고 노래 노을 눈사람 다람쥐 달력 달빛 당근 대문 도서관 도시락 독서 동생 두부 딸기
라면 마당 마을 만두 머리띠 모자 목도리 무지개 문어 물감 바다 바람 바지 반찬 발자국 밤하늘 배추 버스 벚꽃 별빛
병원 보리차 봄비 부엌 비행기 빗자루 빵집 사과 사진 산책 새벽 색연필 선물 선생님 설거지 소나기 손수건 수박 시계 시장
식탁 신발 아침 안경 약속 양말 어머니 아버지 언덕 여름 연필 열쇠 엽서 오리 옥수수 우산 우체국 우유 운동장 이불
일기 자전거 장갑 저녁 전화 접시 정원 주머니 지도 지우개 창문 책상 천둥 청소 체육 초콜릿 축구 친구 칠판 침대
칼국수 커피 컴퓨터 코끼리 콩나물 태극기 텃밭 토끼 퇴근 파도 편지 포도 필통 하늘 학교 한글 할머니 할아버지 햇살 호수
홍차 화분 회의 휴가 흰색 가습기 감기약 계단 고속도로 골목길 공기 관광 교통 귀걸이 그네 기억 기념일 꿀벌 나들이 낙엽
날개 냄비 놀이터 눈썹 단풍 달팽이 대나무 도토리 돌다리 동물원 등대 떡볶이 뜨개질 마라톤 막대기 매미 맷돌 면접 모래성
목욕탕 무릎 물고기 미끄럼틀 미술관 박물관 반딧불 밤송이 배낭 버섯 베개 볶음밥 봉투 부채 비빔밥 빨래 사다리 산딸기 상추
생일 서랍 소풍 송편 수건 수영장 숟가락 스웨터 시냇물 식물원 쌀밥 아이스크림 앵무새 야구 약국 어항 엘리베이터 연못 영화관 오이
옷장 우물 원숭이 유치원 은행 음악 의자 이야기 자두 잠자리 장마 전등 젓가락 조개 종이배 주전자 지하철 짜장면 참외 책갈피
청바지 초인종 촛불 축제 출근 치약 카메라 크레파스 탁구 택배 털모자 텔레비전 통장 트럭 팥빙수 풍선 피아노 하모니카 한복 해바라기
행주 허수아비 호랑이 화요일 횡단보도 훈민정음 휴대폰 흙장난 가위바위보 강아지풀 거북이 고래 공룡 과학관 국어 귤껍질 기린 김밥
깍두기 꽃다발 끈기 낚시 남대문 냇가 노력 눈꽃 늦잠 다리미 닭갈비 대답 도전 독수리 동화책 된장국 뒷마당 따뜻함 떡국 마음
만화책 맑음 메아리 모험 무궁화 문방구 미소 바느질 발표 백과사전 벽시계 보물 복숭아 볼펜 부지런함 북극곰 빗방울 사랑 상상력 새싹
서점 설날 소원 손톱 수첩 숲길 시골 씨앗 아기 안녕 얼음 여행 연날리기 열매 옹달샘 요리 용기 웃음 은하수 이웃
자장가 잔디밭 저금통 정성 조약돌 졸업식 줄넘기 지혜 징검다리 찻잔 책가방 첫눈 추석 칭찬 컵라면 키보드 타자기 팽이 하루
""".split()

KO_SENT = """
오늘은 하늘이 맑아서 산책하기 좋은 날이에요.
아침마다 따뜻한 물 한 잔으로 하루를 시작해요.
타자 연습은 정확하게 치는 것이 먼저이고 속도는 나중이에요.
도서관 창가 자리에 앉아 좋아하는 책을 읽었어요.
비가 그친 뒤 길가에 작은 무지개가 떴어요.
손가락은 기본 자리에 두고 화면만 보며 쳐 보세요.
동생과 함께 마당에 나가 눈사람을 만들었습니다.
할머니 댁 앞마당에는 감나무가 한 그루 서 있어요.
버스를 기다리는 동안 내일 할 일을 정리해 보았다.
처음에는 느려도 매일 십 분씩 연습하면 금방 늘어요.
바닷가에서 들리는 파도 소리가 마음을 편안하게 해 줍니다.
점심으로 따뜻한 칼국수 한 그릇을 맛있게 먹었다.
새로 산 운동화를 신고 공원을 두 바퀴 돌았어요.
친구에게 오랜만에 손으로 쓴 편지를 보냈습니다.
겨울밤에는 귤을 까 먹으며 이불 속에서 영화를 봐요.
봄이 되면 학교 앞 길에 벚꽃이 하얗게 핍니다.
회의 자료는 내일 오전 열 시까지 보내 주세요.
주말에는 가족과 함께 가까운 산에 오를 계획이에요.
작은 화분에 물을 주었더니 새싹이 고개를 내밀었다.
시험이 끝나면 미뤄 둔 책을 실컷 읽고 싶어요.
고양이가 햇볕이 드는 창가에서 낮잠을 자고 있어요.
천천히 정확하게 치다 보면 어느새 손이 빨라져 있을 거예요.
저녁노을이 하늘을 붉게 물들이며 하루가 저물었다.
우리 동네 빵집은 아침 일곱 시에 문을 엽니다.
여름 방학에는 시골 할아버지 댁에서 지내기로 했다.
오늘 배운 내용을 공책에 다시 정리해 두었어요.
기차 창밖으로 넓은 논과 밭이 끝없이 펼쳐졌다.
물을 자주 마시면 몸도 마음도 한결 가벼워져요.
가을 운동회 날 우리 반이 이어달리기에서 이겼다.
지하철에서 자리를 양보해 드렸더니 고맙다고 하셨다.
첫눈이 내리는 날에는 따뜻한 코코아가 생각나요.
문서를 저장하는 습관을 들이면 실수를 줄일 수 있어요.
책상 위를 정리하니 공부가 훨씬 잘되는 것 같다.
강아지가 꼬리를 흔들며 현관까지 마중을 나왔어요.
새해에는 일찍 일어나 운동하는 습관을 만들고 싶다.
엄마가 끓여 주신 된장찌개는 언제 먹어도 맛있어요.
도시락을 싸 들고 한강 공원으로 소풍을 갔습니다.
모르는 것은 부끄러워하지 말고 물어보는 것이 좋아요.
밤하늘에 별이 많이 보여서 한참 동안 올려다보았다.
감기에 걸리지 않으려면 손을 자주 깨끗이 씻어야 해요.
아이들이 놀이터에서 그네를 타며 즐겁게 웃고 있다.
이번 달 목표는 하루에 책 스무 쪽씩 읽는 것이다.
시장에 가서 싱싱한 딸기와 사과를 샀어요.
글자를 보지 않고 치려면 손가락이 자판을 기억해야 해요.
바람이 불어 나뭇잎이 우수수 떨어지는 가을 오후였다.
택배가 도착하면 문 앞에 두고 가 달라고 부탁했다.
조용한 카페에 앉아 밀린 일기를 몰아서 썼다.
오늘 하루도 수고 많았어요. 푹 쉬고 내일 또 만나요.
한글은 세종대왕이 백성을 위해 만든 글자입니다.
자판을 볼 때마다 속도가 느려지니 화면만 보도록 해요.
등굣길에 친구를 만나 함께 이야기하며 걸어갔다.
냉장고에 남은 재료로 맛있는 볶음밥을 만들었다.
비 오는 날에는 창밖을 보며 음악을 듣는 것이 좋다.
발표 준비를 꼼꼼히 했더니 떨리지 않고 잘 끝냈다.
작은 친절이 누군가의 하루를 환하게 바꿀 수 있어요.
어깨에 힘을 빼고 손목은 바닥에 닿지 않게 살짝 들어요.
""".strip().split('\n')

KO_PROV = """
가는 말이 고와야 오는 말이 곱다.
낮말은 새가 듣고 밤말은 쥐가 듣는다.
세 살 버릇 여든까지 간다.
천 리 길도 한 걸음부터.
티끌 모아 태산.
백지장도 맞들면 낫다.
돌다리도 두들겨 보고 건너라.
소 잃고 외양간 고친다.
원숭이도 나무에서 떨어질 때가 있다.
고래 싸움에 새우 등 터진다.
뛰는 놈 위에 나는 놈 있다.
가랑비에 옷 젖는 줄 모른다.
등잔 밑이 어둡다.
말 한마디로 천 냥 빚을 갚는다.
빈 수레가 요란하다.
우물 안 개구리.
호랑이도 제 말 하면 온다.
콩 심은 데 콩 나고 팥 심은 데 팥 난다.
떡 줄 사람은 생각도 않는데 김칫국부터 마신다.
발 없는 말이 천 리 간다.
윗물이 맑아야 아랫물이 맑다.
고생 끝에 낙이 온다.
아니 땐 굴뚝에 연기 날까.
작은 고추가 더 맵다.
꿩 먹고 알 먹는다.
누워서 떡 먹기.
식은 죽 먹기.
하늘이 무너져도 솟아날 구멍이 있다.
배보다 배꼽이 더 크다.
수박 겉 핥기.
열 번 찍어 안 넘어가는 나무 없다.
구슬이 서 말이라도 꿰어야 보배.
될성부른 나무는 떡잎부터 알아본다.
벼는 익을수록 고개를 숙인다.
제 눈에 안경.
지렁이도 밟으면 꿈틀한다.
닭 쫓던 개 지붕 쳐다본다.
개구리 올챙이 적 생각 못 한다.
공든 탑이 무너지랴.
웃는 얼굴에 침 못 뱉는다.
쇠뿔도 단김에 빼라.
금강산도 식후경.
아는 길도 물어 가라.
남의 떡이 더 커 보인다.
바늘 도둑이 소도둑 된다.
서당 개 삼 년이면 풍월을 읊는다.
시작이 반이다.
급할수록 돌아가라.
같은 값이면 다홍치마.
까마귀 날자 배 떨어진다.
오르지 못할 나무는 쳐다보지도 마라.
비 온 뒤에 땅이 굳어진다.
믿는 도끼에 발등 찍힌다.
낫 놓고 기역 자도 모른다.
도토리 키 재기.
엎질러진 물.
꿈보다 해몽이 좋다.
남의 잔치에 감 놔라 배 놔라 한다.
사공이 많으면 배가 산으로 간다.
병 주고 약 준다.
""".strip().split('\n')

EN_WORDS = """
able about above after again air also always animal answer apple area around back ball bank basket beach bear because
bed before begin behind better between bird black blue board boat body book bottle bread bright bring brother brown build
busy cake call camera candle card care carry castle cat chair change cheese child city class clean clock close cloud coffee
cold color come corner country cover cream cup dance dark daughter desk dinner doctor dog door dream drink drive early earth
easy eight enjoy enough evening every family farm fast father field find fire fish five flower follow food forest friend
garden gentle gift give glass going gold good great green group grow guitar happy hard hello help hill history home horse
hour house idea island jacket journey juice jump keep kind kitchen knife know lake lamp large laugh learn letter light like
lion listen little long lucky lunch machine market middle milk minute money month morning mother mountain music name nature
never night north number ocean office orange paper parent party pencil people piano picture place plant play please pocket
power quick quiet rabbit rain read river road rocket room round school science season seven ship short simple sister sleep
slow small smile snow song south space spring square star station stone story street strong study summer sunny sweet table
teacher thank thing think three ticket tiger today together tomorrow train travel tree truck under until valley village visit
voice wait walk warm watch water weather window winter wonder world write yellow young zebra keyboard typing practice
""".split()

EN_SENT = """
The quick brown fox jumps over the lazy dog.
Practice a little every day and you will see progress.
Keep your fingers on the home row and look at the screen.
Accuracy comes first, and speed will follow naturally.
She opened the window to let the fresh morning air inside.
We walked along the beach and watched the sun go down.
My brother likes to read comic books before he goes to sleep.
Please send me the report by Friday afternoon.
The library is quiet, so it is a good place to study.
A cup of warm tea makes a cold evening feel much better.
They planted tomatoes and beans in the small garden.
The train leaves the station at half past seven.
I wrote a short letter to thank my teacher for her help.
Every expert was once a beginner who did not give up.
Pack five dozen liquor jugs into my small box.
How vexingly quick daft zebras jump!
The children laughed as the puppy chased its own tail.
Our team finished the project two days ahead of schedule.
It started to rain, so we stayed inside and played games.
Learning to type well is a skill that lasts a lifetime.
He saved a little money each week for a new bicycle.
The museum has a large collection of old maps and coins.
Turn off the lights when you leave the room.
The stars were bright and the night was very calm.
A good breakfast gives you energy for the whole morning.
Write the date at the top of every page in your notebook.
The mountain path was steep, but the view was worth it.
Please check your spelling before you send an email.
Small steps every day can lead to big changes.
The bakery on the corner sells fresh bread every morning.
Listen carefully, think clearly, and speak kindly.
We should meet at the park entrance at noon.
The old clock in the hall still keeps perfect time.
Relax your shoulders and keep your wrists slightly raised.
She found a quiet seat by the window and began to read.
The river winds through the valley like a silver ribbon.
Please remember to bring your own water bottle.
Good habits are easy to keep once they are started.
The kitten fell asleep in a patch of warm sunlight.
Typing without looking at the keys takes patience.
""".strip().split('\n')

EN_PROV = """
Actions speak louder than words.
All that glitters is not gold.
A journey of a thousand miles begins with a single step.
Better late than never.
Do not count your chickens before they hatch.
Practice makes perfect.
Rome was not built in a day.
The early bird catches the worm.
Where there is a will, there is a way.
Honesty is the best policy.
Knowledge is power.
Look before you leap.
No pain, no gain.
Slow and steady wins the race.
Time and tide wait for no man.
Two heads are better than one.
When in Rome, do as the Romans do.
You cannot judge a book by its cover.
An apple a day keeps the doctor away.
Every cloud has a silver lining.
Birds of a feather flock together.
Easy come, easy go.
A friend in need is a friend indeed.
Do not put all your eggs in one basket.
Necessity is the mother of invention.
""".strip().split('\n')

# 긴 글: (id, 제목, 지은이, 연도, 갈래, 시인가, 본문)
KO_LONG = [
    ('seosi', '서시', '윤동주', 1941, '시', True, """죽는 날까지 하늘을 우러러
한 점 부끄럼이 없기를,
잎새에 이는 바람에도
나는 괴로워했다.
별을 노래하는 마음으로
모든 죽어 가는 것을 사랑해야지
그리고 나한테 주어진 길을
걸어가야겠다.
오늘 밤에도 별이 바람에 스치운다."""),
    ('byeol', '별 헤는 밤', '윤동주', 1941, '시', True, """계절이 지나가는 하늘에는
가을로 가득 차 있습니다.
나는 아무 걱정도 없이
가을 속의 별들을 다 헤일 듯합니다.
가슴 속에 하나 둘 새겨지는 별을
이제 다 못 헤는 것은
쉬이 아침이 오는 까닭이요,
내일 밤이 남은 까닭이요,
아직 나의 청춘이 다하지 않은 까닭입니다.
별 하나에 추억과
별 하나에 사랑과
별 하나에 쓸쓸함과
별 하나에 동경과
별 하나에 시와
별 하나에 어머니, 어머니,
어머님, 나는 별 하나에 아름다운 말 한마디씩 불러 봅니다. 소학교 때 책상을 같이했던 아이들의 이름과, 패, 경, 옥, 이런 이국 소녀들의 이름과, 벌써 아기 어머니 된 계집애들의 이름과, 가난한 이웃 사람들의 이름과, 비둘기, 강아지, 토끼, 노새, 노루, 프랑시스 잠, 라이너 마리아 릴케 이런 시인의 이름을 불러 봅니다.
이네들은 너무나 멀리 있습니다.
별이 아스라이 멀듯이,
어머님,
그리고 당신은 멀리 북간도에 계십니다.
나는 무엇인지 그리워
이 많은 별빛이 내린 언덕 위에
내 이름자를 써 보고,
흙으로 덮어 버리었습니다.
딴은 밤을 새워 우는 벌레는
부끄러운 이름을 슬퍼하는 까닭입니다.
그러나 겨울이 지나고 나의 별에도 봄이 오면
무덤 위에 파란 잔디가 피어나듯이
내 이름자 묻힌 언덕 위에도
자랑처럼 풀이 무성할 거외다."""),
    ('jahwa', '자화상', '윤동주', 1939, '시', True, """산모퉁이를 돌아 논가 외딴 우물을 홀로 찾아가선 가만히 들여다봅니다.
우물 속에는 달이 밝고 구름이 흐르고 하늘이 펼치고 파아란 바람이 불고 가을이 있습니다.
그리고 한 사나이가 있습니다.
어쩐지 그 사나이가 미워져 돌아갑니다.
돌아가다 생각하니 그 사나이가 가엾어집니다.
도로 가 들여다보니 사나이는 그대로 있습니다.
다시 그 사나이가 미워져 돌아갑니다.
돌아가다 생각하니 그 사나이가 그리워집니다.
우물 속에는 달이 밝고 구름이 흐르고 하늘이 펼치고 파아란 바람이 불고 가을이 있고 추억처럼 사나이가 있습니다."""),
    ('jindal', '진달래꽃', '김소월', 1925, '시', True, """나 보기가 역겨워
가실 때에는
말없이 고이 보내드리오리다.
영변에 약산
진달래꽃
아름따다 가실 길에 뿌리오리다.
가시는 걸음 걸음
놓인 그 꽃을
사뿐히 즈려밟고 가시옵소서.
나 보기가 역겨워
가실 때에는
죽어도 아니 눈물 흘리오리다."""),
    ('sanyu', '산유화', '김소월', 1925, '시', True, """산에는 꽃 피네
꽃이 피네
갈 봄 여름 없이
꽃이 피네
산에
산에
피는 꽃은
저만치 혼자서 피어 있네
산에서 우는 작은 새요
꽃이 좋아
산에서
사노라네
산에는 꽃 지네
꽃이 지네
갈 봄 여름 없이
꽃이 지네"""),
    ('umma', '엄마야 누나야', '김소월', 1922, '시', True, """엄마야 누나야 강변 살자
뜰에는 반짝이는 금모래 빛
뒷문 밖에는 갈잎의 노래
엄마야 누나야 강변 살자"""),
    ('nim', '님의 침묵', '한용운', 1926, '시', True, '@NIM'),
    ('gwangya', '광야', '이육사', 1945, '시', True, '@GWANGYA'),
    ('cheongpo', '청포도', '이육사', 1939, '시', True, """내 고장 칠월은
청포도가 익어 가는 시절
이 마을 전설이 주저리주저리 열리고
먼 데 하늘이 꿈꾸며 알알이 들어와 박혀
하늘 밑 푸른 바다가 가슴을 열고
흰 돛 단 배가 곱게 밀려서 오면
내가 바라는 손님은 고달픈 몸으로
청포를 입고 찾아온다고 했으니
내 그를 맞아 이 포도를 따 먹으면
두 손은 함뿍 적셔도 좋으련
아이야 우리 식탁엔 은쟁반에
하이얀 모시 수건을 마련해 두렴"""),
    ('hyangsu', '향수', '정지용', 1927, '시', True, """넓은 벌 동쪽 끝으로
옛이야기 지줄대는 실개천이 회돌아 나가고,
얼룩백이 황소가
해설피 금빛 게으른 울음을 우는 곳,
그곳이 차마 꿈엔들 잊힐리야.
질화로에 재가 식어지면
비인 밭에 밤바람 소리 말을 달리고,
엷은 졸음에 겨운 늙으신 아버지가
짚베개를 돋아 고이시는 곳,
그곳이 차마 꿈엔들 잊힐리야.
흙에서 자란 내 마음
파아란 하늘빛이 그리워
함부로 쏜 화살을 찾으려
풀섶 이슬에 함추름 휘적시던 곳,
그곳이 차마 꿈엔들 잊힐리야.
하늘에는 성근 별
알 수도 없는 모래성으로 발을 옮기고,
서리 까마귀 우지짖고 지나가는 초라한 지붕,
흐릿한 불빛에 돌아앉아 도란도란거리는 곳,
그곳이 차마 꿈엔들 잊힐리야."""),
    ('moran', '모란이 피기까지는', '김영랑', 1934, '시', True, """모란이 피기까지는
나는 아직 나의 봄을 기다리고 있을 테요
모란이 뚝뚝 떨어져 버린 날
나는 비로소 봄을 여읜 설움에 잠길 테요
오월 어느 날, 그 하루 무덥던 날
떨어져 누운 꽃잎마저 시들어 버리고는
천지에 모란은 자취도 없어지고
뻗쳐 오르던 내 보람 서운케 무너졌느니
모란이 지고 말면 그뿐, 내 한 해는 다 가고 말아
삼백예순 날 하냥 섭섭해 우옵내다
모란이 피기까지는
나는 아직 기다리고 있을 테요, 찬란한 슬픔의 봄을"""),
    ('unsu', '운수 좋은 날 (첫머리)', '현진건', 1924, '소설', False, '@UNSU'),
    ('memil', '메밀꽃 필 무렵 (첫머리)', '이효석', 1936, '소설', False, '@MEMIL'),
    ('hunmin', '훈민정음 서문 (현대어 풀이)', '세종', 1446, '옛글', False, """나라의 말이 중국과 달라 한자와는 서로 잘 통하지 아니하므로, 어리석은 백성이 말하고 싶은 것이 있어도 마침내 제 뜻을 펴지 못하는 사람이 많다.
내가 이를 딱하게 여겨 새로 스물여덟 글자를 만드니, 사람마다 쉽게 익혀 날마다 쓰는 데 편하게 하고자 할 따름이다."""),
    ('taja', '타자를 처음 배우는 사람에게', '타닥', None, '산문', False, """처음 자판 앞에 앉으면 글자가 어디에 있는지 몰라 자꾸 손가락이 아래를 향합니다. 그래도 괜찮습니다. 누구나 그렇게 시작합니다.
먼저 왼손 검지는 ㄹ에, 오른손 검지는 ㅓ에 올려 보세요. 두 글쇠에는 작은 돌기가 있어서 눈을 감고도 찾을 수 있습니다. 나머지 손가락은 옆으로 나란히 놓으면 됩니다.
처음 며칠은 느리고 답답합니다. 자판을 보고 치면 더 빠를 것 같은 유혹도 듭니다. 하지만 화면만 보고 치는 습관을 들인 사람은 한두 주가 지나면 자판을 보던 사람을 금방 앞지릅니다.
속도는 정확도에서 나옵니다. 틀린 글자를 지우고 다시 치는 시간이 생각보다 깁니다. 그러니 빠르게 치려고 애쓰기보다 틀리지 않게 치려고 애써 보세요. 정확도가 구십오 퍼센트를 넘기 시작하면 속도는 저절로 따라옵니다.
하루에 한 시간을 몰아서 하는 것보다 매일 십 분씩 하는 편이 훨씬 낫습니다. 손가락이 자판을 기억하는 데는 반복과 휴식이 함께 필요하기 때문입니다.
오늘 친 기록이 어제보다 낮아도 실망하지 마세요. 실력은 계단처럼 오릅니다. 한동안 제자리인 것 같다가 어느 날 갑자기 한 칸 올라가 있습니다."""),
    ('season', '사계절 이야기', '타닥', None, '산문', False, """봄이 오면 골목마다 개나리가 노랗게 피고, 아이들은 겨우내 넣어 두었던 자전거를 꺼냅니다. 바람은 아직 조금 차지만 햇살은 벌써 따뜻합니다.
여름에는 매미가 하루 종일 울고, 소나기가 한바탕 지나간 뒤에는 흙냄새가 짙게 올라옵니다. 저녁이면 평상에 둘러앉아 수박을 나누어 먹습니다.
가을 하늘은 유난히 높고 푸릅니다. 들판의 벼가 누렇게 익어 고개를 숙이고, 산은 붉고 노란 옷으로 갈아입습니다. 책 한 권 들고 공원 의자에 앉아 있기 좋은 계절입니다.
겨울이 되면 첫눈을 기다리는 마음에 창밖을 자주 내다보게 됩니다. 따뜻한 방 안에서 귤을 까 먹으며 한 해를 돌아보고, 새해에 할 일을 하나씩 적어 봅니다.
이렇게 계절은 돌고 돌아 다시 봄이 옵니다. 같은 봄이라도 작년의 봄과 올해의 봄은 조금씩 다릅니다. 그사이에 우리도 조금씩 자랐기 때문입니다."""),
]

EN_LONG = [
    ('gettysburg', 'Gettysburg Address', 'Abraham Lincoln', 1863, 'Speech', False, """Four score and seven years ago our fathers brought forth on this continent, a new nation, conceived in Liberty, and dedicated to the proposition that all men are created equal.
Now we are engaged in a great civil war, testing whether that nation, or any nation so conceived and so dedicated, can long endure. We are met on a great battle-field of that war. We have come to dedicate a portion of that field, as a final resting place for those who here gave their lives that that nation might live. It is altogether fitting and proper that we should do this.
But, in a larger sense, we can not dedicate, we can not consecrate, we can not hallow this ground. The brave men, living and dead, who struggled here, have consecrated it, far above our poor power to add or detract. The world will little note, nor long remember what we say here, but it can never forget what they did here.
It is for us the living, rather, to be dedicated here to the unfinished work which they who fought here have thus far so nobly advanced. It is rather for us to be here dedicated to the great task remaining before us, that from these honored dead we take increased devotion to that cause for which they gave the last full measure of devotion, that we here highly resolve that these dead shall not have died in vain, that this nation, under God, shall have a new birth of freedom, and that government of the people, by the people, for the people, shall not perish from the earth."""),
    ('sonnet18', 'Sonnet 18', 'William Shakespeare', 1609, 'Poem', True, """Shall I compare thee to a summer's day?
Thou art more lovely and more temperate:
Rough winds do shake the darling buds of May,
And summer's lease hath all too short a date;
Sometime too hot the eye of heaven shines,
And often is his gold complexion dimm'd;
And every fair from fair sometime declines,
By chance or nature's changing course untrimm'd;
But thy eternal summer shall not fade,
Nor lose possession of that fair thou ow'st;
Nor shall Death brag thou wander'st in his shade,
When in eternal lines to time thou grow'st:
So long as men can breathe or eyes can see,
So long lives this, and this gives life to thee."""),
    ('pride', 'Pride and Prejudice (opening)', 'Jane Austen', 1813, 'Novel', False, """It is a truth universally acknowledged, that a single man in possession of a good fortune, must be in want of a wife.
However little known the feelings or views of such a man may be on his first entering a neighbourhood, this truth is so well fixed in the minds of the surrounding families, that he is considered the rightful property of some one or other of their daughters."""),
    ('alice', "Alice's Adventures in Wonderland (opening)", 'Lewis Carroll', 1865, 'Novel', False, """Alice was beginning to get very tired of sitting by her sister on the bank, and of having nothing to do: once or twice she had peeped into the book her sister was reading, but it had no pictures or conversations in it, "and what is the use of a book," thought Alice "without pictures or conversations?"
So she was considering in her own mind (as well as she could, for the hot day made her feel very sleepy and stupid), whether the pleasure of making a daisy-chain would be worth the trouble of getting up and picking the daisies, when suddenly a White Rabbit with pink eyes ran close by her."""),
    ('hare', 'The Tortoise and the Hare (retold)', 'Tadak', None, 'Fable', False, """A hare once laughed at a tortoise for being so slow. "Do you ever get anywhere?" he asked with a grin.
"Yes," said the tortoise, "and I get there sooner than you think. Let us run a race and see."
The hare agreed at once. He dashed far ahead, and when he looked back the tortoise was only a small dot on the road. "There is plenty of time," he thought, and he lay down under a tree for a short nap.
The tortoise kept walking, one slow step after another. He did not stop to rest and he did not look around. He simply kept going.
When the hare woke up, the sun was low in the sky. He ran as fast as he could, but it was too late. The tortoise had already crossed the finish line.
Slow and steady practice works the same way. A few careful minutes every day will carry you further than a single rushed hour."""),
    ('wind', 'The North Wind and the Sun (retold)', 'Tadak', None, 'Fable', False, """The North Wind and the Sun argued about which of them was stronger. Just then a traveler came down the road, wrapped in a warm coat.
"Let us agree," said the Sun, "that whoever can make that man take off his coat is the stronger."
The North Wind went first. He blew a cold and furious blast, but the harder he blew, the more tightly the traveler held his coat around him. At last the Wind gave up.
Then the Sun came out and shone warmly upon the road. Soon the traveler felt hot, unbuttoned his coat, and finally took it off and sat down in the shade.
Gentle and patient effort often succeeds where force fails."""),
]
