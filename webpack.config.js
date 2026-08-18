const path = require('path');
const fs = require('fs');
const TerserPlugin = require('terser-webpack-plugin');
const HtmlWebpackPlugin = require('html-webpack-plugin');

// PROPS=1 npm run build — вмикає мангл властивостей (ще ~10-15%, але може зламати
// код, що звертається до полів через рядки: obj['name']. Перевіряй гру після вмикання).
const MANGLE_PROPS = process.env.PROPS === '1';

module.exports = (env, argv) => {
  const dev = argv.mode !== 'production';

  return {
    target: ['web', 'es2020'],
    entry: './src/index.js',
    devtool: dev ? 'eval-source-map' : false,
    output: {
      path: path.resolve(__dirname, 'dist'),
      filename: 'b.js',
      clean: true,
      iife: true,
    },
    performance: { hints: false },
    optimization: {
      concatenateModules: true,
      splitChunks: false,
      runtimeChunk: false,
      moduleIds: 'size',
      minimize: !dev,
      minimizer: [
        new TerserPlugin({
          extractComments: false,
          terserOptions: {
            ecma: 2020,
            module: true,
            toplevel: true,
            compress: {
              passes: 5,
              unsafe: true,
              unsafe_arrows: true,
              unsafe_comps: true,
              unsafe_math: true,
              unsafe_methods: true,
              unsafe_proto: true,
              booleans_as_integers: true,
              drop_console: true,
              pure_getters: true,
              hoist_funs: true,
              module: true,
              toplevel: true,
            },
            mangle: {
              toplevel: true,
              // terser за замовчуванням резервує DOM/вбудовані властивості
              properties: MANGLE_PROPS ? { keep_quoted: true } : false,
            },
            format: { comments: false, ascii_only: false },
          },
        }),
      ],
    },
    plugins: dev
      ? [
          new HtmlWebpackPlugin({
            template: 'src/index.html',
            inject: 'body',
            templateParameters: () => ({
              css: fs.readFileSync(path.resolve(__dirname, 'src/style.css'), 'utf8'),
              js: '',
            }),
          }),
        ]
      : [],
    devServer: {
      static: false,
      hot: false,
      port: 1313,
      open: true,
      client: { overlay: true },
    },
  };
};
