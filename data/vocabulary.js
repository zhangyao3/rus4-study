// ============================================
// 词汇数据 / Данные словаря
// ============================================

const VOCABULARY_DATA = [
  // === 基础高频词汇 ===
  { word: 'студент', translation: '大学生', gender: 'м.', plural: 'студенты', cases: { gen: 'студента', dat: 'студенту', acc: 'студента', inst: 'студентом', prep: 'студенте' }, example: 'Студент читает книгу.', exampleZh: '学生在读书。', category: 'people', level: 1 },
  { word: 'учитель', translation: '老师', gender: 'м.', plural: 'учителя', cases: { gen: 'учителя', dat: 'учителю', acc: 'учителя', inst: 'учителем', prep: 'учителе' }, example: 'Учитель объясняет урок.', exampleZh: '老师在讲课。', category: 'people', level: 1 },
  { word: 'друг', translation: '朋友', gender: 'м.', plural: 'друзья', cases: { gen: 'друга', dat: 'другу', acc: 'друга', inst: 'другом', prep: 'друге' }, example: 'Мой друг живёт в Москве.', exampleZh: '我朋友住在莫斯科。', category: 'people', level: 1 },
  { word: 'мать', translation: '母亲', gender: 'ж.', plural: 'матери', cases: { gen: 'матери', dat: 'матери', acc: 'мать', inst: 'матерью', prep: 'матери' }, example: 'Я люблю свою мать.', exampleZh: '我爱我的母亲。', category: 'family', level: 1 },
  { word: 'отец', translation: '父亲', gender: 'м.', plural: 'отцы', cases: { gen: 'отца', dat: 'отцу', acc: 'отца', inst: 'отцом', prep: 'отце' }, example: 'Отец работает на заводе.', exampleZh: '父亲在工厂工作。', category: 'family', level: 1 },
  { word: 'книга', translation: '书', gender: 'ж.', plural: 'книги', cases: { gen: 'книги', dat: 'книге', acc: 'книгу', inst: 'книгой', prep: 'книге' }, example: 'Это интересная книга.', exampleZh: '这是一本有趣的书。', category: 'objects', level: 1 },
  { word: 'дом', translation: '房子、家', gender: 'м.', plural: 'дома', cases: { gen: 'дома', dat: 'дому', acc: 'дом', inst: 'домом', prep: 'доме' }, example: 'Наш дом стоит на берегу реки.', exampleZh: '我们的房子在河边。', category: 'places', level: 1 },
  { word: 'город', translation: '城市', gender: 'м.', plural: 'города', cases: { gen: 'города', dat: 'городу', acc: 'город', inst: 'городом', prep: 'городе' }, example: 'Москва — большой город.', exampleZh: '莫斯科是一座大城市。', category: 'places', level: 1 },
  { word: 'школа', translation: '学校', gender: 'ж.', plural: 'школы', cases: { gen: 'школы', dat: 'школе', acc: 'школу', inst: 'школой', prep: 'школе' }, example: 'Дети ходят в школу.', exampleZh: '孩子们上学。', category: 'places', level: 1 },
  { word: 'работа', translation: '工作', gender: 'ж.', plural: 'работы', cases: { gen: 'работы', dat: 'работе', acc: 'работу', inst: 'работой', prep: 'работе' }, example: 'Я иду на работу.', exampleZh: '我去上班。', category: 'daily', level: 1 },

  // === 场所与地点 ===
  { word: 'университет', translation: '大学', gender: 'м.', plural: 'университеты', cases: { gen: 'университета', dat: 'университету', acc: 'университет', inst: 'университетом', prep: 'университете' }, example: 'Я учусь в университете.', exampleZh: '我在大学学习。', category: 'places', level: 1 },
  { word: 'библиотека', translation: '图书馆', gender: 'ж.', plural: 'библиотеки', cases: { gen: 'библиотеки', dat: 'библиотеке', acc: 'библиотеку', inst: 'библиотекой', prep: 'библиотеке' }, example: 'Мы занимаемся в библиотеке.', exampleZh: '我们在图书馆学习。', category: 'places', level: 1 },
  { word: 'магазин', translation: '商店', gender: 'м.', plural: 'магазины', cases: { gen: 'магазина', dat: 'магазину', acc: 'магазин', inst: 'магазином', prep: 'магазине' }, example: 'Я хожу в магазин каждый день.', exampleZh: '我每天去商店。', category: 'places', level: 1 },
  { word: 'аэропорт', translation: '机场', gender: 'м.', plural: 'аэропорты', cases: { gen: 'аэропорта', dat: 'аэропорту', acc: 'аэропорт', inst: 'аэропортом', prep: 'аэропорте' }, example: 'Мы приехали в аэропорт.', exampleZh: '我们到了机场。', category: 'places', level: 2 },
  { word: 'вокзал', translation: '火车站', gender: 'м.', plural: 'вокзалы', cases: { gen: 'вокзала', dat: 'вокзалу', acc: 'вокзал', inst: 'вокзалом', prep: 'вокзале' }, example: 'Поезд отправляется с вокзала.', exampleZh: '火车从车站出发。', category: 'places', level: 2 },

  // === 时间词 ===
  { word: 'время', translation: '时间', gender: 'ср.', plural: 'времена', cases: { gen: 'времени', dat: 'времени', acc: 'время', inst: 'временем', prep: 'времени' }, example: 'У нас мало времени.', exampleZh: '我们时间不多了。', category: 'time', level: 1 },
  { word: 'утро', translation: '早晨', gender: 'ср.', plural: 'утра', cases: { gen: 'утра', dat: 'утру', acc: 'утро', inst: 'утром', prep: 'утре' }, example: 'Доброе утро!', exampleZh: '早上好！', category: 'time', level: 1 },
  { word: 'день', translation: '白天/日', gender: 'м.', plural: 'дни', cases: { gen: 'дня', dat: 'дню', acc: 'день', inst: 'днём', prep: 'дне' }, example: 'Добрый день!', exampleZh: '你好（白天问候）！', category: 'time', level: 1 },
  { word: 'вечер', translation: '傍晚', gender: 'м.', plural: 'вечера', cases: { gen: 'вечера', dat: 'вечеру', acc: 'вечер', inst: 'вечером', prep: 'вечере' }, example: 'Добрый вечер!', exampleZh: '晚上好！', category: 'time', level: 1 },
  { word: 'неделя', translation: '周/星期', gender: 'ж.', plural: 'недели', cases: { gen: 'недели', dat: 'неделе', acc: 'неделю', inst: 'неделей', prep: 'неделе' }, example: 'На прошлой неделе был экзамен.', exampleZh: '上周有考试。', category: 'time', level: 1 },

  // === 食物与饮品 ===
  { word: 'хлеб', translation: '面包', gender: 'м.', plural: '—', cases: { gen: 'хлеба', dat: 'хлебу', acc: 'хлеб', inst: 'хлебом', prep: 'хлебе' }, example: 'Я купил свежий хлеб.', exampleZh: '我买了新鲜的面包。', category: 'food', level: 1 },
  { word: 'молоко', translation: '牛奶', gender: 'ср.', plural: '—', cases: { gen: 'молока', dat: 'молоку', acc: 'молоко', inst: 'молоком', prep: 'молоке' }, example: 'Я пью чай с молоком.', exampleZh: '我喝加牛奶的茶。', category: 'food', level: 1 },
  { word: 'вода', translation: '水', gender: 'ж.', plural: 'воды', cases: { gen: 'воды', dat: 'воде', acc: 'воду', inst: 'водой', prep: 'воде' }, example: 'Дайте мне стакан воды.', exampleZh: '给我一杯水。', category: 'food', level: 1 },

  // === 自然 ===
  { word: 'море', translation: '海', gender: 'ср.', plural: 'моря', cases: { gen: 'моря', dat: 'морю', acc: 'море', inst: 'морем', prep: 'море' }, example: 'Мы отдыхали на море.', exampleZh: '我们在海边休息了。', category: 'nature', level: 1 },
  { word: 'река', translation: '河', gender: 'ж.', plural: 'реки', cases: { gen: 'реки', dat: 'реке', acc: 'реку', inst: 'рекой', prep: 'реке' }, example: 'Волга — самая длинная река в Европе.', exampleZh: '伏尔加河是欧洲最长的河。', category: 'nature', level: 1 },
  { word: 'погода', translation: '天气', gender: 'ж.', plural: '—', cases: { gen: 'погоды', dat: 'погоде', acc: 'погоду', inst: 'погодой', prep: 'погоде' }, example: 'Сегодня хорошая погода.', exampleZh: '今天天气好。', category: 'nature', level: 1 },

  // === 学习相关 ===
  { word: 'экзамен', translation: '考试', gender: 'м.', plural: 'экзамены', cases: { gen: 'экзамена', dat: 'экзамену', acc: 'экзамен', inst: 'экзаменом', prep: 'экзамене' }, example: 'Завтра у нас экзамен.', exampleZh: '我们明天有考试。', category: 'study', level: 1 },
  { word: 'урок', translation: '课', gender: 'м.', plural: 'уроки', cases: { gen: 'урока', dat: 'уроку', acc: 'урок', inst: 'уроком', prep: 'уроке' }, example: 'На уроке мы учим грамматику.', exampleZh: '课上我们学语法。', category: 'study', level: 1 },
  { word: 'задание', translation: '作业/任务', gender: 'ср.', plural: 'задания', cases: { gen: 'задания', dat: 'заданию', acc: 'задание', inst: 'заданием', prep: 'задании' }, example: 'Я сделал домашнее задание.', exampleZh: '我做完了家庭作业。', category: 'study', level: 1 },
  { word: 'вопрос', translation: '问题', gender: 'м.', plural: 'вопросы', cases: { gen: 'вопроса', dat: 'вопросу', acc: 'вопрос', inst: 'вопросом', prep: 'вопросе' }, example: 'У меня есть вопрос.', exampleZh: '我有一个问题。', category: 'study', level: 1 },
  { word: 'ответ', translation: '回答', gender: 'м.', plural: 'ответы', cases: { gen: 'ответа', dat: 'ответу', acc: 'ответ', inst: 'ответом', prep: 'ответе' }, example: 'Я знаю правильный ответ.', exampleZh: '我知道正确答案。', category: 'study', level: 1 },

  // === 抽象概念 ===
  { word: 'жизнь', translation: '生活/生命', gender: 'ж.', plural: 'жизни', cases: { gen: 'жизни', dat: 'жизни', acc: 'жизнь', inst: 'жизнью', prep: 'жизни' }, example: 'Жизнь прекрасна!', exampleZh: '生活是美好的！', category: 'abstract', level: 2 },
  { word: 'любовь', translation: '爱', gender: 'ж.', plural: '—', cases: { gen: 'любви', dat: 'любви', acc: 'любовь', inst: 'любовью', prep: 'любви' }, example: 'Любовь — это прекрасное чувство.', exampleZh: '爱是一种美好的感觉。', category: 'abstract', level: 2 },
  { word: 'счастье', translation: '幸福', gender: 'ср.', plural: '—', cases: { gen: 'счастья', dat: 'счастью', acc: 'счастье', inst: 'счастьем', prep: 'счастье' }, example: 'Счастье в мелочах.', exampleZh: '幸福在于小事。', category: 'abstract', level: 2 },
  { word: 'здоровье', translation: '健康', gender: 'ср.', plural: '—', cases: { gen: 'здоровья', dat: 'здоровью', acc: 'здоровье', inst: 'здоровьем', prep: 'здоровье' }, example: 'Здоровье — самое важное.', exampleZh: '健康是最重要的。', category: 'abstract', level: 2 },

  // === 动词支配关系常见搭配词 ===
  { word: 'письмо', translation: '信', gender: 'ср.', plural: 'письма', cases: { gen: 'письма', dat: 'письму', acc: 'письмо', inst: 'письмом', prep: 'письме' }, example: 'Я написал письмо другу.', exampleZh: '我给朋友写了封信。', category: 'objects', level: 1 },
  { word: 'музыка', translation: '音乐', gender: 'ж.', plural: '—', cases: { gen: 'музыки', dat: 'музыке', acc: 'музыку', inst: 'музыкой', prep: 'музыке' }, example: 'Я люблю классическую музыку.', exampleZh: '我喜欢古典音乐。', category: 'culture', level: 1 },
  { word: 'фильм', translation: '电影', gender: 'м.', plural: 'фильмы', cases: { gen: 'фильма', dat: 'фильму', acc: 'фильм', inst: 'фильмом', prep: 'фильме' }, example: 'Мы посмотрели новый фильм.', exampleZh: '我们看了一部新电影。', category: 'culture', level: 1 },
  { word: 'спорт', translation: '体育运动', gender: 'м.', plural: '—', cases: { gen: 'спорта', dat: 'спорту', acc: 'спорт', inst: 'спортом', prep: 'спорте' }, example: 'Я занимаюсь спортом.', exampleZh: '我做运动。', category: 'daily', level: 1 },
  { word: 'путешествие', translation: '旅行', gender: 'ср.', plural: 'путешествия', cases: { gen: 'путешествия', dat: 'путешествию', acc: 'путешествие', inst: 'путешествием', prep: 'путешествии' }, example: 'Мечтаю о путешествии.', exampleZh: '我梦想着旅行。', category: 'daily', level: 2 },
  { word: 'история', translation: '历史/故事', gender: 'ж.', plural: 'истории', cases: { gen: 'истории', dat: 'истории', acc: 'историю', inst: 'историей', prep: 'истории' }, example: 'Я интересуюсь историей России.', exampleZh: '我对俄罗斯历史感兴趣。', category: 'study', level: 2 },
  { word: 'литература', translation: '文学', gender: 'ж.', plural: '—', cases: { gen: 'литературы', dat: 'литературе', acc: 'литературу', inst: 'литературой', prep: 'литературе' }, example: 'Русская литература известна во всём мире.', exampleZh: '俄罗斯文学闻名世界。', category: 'study', level: 2 },
  { word: 'культура', translation: '文化', gender: 'ж.', plural: 'культуры', cases: { gen: 'культуры', dat: 'культуре', acc: 'культуру', inst: 'культурой', prep: 'культуре' }, example: 'Китайская культура очень древняя.', exampleZh: '中国文化非常古老。', category: 'culture', level: 2 },

  // === 形容词常用搭配 ===
  { word: 'новый', translation: '新的', gender: 'прил.', plural: 'новые', cases: { gen: 'нового', dat: 'новому', acc: 'новый/нового', inst: 'новым', prep: 'новом' }, example: 'Я купил новый телефон.', exampleZh: '我买了新手机。', category: 'adjective', level: 1 },
  { word: 'старый', translation: '旧的/老的', gender: 'прил.', plural: 'старые', cases: { gen: 'старого', dat: 'старому', acc: 'старый/старого', inst: 'старым', prep: 'старом' }, example: 'Это старый дом.', exampleZh: '这是一栋老房子。', category: 'adjective', level: 1 },
  { word: 'большой', translation: '大的', gender: 'прил.', plural: 'большие', cases: { gen: 'большого', dat: 'большому', acc: 'большой/большого', inst: 'большим', prep: 'большом' }, example: 'Мы живём в большом городе.', exampleZh: '我们住在大城市。', category: 'adjective', level: 1 },
  { word: 'маленький', translation: '小的', gender: 'прил.', plural: 'маленькие', cases: { gen: 'маленького', dat: 'маленькому', acc: 'маленький/маленького', inst: 'маленьким', prep: 'маленьком' }, example: 'У неё маленький ребёнок.', exampleZh: '她有一个小孩。', category: 'adjective', level: 1 },
  { word: 'красивый', translation: '美丽的', gender: 'прил.', plural: 'красивые', cases: { gen: 'красивого', dat: 'красивому', acc: 'красивый/красивого', inst: 'красивым', prep: 'красивом' }, example: 'Какой красивый город!', exampleZh: '多美的城市啊！', category: 'adjective', level: 1 },
  { word: 'русский', translation: '俄罗斯的/俄语的', gender: 'прил.', plural: 'русские', cases: { gen: 'русского', dat: 'русскому', acc: 'русский/русского', inst: 'русским', prep: 'русском' }, example: 'Я изучаю русский язык.', exampleZh: '我学习俄语。', category: 'adjective', level: 1 },
];

// 词汇分类
const VOCAB_CATEGORIES = {
  people: { name: '人物 / Люди', icon: '👤' },
  family: { name: '家庭 / Семья', icon: '👨‍👩‍👧' },
  objects: { name: '物品 / Вещи', icon: '📦' },
  places: { name: '地点 / Места', icon: '📍' },
  daily: { name: '日常 / Повседневность', icon: '☀️' },
  time: { name: '时间 / Время', icon: '⏰' },
  food: { name: '食物 / Еда', icon: '🍞' },
  nature: { name: '自然 / Природа', icon: '🌿' },
  study: { name: '学习 / Учёба', icon: '📚' },
  abstract: { name: '抽象 / Абстрактное', icon: '💭' },
  culture: { name: '文化 / Культура', icon: '🎭' },
  adjective: { name: '形容词 / Прилагательные', icon: '🎨' }
};
