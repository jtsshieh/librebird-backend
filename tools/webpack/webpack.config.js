module.exports = (options) => ({ ...options }).module.rules[0].use.unshift({
	loader: 'babel-loader',
	options: {
		plugins: [
			'macros',
			'@babel/plugin-transform-modules-commonjs',
		],
	},
});
