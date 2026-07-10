import { writable } from "svelte/store";

export const musicStore = writable({
    isPlaying: true,
});

export const toggleMusic = () => {
    musicStore.update(store => {
        const newState = !store.isPlaying;
        localStorage.setItem('musicplaying', newState.toString());
        return { ...store, isPlaying: newState };
    });
};
