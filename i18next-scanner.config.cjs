module.exports = {
  input: [
    'src/**/*.{js,jsx,ts,tsx}',
    // 排除依赖和构建输出
    '!src/**/*.d.ts',
    '!src/locales/**',
    '!node_modules/**',
    '!dist/**',
  ],
  options: {
    debug: true,
    removeUnusedKeys: false,
    sort: true,
    attr: {
      list: ['data-i18n'],
      extensions: ['.js', '.jsx', '.ts', '.tsx']
    },
    func: {
      list: ['t', 'i18next.t', 'i18n.t'],
      extensions: ['.js', '.jsx', '.ts', '.tsx']
    },
    trans: {
      component: 'Trans',
      i18nKey: 'i18nKey',
      defaultsKey: 'defaults',
      extensions: ['.js', '.jsx', '.ts', '.tsx'],
      fallbackKey: false,
    },
    lngs: ['zh', 'en', 'ru'],
    ns: ['translation'],
    defaultLng: 'zh',
    defaultNs: 'translation',
    defaultValue: '__STRING_NOT_TRANSLATED__',
    resource: {
      loadPath: './src/locales/{{lng}}.json',
      savePath: './src/locales/{{lng}}.json',
      jsonIndent: 2,
    },
    nsSeparator: false,
    keySeparator: '.',
    interpolation: {
      prefix: '{{',
      suffix: '}}'
    }
  }
};