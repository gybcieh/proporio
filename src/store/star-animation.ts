import { writable } from 'svelte/store';

interface StarAnimation {
    id: string;
    startX: number;
    startY: number;
    endX: number;
    endY: number;
    isAnimating: boolean;
}

export const starAnimationStore = writable<StarAnimation[]>([]);

export function addStarAnimation(animation: StarAnimation) {
    starAnimationStore.update(animations => [...animations, animation]);
}

export function removeStarAnimation(id: string) {
    starAnimationStore.update(animations => animations.filter(a => a.id !== id));
}