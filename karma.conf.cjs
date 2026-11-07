// Configuración de Karma: el "ejecutor" que abre Chrome y corre las pruebas de Jasmine.
// Usa webpack + babel para entender TypeScript y JSX, e istanbul para medir la cobertura.
module.exports = function (config) {
  config.set({
    // Jasmine: el framework con que se escriben las pruebas (describe, it, expect)
    frameworks: ['jasmine', 'webpack'],

    // Qué archivos son pruebas: todos los que terminan en .spec.ts o .spec.tsx dentro de src
    files: [
      { pattern: 'src/**/*.spec.@(ts|tsx)', watched: false },
      // Las imágenes de public/img se sirven (sin ejecutarse) para que no aparezcan errores 404
      { pattern: 'public/img/**', included: false, served: true, watched: false },
    ],
    proxies: { '/img/': '/base/public/img/' },

    // Antes de enviarlos al navegador, webpack los traduce a JavaScript normal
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
                // istanbul "marca" el código para saber qué líneas se ejecutaron (cobertura).
                // Los archivos de prueba y los datos de ejemplo (src/test) no se miden.
                plugins: [['istanbul', { exclude: ['**/*.spec.ts', '**/*.spec.tsx', 'src/test/**'] }]],
              },
            },
          },
          { test: /\.css$/, type: 'asset/source' },
        ],
      },
    },

    // Reportes: progreso en la terminal, página HTML de Jasmine y cobertura
    reporters: ['progress', 'kjhtml', 'coverage'],
    client: { clearContext: false }, // deja visible el reporte de Jasmine en el navegador

    coverageReporter: {
      dir: 'coverage/',
      reporters: [
        { type: 'html', subdir: 'html' },   // reporte navegable: coverage/html/index.html
        { type: 'text' },                   // tabla en la terminal
        { type: 'text-summary' },           // resumen en la terminal
      ],
    },

    // Navegador: Chrome sin ventana (headless). Con "npm run test:watch" se abre Chrome visible.
    browsers: ['ChromeHeadless'],
    singleRun: true,
  });
};
