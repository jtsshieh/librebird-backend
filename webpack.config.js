const glob = require('glob');

module.exports = (options) => {
	const processors = glob.sync('**/*.processor.ts');
	const newOptions = {
		...options,
		output: {
			filename: '[name].js',
			library: { type: 'commonjs' },
		},
		entry: { main: options.entry },
	};

	for (const processor of processors) {
		const name = processor.split('/').pop().slice(0, -3);
		newOptions.entry[name] = processor;
	}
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
