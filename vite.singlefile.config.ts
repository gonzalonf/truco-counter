import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { viteSingleFile } from 'vite-plugin-singlefile'

export default defineConfig({
    plugins: [react(), viteSingleFile({ useRecommendedBuildConfig: false, removeViteModuleLoader: true })],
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
})
