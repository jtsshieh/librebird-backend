module.exports = (options) => {
	const newOptions = { ...options };

	newOptions.module.rules[0].use.unshift({
		loader: 'babel-loader', options: {
			plugins: [
				'macros',
				'@babel/plugin-transform-modules-commonjs',
			],
		},
	});
	return newOptions;
};
