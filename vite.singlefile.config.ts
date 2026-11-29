import solid from '@solidjs/vite-plugin';
import { defineConfig } from 'vite';
import { viteSingleFile } from 'vite-plugin-singlefile';

export default defineConfig({
    plugins: [solid(), viteSingleFile({ useRecommendedBuildConfig: false, removeViteModuleLoader: true })],
    build: {
        target: 'esnext',
        cssCodeSplit: false,
        outDir: 'dist_singlefile',
        rollupOptions: {
            output: {
                manualChunks: undefined,
            },
        },
    },
});
