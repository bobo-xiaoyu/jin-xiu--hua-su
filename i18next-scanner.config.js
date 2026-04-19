import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export default {
  input: [
    'src/**/*.{js,jsx,ts,tsx}',
    // 排除依赖和构建输出
    '!src/**/*.d.ts',
    '!src/locales/**',
    '!node_modules/**',
    '!dist/**',
  ],
  output: './src/locales',
  options: {
    debug: true,
    removeUnusedKeys: false,
    sort: true,
    attr: {
      list: ['data-i18n'], // 支持data-i18n属性
      extensions: ['.js', '.jsx', '.ts', '.tsx']
    },
    func: {
      list: ['t', 'i18next.t', 'i18n.t'], // 使用的翻译函数
      extensions: ['.js', '.jsx', '.ts', '.tsx']
    },
    trans: {
      component: 'Trans', // React Trans组件
      i18nKey: 'i18nKey',
      defaultsKey: 'defaults',
      extensions: ['.js', '.jsx', '.ts', '.tsx'],
      fallbackKey: false,
    },
    lngs: ['zh', 'en', 'ru'], // 支持的语言
    ns: ['translation'], // 命名空间
    defaultLng: 'zh',
    defaultNs: 'translation',
    defaultValue: '__STRING_NOT_TRANSLATED__', // 未翻译的占位符
    resource: {
      loadPath: path.join(__dirname, 'src/locales/{{lng}}.json'),
      savePath: path.join(__dirname, 'src/locales/{{lng}}.json'),
      jsonIndent: 2,
    },
    nsSeparator: false, // 不使用命名空间分隔符
    keySeparator: '.', // 键分隔符
    interpolation: {
      prefix: '{{',
      suffix: '}}'
    }
  }
};