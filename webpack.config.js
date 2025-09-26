const path = require('path');
const MiniCssExtractPlugin = require('mini-css-extract-plugin');

module.exports = {
    entry: {
        'public/js/glass-tryon-ar-public': './public/js/glass-tryon-ar-public.js',
        'admin/js/glass-tryon-ar-admin': './admin/js/glass-tryon-ar-admin.js'
    },
    output: {
        filename: '[name].min.js',
        path: path.resolve(__dirname),
    },
    module: {
        rules: [
            {
                test: /\.js$/,
                exclude: /node_modules/,
                use: {
                    loader: 'babel-loader',
                    options: {
                        presets: ['@babel/preset-env']
                    }
                }
            },
            {
                test: /\.css$/,
                use: [MiniCssExtractPlugin.loader, 'css-loader']
            }
        ]
    },
    plugins: [
        new MiniCssExtractPlugin({
            filename: '[name].min.css'
        })
    ],
    externals: {
        jquery: 'jQuery'
    }
};