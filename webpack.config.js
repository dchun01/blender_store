// webpack.config.js
const path = require('path');
const CopyWebpackPlugin = require('copy-webpack-plugin');
const HtmlWebpackPlugin = require('html-webpack-plugin');

module.exports = {
    entry: './src/index.jsx',
    output: {
        path: path.resolve(__dirname, 'dist'),
        filename: 'bundle.js',
        clean: true,
        publicPath: '/'
    },
    mode: 'development',
    target: 'web',

    module: {
        rules: [
            {
                test: /\.(js|jsx)$/,
                exclude: /node_modules/,
                use: 'babel-loader',
            },

            {
                test: /\.css$/i,
                use: ['style-loader', 'css-loader'],
            },
            {
                test: /\.(woff2?|ttf|otf)$/i,
                type: 'asset/resource',
                generator: {
                    filename: 'fonts/[name][ext]',
                },
            },
            {
                test: /\.(png|jpe?g|gif|svg|webp|avif)$/i,
                type: 'asset/resource',
                generator: { filename: 'images/[hash][ext][query]' },
            }
        ],
    },
    resolve: {
        extensions: ['.js', '.jsx', '.css'],
        alias: {
            '@assets': path.resolve(__dirname, 'src/assets'),
            '@styles': path.resolve(__dirname, 'src/styles'),
        },
    },
    plugins: [
        new HtmlWebpackPlugin({
            template: './public/index.html',
            inject: 'body'
        })
    ],

    /** -----------  NEW / CHANGED  ----------- **/
    devServer: {
        static: [
            {  // Put public first so its files win
                directory: path.join(__dirname, 'public'),
                publicPath: '/',   // http://localhost:3000/styles/main.css
                watch: true,
            },
            {  // JS bundle lives here
                directory: path.join(__dirname, 'dist'),
                watch: true,
            },
        ],
        watchFiles: ['index.html'],
        compress: true,
        port: 3000,
        hot: true,
        historyApiFallback: true,
    }
    ,
    // Your polling option (unchanged)
    watchOptions: {
        poll: 1000,
        ignored: /node_modules/,
    },
};
