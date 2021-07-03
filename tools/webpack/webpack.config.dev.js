const commonConfig = require('./webpack.config');

module.exports = (options) => {
	const newOptions = commonConfig(options);

	newOptions.devtool = 'inline-source-map';
};
