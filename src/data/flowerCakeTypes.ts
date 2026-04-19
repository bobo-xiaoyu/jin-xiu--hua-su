// 花酥类型数据定义
export interface FlowerCakeType {
  id: string;
  name: string;
  description: string;
  difficulty: 1 | 2 | 3; // 1-简单，2-中等，3-困难
  culturalMeaning: string;
  icon: string;
  image?: string; // 图片路径
  steps: FlowerCakeStep[];
  ingredients: string[];
  tools: string[];
  bakingTime?: number; // 烘烤时间（分钟）
  bakingTemp?: number; // 烘烤温度（摄氏度）
}

export interface FlowerCakeStep {
  id: string;
  title: string;
  description: string;
  tips: string[];
  duration?: number; // 预计耗时（秒）
  actionType: 'prepare' | 'knead' | 'roll' | 'cut' | 'fold' | 'layer_fold' | 'decorate' | 'bake' | 'fry' | 'steam' | 'fill';
  interactionComponent?: string; // 自定义交互组件名称
}

// 花酥类型数据
export const FLOWER_CAKE_TYPES: FlowerCakeType[] = [
  {
    id: 'lanhua',
    name: '兰花酥',
    description: '传统酥点，采用"三刀六瓣"技法，造型优雅如兰花绽放',
    difficulty: 2,
    culturalMeaning: '高雅纯洁，象征君子品格',
    icon: '🌸',
    image: '/assets/flowercakes/lanhua.png', // 兰花酥图片路径
    ingredients: ['中筋面粉', '猪油', '水', '蛋液', '清花生油', '白糖', '红丝'],
    tools: ['擀面杖', '小刀', '毛刷', '油炸锅', '漏勺'],
    bakingTime: undefined,
    bakingTemp: undefined,
    steps: [
      {
        id: 'lanhua-1',
        title: '制作油面',
        description: '先将面粉150克加大油75克和成油酥，面粉250克加大油50克、水75克，和成油面备用。',
        tips: ['油酥要均匀混合', '油面需要适当醒发'],
        duration: 1200,
        actionType: 'prepare',
        interactionComponent: 'DualRecipeInteraction'
      },
      {
        id: 'lanhua-2',
        title: '擀面',
        description: '将油面压成圆饼，再把油酥包入，压扁、擀成长方饼，叠成3层擀开，再叠成3层擀开，再对叠成2层擀开，成约0.7厘米厚的饼。',
        tips: ['擀制要均匀', '保持层次分明'],
        duration: 600,
        actionType: 'roll'
      },
      {
        id: 'lanhua-3',
        title: '切割',
        description: '切成5厘米见方的正方形，3个角（直角）每角往里割一刀（平分成45度角），另1个角在每个边上往里割1刀，做兰花把。',
        tips: ['切割深度要一致', '角度要准确'],
        duration: 300,
        actionType: 'cut'
      },
      {
        id: 'lanhua-4',
        title: '造型',
        description: '用蛋液粘黏:把左右前面的两角连起来，再把花柄的两角连起来，再把连好的4个角捏在一起，即成兰花形。',
        tips: ['蛋液涂抹要适量', '捏合要牢固'],
        duration: 400,
        actionType: 'fold',
        interactionComponent: 'OrchidShapeInteraction'
      },
      {
        id: 'lanhua-5',
        title: '油炸',
        description: '净勺内加入清花生油，烧至四成热把兰花酥放入勺内，炸成淡黄色至熟捞出。',
        tips: ['油温控制在四成热', '炸至淡黄色即可'],
        duration: 600,
        actionType: 'fry'
      },
      {
        id: 'lanhua-6',
        title: '装饰',
        description: '平摆在盘内先撒上白糖，再撒上点红丝即可。',
        tips: ['撒糖要均匀', '红丝点缀要美观'],
        duration: 100,
        actionType: 'decorate',
        interactionComponent: 'OrchidDecorateInteraction'
      }
    ]
  },
  {
    id: 'juhua',
    name: '菊花酥',
    description: '重阳节传统糕点，花瓣层层分明，形似菊花',
    difficulty: 3,
    culturalMeaning: '长寿吉祥，重阳节令食品',
    icon: '🌼',
    image: '/assets/flowercakes/juhua.png', // 菊花酥图片路径
    ingredients: ['中筋面粉', '猪油', '水', '枣泥馅', '蛋黄液'],
    tools: ['擀面杖', '剪刀', '毛刷', '烤盘'],
    bakingTime: 25,
    bakingTemp: 175,
    steps: [
      {
        id: 'juhua-1',
        title: '制作水油皮和油酥',
        description: '分别制作水油皮和油酥面团，水油皮需要醒发20分钟',
        tips: ['水油皮要醒发充分'],
        duration: 1500,
        actionType: 'prepare'
      },
      {
        id: 'juhua-2',
        title: '包馅',
        description: '将醒发好的水油皮擀平，包入枣泥馅，收口朝下压扁成圆饼',
        tips: ['馅料要居中', '封口要严密', '饼坯要厚薄均匀'],
        duration: 300,
        actionType: 'fill',
        interactionComponent: 'FillInteraction' // 使用已有的包馅交互组件
      },
      {
        id: 'juhua-3',
        title: '切割马牙口',
        description: '用剪刀将饼的边缘平均剪切成12个马牙口，深度约为饼坯半径的2/3，不要剪断底部',
        tips: ['剪刀要锋利', '12个切口要均匀分布', '深度要一致'],
        duration: 400,
        actionType: 'cut',
        interactionComponent: 'ChrysanthemumCutInteraction'
      },
      {
        id: 'juhua-4',
        title: '扭转整形',
        description: '将每个马牙口扭转90度，使切口朝上，形成菊花花瓣造型',
        tips: ['扭转角度要一致', '动作要轻柔避免撕裂', '花瓣要自然舒展'],
        duration: 500,
        actionType: 'fold',
        interactionComponent: 'ChrysanthemumTwistInteraction'
      },
      {
        id: 'juhua-5',
        title: '刷蛋液烘烤',
        description: '用毛刷均匀涂抹蛋黄液于花瓣表面，放入预热烤箱，175℃烘烤25分钟至金黄',
        tips: ['蛋液要薄而均匀', '烘烤中途可旋转烤盘使上色均匀', '观察颜色变化'],
        duration: 1500,
        actionType: 'bake'
      }
    ]
  },
  {
    id: 'hehua',
    name: '荷花酥',
    description: '造型优美如荷花，花瓣层层绽放，工艺精巧',
    difficulty: 3,
    culturalMeaning: '纯洁高雅，出淤泥而不染',
    icon: '🌺',
    image: '/assets/flowercakes/hehua.png', // 荷花酥图片路径
    ingredients: ['低筋面粉', '猪油', '水', '豆沙馅', '食用色素'],
    tools: ['擀面杖', '小刀', '油炸锅', '漏勺'],
    steps: [
      {
        id: 'hehua-1',
        title: '制作双色面团',
        description: '分别制作原色水油皮（面粉:水:猪油=10:4:2）和粉色水油皮（加入少许红曲粉或草莓粉调色）。油酥用面粉与猪油1:0.5比例。水油皮需醒发20分钟至光滑有弹性',
        tips: ['粉色面团色素要极少量，呈现淡雅粉红', '双色面团软硬度要一致', '醒发时间要充足，确保延展性'],
        duration: 1200,
        actionType: 'prepare'
      },
      {
        id: 'hehua-2',
        title: '开酥',
        description: '分别对两种面团进行开酥处理',
        tips: ['保持酥层清晰'],
        duration: 800,
        actionType: 'roll'
      },
      {
        id: 'hehua-3',
        title: '包裹造型',
        description: '将粉色小面团包入原色大面团中，再整体包入20g豆沙馅，收口朝下。确保粉色层位于中心，形成"白里透红"的荷花花苞效果',
        tips: ['粉色面团要完全包裹在原色面团内', '收口要严密，防止油炸时漏馅', '整体形状要圆润饱满'],
        duration: 500,
        actionType: 'prepare'
      },
      {
        id: 'hehua-4',
        title: '切割花瓣',
        description: '顶部切割十字或米字切口，深度至馅料',
        tips: ['切口要整齐', '深度要一致'],
        duration: 300,
        actionType: 'cut'
      },
      {
        id: 'hehua-5',
        title: '油炸开花',
        description: '油温升至160℃时放入花酥，保持中小火。酥皮遇热后层次展开，花瓣逐渐绽放，约3-4分钟至淡金黄色捞出，形似荷花盛开',
        tips: ['油温是关键，过高会焦糊，过低不开花', '用筷子轻轻拨动使受热均匀', '观察花瓣展开过程，完全绽放即可捞出'],
        duration: 600,
        actionType: 'fry'
      }
    ]
  },
  {
    id: 'mudan',
    name: '牡丹花酥',
    description: '南昌花酥代表，造型富丽如牡丹，寓意花开富贵',
    difficulty: 2,
    culturalMeaning: '富贵吉祥，繁荣昌盛',
    icon: '🌹',
    image: '/assets/flowercakes/mudanhua.png', // 牡丹花酥图片路径
    ingredients: ['中筋面粉', '猪油', '水', '桂花馅', '芝麻'],
    tools: ['擀面杖', '小刀', '烤盘', '毛刷'],
    bakingTime: 18,
    bakingTemp: 170,
    steps: [
      {
        id: 'mudan-1',
        title: '制作面团',
        description: '制作水油皮和油酥，水油皮需要醒发20分钟',
        tips: ['面团要柔软适中', '醒发要充分'],
        duration: 1200,
        actionType: 'prepare'
      },
      {
        id: 'mudan-2',
        title: '开酥',
        description: '包酥后擀开折叠',
        tips: ['酥层要薄而均匀'],
        duration: 600,
        actionType: 'roll'
      },
      {
        id: 'mudan-3',
        title: '包馅塑形',
        description: '包入桂花馅，塑造成牡丹花苞形状',
        tips: ['形状要圆润饱满'],
        duration: 400,
        actionType: 'prepare'
      },
      {
        id: 'mudan-4',
        title: '雕刻花纹',
        description: '用专业刻刀或小刀在表面雕刻牡丹花瓣纹理：从中心向外辐射，刻出3-4层花瓣，每层5-6瓣。刀口深度约2mm，形成立体浮雕效果',
        tips: ['纹理要由深到浅，体现花瓣层次', '花瓣形状要圆润饱满，体现牡丹富态', '雕刻时手要稳，避免划穿酥皮'],
        duration: 500,
        actionType: 'cut'
      },
      {
        id: 'mudan-5',
        title: '点缀装饰',
        description: '在花心位置撒上少许白芝麻作为花蕊，象征牡丹花蕊。芝麻要集中且稀疏有致，营造"画龙点睛"效果',
        tips: ['芝麻用量要少而精，约10-15粒即可', '可用镊子辅助摆放，确保位置准确', '撒芝麻前可刷少量蛋液帮助粘附'],
        duration: 100,
        actionType: 'decorate'
      },
      {
        id: 'mudan-6',
        title: '烘烤',
        description: '170℃烘烤18分钟至金黄',
        tips: ['注意火候'],
        duration: 1080,
        actionType: 'bake'
      }
    ]
  },
  {
    id: 'shizi',
    name: '柿子酥',
    description: '造型憨态可掬如柿子，寓意事事如意',
    difficulty: 1,
    culturalMeaning: '事事如意，好运连连',
    icon: '🍅',
    image: '/assets/flowercakes/shizi.png', // 柿子酥图片路径
    ingredients: ['中筋面粉', '猪油', '水', '枣泥馅', '可可粉'],
    tools: ['擀面杖', '小刀', '烤盘', '毛刷'],
    bakingTime: 20,
    bakingTemp: 175,
    steps: [
      {
        id: 'shizi-1',
        title: '制作双色面团',
        description: '分别制作原色水油皮和可可色水油皮（加入3-5g可可粉调成柿子褐色）。油酥同样分原色和可可色。水油皮醒发20分钟',
        tips: ['可可粉要过筛，避免颗粒', '可可面团颜色要接近成熟柿子', '双色面团软硬度要匹配'],
        duration: 1000,
        actionType: 'prepare'
      },
      {
        id: 'shizi-2',
        title: '开酥',
        description: '分别开酥处理',
        tips: ['酥层要完整'],
        duration: 500,
        actionType: 'roll'
      },
      {
        id: 'shizi-3',
        title: '包裹造型',
        description: '用可可面团包裹原色面团，再包入枣泥馅',
        tips: ['层次要分明'],
        duration: 400,
        actionType: 'prepare'
      },
      {
        id: 'shizi-4',
        title: '塑形成柿子',
        description: '将包好馅的面团塑造成扁圆形柿子状，底部略平。取少许可可面团捏成十字形柿蒂，粘于顶部，形成"柿柿如意"造型',
        tips: ['柿子形状要圆润饱满，底部平整可站立', '柿蒂要小巧精致，十字切口要清晰', '整体比例要协调，柿蒂约为柿子1/5大小'],
        duration: 300,
        actionType: 'prepare'
      },
      {
        id: 'shizi-5',
        title: '雕刻纹理',
        description: '用牙签或小刀在柿子表面轻轻刻画自然纹理，模仿真实柿子表皮细微凹凸。纹理要疏密有致，分布均匀',
        tips: ['纹理要轻浅，避免刻穿酥皮', '模仿真实柿子，纹理呈不规则网状', '雕刻后可轻刷蛋液使纹理更明显'],
        duration: 200,
        actionType: 'cut'
      },
      {
        id: 'shizi-6',
        title: '烘烤',
        description: '175℃烘烤20分钟',
        tips: ['观察上色'],
        duration: 1200,
        actionType: 'bake'
      }
    ]
  }
];

// 获取花酥类型by ID
export const getFlowerCakeTypeById = (id: string): FlowerCakeType | undefined => {
  return FLOWER_CAKE_TYPES.find(type => type.id === id);
};