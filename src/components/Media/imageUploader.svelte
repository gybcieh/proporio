<script lang="ts">
    import { uploadImage } from "../../store/images";
    import { createEventDispatcher } from 'svelte';

    export let isImageUploaderOpen: boolean = false;

    const dispatch = createEventDispatcher();

    let fileInput: HTMLInputElement | null = null;
    let altText: string = "";


    function handleUpload() {
        if (fileInput && fileInput.files && fileInput.files.length > 0) {
            const file = fileInput.files[0];
            const formData = new FormData();
            formData.append('image', file);
            formData.append('alt_text', altText);

            uploadImage(file, altText)
                    .then(() => { 
                        closeModal();
                        dispatch('uploaded');
                })
                .catch((error) => {
                    console.error('Error:', error);
                });
        }
    }

    function closeModal() {
        dispatch('close');
    }
</script>
{#if isImageUploaderOpen}
    <div class="fixed inset-0 z-50 flex items-center justify-center" tabindex="-1" aria-modal="true" role="dialog">
        <div class="bg-white rounded-lg shadow-lg p-6 relative min-w-[500px]" role="document">
            <button aria-label="Close" class="absolute top-2 right-2 text-gray-500 hover:text-gray-700 hover:cursor-pointer" on:click={closeModal}>
                <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" stroke="currentColor" class="w-6 h-6">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
                </svg>
            </button>
            <h2 class="text-lg font-semibold mb-4">Upload Image</h2>
            <form on:submit|preventDefault={handleUpload}>
                <div class="mb-4">
                    <label for="altText" class="block text-sm font-medium text-gray-700 mb-1">Alt Text</label>
                    <input id="altText" type="text" bind:value={altText} class="w-full border rounded px-3 py-2" placeholder="Describe the image" />
                </div>
                <input bind:this={fileInput} type="file" accept="image/*" class="mb-4" />
                <div class="flex justify-end">
                    <button type="submit" class="bg-blue-500 text-white px-4 py-2 rounded-md hover:bg-blue-600">
                        Upload
                    </button>
                </div>
            </form>
        </div>
    </div>
{/if}