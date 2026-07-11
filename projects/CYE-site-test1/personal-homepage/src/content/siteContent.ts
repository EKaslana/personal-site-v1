export type NavItem = {
  href: string
  label: string
}

export type GalleryItem = {
  title: string
  caption: string
  image: string
}

export type MomentItem = {
  title: string
  text: string
  image: string
}

export type TravelPosterItem = {
  title: string
  caption: string
  image: string
}

export const navItems: NavItem[] = [
  { href: '/', label: '首页' },
  { href: '/about', label: '关于' },
  { href: '/gallery', label: '图集' },
  { href: '/moments', label: '片段' },
]

export const heroContent = {
  eyebrow: '大家好，这里是小镜头大世界✨',
  title: '小镜头大世界的个人主页',
  focusSentence: '秘境 山野 公路 光影 远方',
  description:
    '我执着于用一枚镜头，收纳山河万象。\n偏爱深挖小众秘境，拒绝流水线打卡旅行。\n踏遍皖南秘境、江浙环线、山野公路，记录季节限定的自然风光与在地烟火。\n不跟风热门套路，只分享真实路况、独家机位与走心游玩攻略。\n往后跟着我的镜头，一起奔赴世间所有浪漫远方。',
  primaryCta: { href: '/gallery', label: '打开图集' },
  secondaryCta: { href: '/moments', label: '观看这些瞬间' },
  heroImage: '/assets/travel/mafengwo-homepage.jpg',
}

export const highlights = [
  {
    title: '环境素材优先',
    text: '整个网页的视觉语言都从 CYE 这组环境照片出发，而不是依赖外部情绪板图片。',
  },
  {
    title: '梦幻但不漂浮',
    text: '柔和渐变、模糊和动态效果都建立在真实拍摄的校园与自然场景上，所以网页仍然很个人化。',
  },
  {
    title: '方便继续补内容',
    text: '现阶段的文案集中放在一个配置文件里，后续你只需要改内容，不用反复动页面结构。',
  },
]

export const aboutContent = {
  intro:
    '这个主页把“观察”和“氛围”当作最先被看见的个人表达。它不是从简历模块或统一模板开始，而是从一组组场景开始：雨后的花、成片的紫色花田、安静的校园建筑与夏天的空气。',
  quote:
    '个人主页也可以先从氛围开始，再慢慢长成作品、记忆和日常表达的容器。',
  values: [
    '慢慢观察',
    '温柔设计',
    '保持可编辑',
    '让画面承载记忆',
  ],
  notes: [
    '当前文案有意保持轻量，后续可以直接替换成真实自我介绍。',
    '这一套页面结构之后也可以继续扩展成作品集、写作存档或视觉日记，而不用重做框架。',
    '颜色系统直接借用了环境照片里的薰衣草紫、草木绿、暖象牙白和傍晚色调。',
  ],
  contact: {
    eyebrow: '联系我',
    title: '欢迎联系我',
    description:
      '如果你想交流合作、创作方向，或者只是想打个招呼，都可以通过下面的方式找到我。',
    note: '当前版本直接展示常用联系方式，后续也可以继续扩展成二维码或更多社交入口。',
    items: [
      { label: 'QQ号', value: '281807651' },
      { label: '微信号', value: 'cyexlx' },
    ],
  },
  portraitImage: '/assets/cye/purple-field.jpg',
}

export const galleryItems: GalleryItem[] = [
  {
    title: '校园花田',
    caption: '大片紫色花海把建筑安静地围了起来。',
    image: '/assets/cye/campus-field.jpg',
  },
  {
    title: '花园步道',
    caption: '绿色、白色、黄色和浅紫色层层交织在一起。',
    image: '/assets/cye/garden-walk.jpg',
  },
  {
    title: '花箱近景',
    caption: '适合放在更安静、更私人的段落里。',
    image: '/assets/cye/planter-closeup.jpg',
  },
  {
    title: '薰衣草细节',
    caption: '近景让整个页面多了一层细腻感。',
    image: '/assets/cye/lavender-detail.jpg',
  },
  {
    title: '花园主视觉',
    caption: '纵向画面带来更轻盈的呼吸感。',
    image: '/assets/cye/hero-garden.jpg',
  },
  {
    title: '紫色原野',
    caption: '给关于页提供更开阔的景观底色。',
    image: '/assets/cye/purple-field.jpg',
  },
]

export const momentItems: MomentItem[] = [
  {
    title: '清晨的柔光',
    text: '像网页刚睁开眼睛时看到的第一帧。',
    image: '/assets/cye/hero-garden.jpg',
  },
  {
    title: '步道色彩',
    text: '粉色和薰衣草色让视频区更温暖，也更有生活感。',
    image: '/assets/cye/planter-closeup.jpg',
  },
  {
    title: '原野记忆',
    text: '广角场景把整个网页落回一个真实地点，而不是抽象情绪里。',
    image: '/assets/cye/purple-field.jpg',
  },
]

export const gallerySummary =
  '图集页继续以这组环境照片为核心：既有开阔的景观，也有植物细节，还保留了足够的留白让画面自己呼吸。'

export const travelPosterItems: TravelPosterItem[] = [
  {
    title: '湘湖荷花庄',
    caption: '把杭州夏天的人少景美、荷塘浪漫都装进了一张竖版旅行卡片里。',
    image: '/assets/travel/xianghu-lotus.jpg',
  },
  {
    title: '北海道富田农场',
    caption: '高饱和花海和农场风景，适合放进网页里的旅行收藏区。',
    image: '/assets/travel/furano-farm.jpg',
  },
  {
    title: '景德镇瓷博',
    caption: '暖金色陈列和东方美学的氛围，给图集增加完全不同的质感。',
    image: '/assets/travel/jingdezhen-museum.jpg',
  },
  {
    title: '泾县水墨汀溪',
    caption: '山路、溪水和夏天的绿色，把自驾旅行的画面感也补进网页。',
    image: '/assets/travel/jingxian-roadtrip.jpg',
  },
]

export const momentsContent = {
  title: '流动的片段',
  description:
    '一段短视频和几张静态照片，让这个网页不只是一个静态情绪板，也更像对某个地点的温柔记录。',
  videoTitle: '校园片段',
  videoCaption: '默认静音循环播放，让它陪着页面呼吸，而不是抢走全部注意力。',
  videoSrc: '/assets/cye/campus-moments.mp4',
}
