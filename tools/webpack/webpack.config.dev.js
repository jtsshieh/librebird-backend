const config = require('./webpack.config');

module.exports = (options) => config(options).devtool = 'inline-source-map';
