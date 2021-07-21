const config = require('./webpack.config.common');
const TerserPlugin = require('terser-webpack-plugin');

module.exports = (options) => {
	config(options);
	options.mode = 'production';

	options.optimization.minimizer = [new TerserPlugin({ terserOptions: { keep_classnames: true } })];
};
