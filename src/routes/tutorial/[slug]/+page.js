import { error } from '@sveltejs/kit';

// Specify which entries should be prerendered
export const entries = () => {
	return [
        { slug: 'direct' },
        { slug: 'inverse' },
		{ slug: 'partitive' }
		// Add more tutorial slugs here as needed
	];
};

export async function load({ params }) {
	const { slug } = params;

	const allowedSlugs = ['direct', 'inverse', 'partitive'];

	if (!allowedSlugs.includes(slug)) {
		throw error(404, 'Tutorial not found');
	}

	return {
		slug
	};
}
