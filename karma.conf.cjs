module.exports = function (config) {
  config.set({
    frameworks: ['jasmine', 'webpack'],

    files: [
      { pattern: 'src/**/*.spec.@(ts|tsx)', watched: false },

      { pattern: 'public/img/**', included: false, served: true, watched: false },
    ],
    proxies: { '/img/': '/base/public/img/' },

    preprocessors: { 'src/**/*.spec.@(ts|tsx)': ['webpack'] },

    webpack: {
      mode: 'development',
      devtool: 'inline-source-map',
      resolve: { extensions: ['.ts', '.tsx', '.js'] },
      module: {
        rules: [
          {
            test: /\.(ts|tsx)$/,
            exclude: /node_modules/,
            use: {
              loader: 'babel-loader',
              options: {
                presets: [
                  '@babel/preset-env',
                  ['@babel/preset-react', { runtime: 'automatic' }],
                  '@babel/preset-typescript',
                ],

                plugins: [['istanbul', { exclude: ['**/*.spec.ts', '**/*.spec.tsx', 'src/test/**'] }]],
              },
            },
          },
          { test: /\.css$/, type: 'asset/source' },
        ],
      },
    },

    reporters: ['progress', 'kjhtml', 'coverage'],
    client: { clearContext: false },

    coverageReporter: {
      dir: 'coverage/',
      reporters: [
        { type: 'html', subdir: 'html' },
        { type: 'text' },
        { type: 'text-summary' },
      ],
    },

    browsers: ['ChromeHeadless'],
    singleRun: true,
  });
};
