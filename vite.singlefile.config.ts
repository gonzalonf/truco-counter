import solid from '@solidjs/vite-plugin';
import { defineConfig } from 'vite';
import { viteSingleFile } from 'vite-plugin-singlefile';
import { fileURLToPath, URL } from 'node:url';

export default defineConfig({
    plugins: [solid(), viteSingleFile({ useRecommendedBuildConfig: false, removeViteModuleLoader: true })],
    resolve: {
        alias: {
            '@assets': fileURLToPath(new URL('./src/assets', import.meta.url)),
            '@components': fileURLToPath(new URL('./src/components', import.meta.url)),
            '@context': fileURLToPath(new URL('./src/context', import.meta.url)),
            '@hooks': fileURLToPath(new URL('./src/hooks', import.meta.url)),
            '@i18n': fileURLToPath(new URL('./src/i18n', import.meta.url)),
            '@utils': fileURLToPath(new URL('./src/utils', import.meta.url)),
        },
    },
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
